import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Calendar,
  Download,
  Edit3,
  Eye,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Mic,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { AgendaPerformerList } from '../components/AgendaPerformerList';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useEventData } from '../context/EventDataContext';
import type {
  AdminOverview,
  AgendaItem,
  AgendaPerformer,
  EventSettings,
  Exhibitor,
  Registration,
  Speaker,
  Sponsor,
  SponsorTier,
} from '../types/cloudx';

type AdminTab = 'overview' | 'participants' | 'agenda' | 'speakers' | 'event';

const PARTICIPANT_CATEGORIES = [
  'All',
  'Student',
  'Academic',
  'Professional',
  'Business Owner',
  'Government Representative',
  'General Public',
];

const SPEAKER_CATEGORIES = [
  'Government Representative',
  'Data Center Industry Executive',
  'Cloud Technology Expert',
  'Digital Infrastructure Specialist',
];

const AGENDA_CATEGORIES = [
  'Registration',
  'Ceremony',
  'Keynote',
  'Conference Session',
  'Panel Discussion',
  'Networking',
  'Interactive Session',
];

const EXHIBITOR_CATEGORIES = [
  'Data Center Provider',
  'Cloud Service Provider',
  'Cybersecurity Company',
  'Network Infrastructure',
  'Technology Solutions',
];

export function AdminDashboardPage() {
  const { token, admin, setSession, logout, authFetch } = useAdminAuth();
  const { data: eventData, refresh: refreshPublicEvent } = useEventData();

  // Auth Gate state
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [setupName, setSetupName] = useState('CLOUDX Administrator');

  // Workspace state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [regSearch, setRegSearch] = useState('');
  const [regCategory, setRegCategory] = useState('All');
  const [selectedReg, setSelectedReg] = useState<Registration | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Speaker editor modal
  const [speakerModal, setSpeakerModal] = useState<{
    open: boolean;
    editingId: string | null;
    form: Omit<Speaker, 'id'>;
  }>({
    open: false,
    editingId: null,
    form: {
      full_name: '',
      title: '',
      organization: '',
      category: 'Cloud Technology Expert',
      topic: '',
      bio_id: '',
      bio_en: '',
      photo_url: '',
      is_keynote: false,
      sort_order: 10,
    },
  });
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Agenda editor modal
  const [agendaModal, setAgendaModal] = useState<{
    open: boolean;
    editingId: string | null;
    form: Omit<AgendaItem, 'id'>;
  }>({
    open: false,
    editingId: null,
    form: {
      time_slot: '',
      title: '',
      description_id: '',
      description_en: '',
      session_detail_id: '',
      session_detail_en: '',
      location_room: 'Plenary Hall · JICC',
      speaker_id: null,
      speaker_name: '',
      performers: [],
      category: 'Conference Session',
      sort_order: 15,
    },
  });
  const [speakerPickerId, setSpeakerPickerId] = useState('');

  // Sponsor & Exhibitor modals
  const [sponsorModal, setSponsorModal] = useState<{
    open: boolean;
    editingId: string | null;
    form: Omit<Sponsor, 'id'>;
  }>({
    open: false,
    editingId: null,
    form: {
      name: '',
      tier: 'Supporting Sponsor',
      description: '',
      logo_url: '',
      website_url: '',
      sort_order: 10,
    },
  });

  const [exhibitorModal, setExhibitorModal] = useState<{
    open: boolean;
    editingId: string | null;
    form: Omit<Exhibitor, 'id'>;
  }>({
    open: false,
    editingId: null,
    form: {
      company_name: '',
      category: 'Cloud Service Provider',
      booth_number: 'F01',
      description: '',
      logo_url: '',
      website_url: '',
      sort_order: 25,
    },
  });

  // Event settings form
  const [settingsForm, setSettingsForm] = useState<EventSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const notify = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    fetch('/api/admin/auth/status')
      .then((r) => r.json())
      .then((json) => {
        setNeedsSetup(Boolean(json.needsSetup));
      })
      .catch(() => setAuthError('Unable to reach authentication server.'))
      .finally(() => setAuthStatusLoading(false));
  }, []);

  useEffect(() => {
    if (eventData?.settings && !settingsForm) {
      setSettingsForm(eventData.settings);
    }
  }, [eventData?.settings, settingsForm]);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    const res = await authFetch('/api/admin/overview');
    if (res.ok) {
      setOverview((await res.json()) as AdminOverview);
    }
  }, [token, authFetch]);

  const loadRegistrations = useCallback(async () => {
    if (!token) return;
    const params = new URLSearchParams();
    if (regSearch.trim()) params.set('search', regSearch.trim());
    if (regCategory !== 'All') params.set('category', regCategory);
    const res = await authFetch(`/api/admin/registrations?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setRegistrations(json.registrations || []);
    }
  }, [token, authFetch, regSearch, regCategory]);

  useEffect(() => {
    if (token) {
      void loadOverview();
      void loadRegistrations();
    }
  }, [token, loadOverview, loadRegistrations]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const body = needsSetup
        ? { email: loginEmail, full_name: setupName, password: loginPassword }
        : { email: loginEmail, password: loginPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setNeedsSetup(false);
      setSession(json.token, json.admin);
      setLoginPassword('');
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUploadImage = async (
    file: File,
    onSuccess: (url: string) => void
  ) => {
    setUploadingMedia(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        notify('error', json.error || 'Failed to upload image.');
        return;
      }
      onSuccess(json.url);
      notify('success', 'Image uploaded successfully.');
    } catch {
      notify('error', 'Upload failed.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleExportCsv = async () => {
    const params = new URLSearchParams();
    if (regSearch.trim()) params.set('search', regSearch.trim());
    if (regCategory !== 'All') params.set('category', regCategory);
    const res = await authFetch(`/api/admin/registrations/export?${params.toString()}`);
    if (!res.ok) {
      notify('error', 'Failed to export CSV.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cloudx-2026-participants.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('success', 'Participants exported to CSV.');
  };

  const handleDeleteRegistration = async (id: string) => {
    const res = await authFetch(`/api/admin/registrations/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('success', 'Participant record removed.');
      setSelectedReg(null);
      await Promise.all([loadRegistrations(), loadOverview(), refreshPublicEvent()]);
    } else {
      notify('error', 'Unable to remove participant.');
    }
  };

  // Speaker CRUD
  const handleSaveSpeaker = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = Boolean(speakerModal.editingId);
    const url = isEdit
      ? `/api/admin/speakers/${speakerModal.editingId}`
      : '/api/admin/speakers';
    const res = await authFetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(speakerModal.form),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to save speaker.');
      return;
    }
    setSpeakerModal((prev) => ({ ...prev, open: false }));
    notify('success', isEdit ? 'Speaker updated live.' : 'New speaker added live.');
    await Promise.all([refreshPublicEvent(), loadOverview()]);
  };

  const handleDeleteSpeaker = async (id: string) => {
    const res = await authFetch(`/api/admin/speakers/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('success', 'Speaker removed.');
      await Promise.all([refreshPublicEvent(), loadOverview()]);
    } else {
      notify('error', 'Failed to delete speaker.');
    }
  };

  // Agenda performer list helpers
  const handleAddSpeakerToAgenda = () => {
    const found = (eventData?.speakers || []).find((s) => s.id === speakerPickerId);
    if (!found) return;
    const newPerformer: AgendaPerformer = {
      id: `perf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      speaker_id: found.id,
      name: found.full_name,
      role: found.is_keynote ? 'Keynote Speaker' : 'Pembicara',
      title: found.title,
      organization: found.organization,
      photo_url: found.photo_url || '',
      bio: found.bio_id || '',
    };
    setAgendaModal((p) => {
      const nextPerformers = [...(p.form.performers || []), newPerformer];
      return {
        ...p,
        form: {
          ...p.form,
          performers: nextPerformers,
          speaker_id: p.form.speaker_id || found.id,
          speaker_name: nextPerformers.map((item) => item.name).join(', '),
        },
      };
    });
    setSpeakerPickerId('');
  };

  const handleAddCustomPerformer = () => {
    const newPerformer: AgendaPerformer = {
      id: `perf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      speaker_id: null,
      name: '',
      role: 'Pembicara',
      title: '',
      organization: '',
      photo_url: '',
      bio: '',
    };
    setAgendaModal((p) => ({
      ...p,
      form: {
        ...p.form,
        performers: [...(p.form.performers || []), newPerformer],
      },
    }));
  };

  const handleUpdatePerformer = (
    idx: number,
    patch: Partial<AgendaPerformer>
  ) => {
    setAgendaModal((p) => {
      const list = [...(p.form.performers || [])];
      if (!list[idx]) return p;
      list[idx] = { ...list[idx], ...patch };
      return {
        ...p,
        form: {
          ...p.form,
          performers: list,
        },
      };
    });
  };

  const handleMovePerformer = (idx: number, dir: -1 | 1) => {
    setAgendaModal((p) => {
      const list = [...(p.form.performers || [])];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return p;
      const tmp = list[idx];
      list[idx] = list[target];
      list[target] = tmp;
      return {
        ...p,
        form: {
          ...p.form,
          performers: list,
        },
      };
    });
  };

  const handleRemovePerformer = (idx: number) => {
    setAgendaModal((p) => {
      const list = (p.form.performers || []).filter((_, i) => i !== idx);
      return {
        ...p,
        form: {
          ...p.form,
          performers: list,
          speaker_name:
            list.length > 0
              ? list
                  .map((item) => item.name.trim())
                  .filter(Boolean)
                  .join(', ')
              : p.form.speaker_name,
        },
      };
    });
  };

  // Agenda CRUD
  const handleSaveAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPerformers = (agendaModal.form.performers || []).filter(
      (p) => p.name.trim().length > 0
    );
    const derivedLabel =
      cleanPerformers.length > 0
        ? cleanPerformers.map((p) => p.name.trim()).join(', ')
        : agendaModal.form.speaker_name;
    const payload: Omit<AgendaItem, 'id'> = {
      ...agendaModal.form,
      performers: cleanPerformers,
      speaker_id: cleanPerformers.find((p) => p.speaker_id)?.speaker_id ?? agendaModal.form.speaker_id,
      speaker_name: derivedLabel,
    };

    const isEdit = Boolean(agendaModal.editingId);
    const url = isEdit
      ? `/api/admin/agendas/${agendaModal.editingId}`
      : '/api/admin/agendas';
    const res = await authFetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to save agenda item.');
      return;
    }
    setAgendaModal((prev) => ({ ...prev, open: false }));
    notify(
      'success',
      isEdit
        ? 'Agenda session & performers updated live.'
        : 'New agenda session & performers published.'
    );
    await Promise.all([refreshPublicEvent(), loadOverview()]);
  };

  const handleDeleteAgenda = async (id: string) => {
    const res = await authFetch(`/api/admin/agendas/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('success', 'Agenda session deleted.');
      await Promise.all([refreshPublicEvent(), loadOverview()]);
    } else {
      notify('error', 'Failed to delete agenda item.');
    }
  };

  // Event settings save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    setSavingSettings(true);
    try {
      const res = await authFetch('/api/admin/event-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm),
      });
      const json = await res.json();
      if (!res.ok) {
        notify('error', json.error || 'Failed to update event settings.');
        return;
      }
      setSettingsForm(json.settings);
      notify('success', 'Event settings saved and published to visitor pages.');
      await Promise.all([refreshPublicEvent(), loadOverview()]);
    } finally {
      setSavingSettings(false);
    }
  };

  // Sponsor CRUD
  const handleSaveSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = Boolean(sponsorModal.editingId);
    const url = isEdit
      ? `/api/admin/sponsors/${sponsorModal.editingId}`
      : '/api/admin/sponsors';
    const res = await authFetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sponsorModal.form),
    });
    if (!res.ok) {
      notify('error', 'Failed to save sponsor.');
      return;
    }
    setSponsorModal((p) => ({ ...p, open: false }));
    notify('success', isEdit ? 'Sponsor updated.' : 'Sponsor added.');
    await Promise.all([refreshPublicEvent(), loadOverview()]);
  };

  const handleDeleteSponsor = async (id: string) => {
    const res = await authFetch(`/api/admin/sponsors/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('success', 'Sponsor removed.');
      await Promise.all([refreshPublicEvent(), loadOverview()]);
    }
  };

  // Exhibitor CRUD
  const handleSaveExhibitor = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = Boolean(exhibitorModal.editingId);
    const url = isEdit
      ? `/api/admin/exhibitors/${exhibitorModal.editingId}`
      : '/api/admin/exhibitors';
    const res = await authFetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(exhibitorModal.form),
    });
    if (!res.ok) {
      notify('error', 'Failed to save exhibitor.');
      return;
    }
    setExhibitorModal((p) => ({ ...p, open: false }));
    notify('success', isEdit ? 'Exhibitor updated.' : 'Exhibitor added.');
    await Promise.all([refreshPublicEvent(), loadOverview()]);
  };

  const handleDeleteExhibitor = async (id: string) => {
    const res = await authFetch(`/api/admin/exhibitors/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('success', 'Exhibitor removed.');
      await Promise.all([refreshPublicEvent(), loadOverview()]);
    }
  };

  // ---- UNAUTHENTICATED GATE ----
  if (!token || !admin) {
    return (
      <div className="min-h-screen bg-[#092B55] flex flex-col justify-center items-center p-4 bg-tech-grid">
        <div className="w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-[#092B55] px-6 py-6 border-b border-white/10 flex items-center justify-between">
            <BrandLogo variant="light" compact />
            <span className="text-xs font-semibold text-[#E5B936]">Admin Portal</span>
          </div>

          <div className="p-6 sm:p-8">
            {authStatusLoading ? (
              <div className="py-8 text-center text-sm text-slate-500">
                Checking admin access...
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <h1 className="font-display text-xl font-bold text-[#092B55]">
                    {needsSetup
                      ? 'Initial Admin Account Setup'
                      : 'Sign In to CLOUDX 2026 Admin'}
                  </h1>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {needsSetup
                      ? 'Create the primary administrator account for CLOUDX 2026. This one-time setup locks automatically once claimed.'
                      : 'Authorized CLOUDX Event Committee members only. Manage delegates, speakers, agenda, and event details.'}
                  </p>
                </div>

                {authError && (
                  <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                    {authError}
                  </div>
                )}

                {needsSetup && (
                  <div>
                    <label
                      htmlFor="setup_name"
                      className="block text-xs font-semibold text-[#092B55] mb-1"
                    >
                      Administrator Name
                    </label>
                    <input
                      id="setup_name"
                      type="text"
                      required
                      value={setupName}
                      onChange={(e) => setSetupName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#075E9E]"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin_email"
                    className="block text-xs font-semibold text-[#092B55] mb-1"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin_email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@cloudx2026.id"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#075E9E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin_pass"
                    className="block text-xs font-semibold text-[#092B55] mb-1"
                  >
                    Password {needsSetup && '(min. 8 characters)'}
                  </label>
                  <input
                    id="admin_pass"
                    type="password"
                    required
                    minLength={needsSetup ? 8 : 1}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#075E9E]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] disabled:opacity-50 rounded-md transition-colors"
                >
                  <Lock className="w-4 h-4" />
                  {authSubmitting
                    ? 'Processing...'
                    : needsSetup
                      ? 'Create Admin Account & Enter'
                      : 'Sign In'}
                </button>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-medium text-[#075E9E] hover:text-[#092B55]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Public Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---- AUTHENTICATED ADMIN WORKSPACE ----
  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'participants', label: 'Participants', icon: <Users className="w-4 h-4" /> },
    { id: 'agenda', label: 'Agenda', icon: <Calendar className="w-4 h-4" /> },
    { id: 'speakers', label: 'Speakers', icon: <Mic className="w-4 h-4" /> },
    { id: 'event', label: 'Event & Partners', icon: <Settings className="w-4 h-4" /> },
  ];

  const speakers = eventData?.speakers || [];
  const agendas = eventData?.agendas || [];
  const sponsors = eventData?.sponsors || [];
  const exhibitors = eventData?.exhibitors || [];

  return (
    <div className="min-h-screen bg-[#F2F5F9] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#092B55] text-white shrink-0 flex flex-col">
        <div className="p-5 border-b border-white/10 flex items-center justify-between lg:block">
          <BrandLogo variant="light" compact />
          <p className="text-[11px] text-[#25B5C9] mt-1 font-medium">
            Event Operations Console
          </p>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-[#075E9E] text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 border-t border-white/10 hidden lg:block space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-white truncate">{admin.full_name}</p>
            <p className="text-slate-400 truncate">{admin.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 text-center px-3 py-2 text-xs font-medium bg-white/10 hover:bg-white/15 rounded-md transition-colors"
            >
              Public Site
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-red-200 bg-red-500/20 hover:bg-red-500/30 rounded-md transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">CLOUDX 2026 / Admin</p>
            <h1 className="font-display text-lg font-bold text-[#092B55]">
              {navTabs.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="px-3.5 py-2 text-xs font-semibold text-[#092B55] border border-slate-300 hover:border-[#092B55] rounded-md transition-colors whitespace-nowrap"
            >
              View Public Website
            </Link>
            <button
              type="button"
              onClick={logout}
              className="lg:hidden px-3 py-2 text-xs font-semibold text-red-700 border border-red-200 rounded-md"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Toast notification */}
        {toast && (
          <div
            className={`mx-6 mt-4 px-4 py-3 rounded-lg text-sm font-medium border ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {toast.text}
          </div>
        )}

        <main className="p-6 flex-1 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Total Registrants</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#092B55] tabular-nums">
                    {overview.totalRegistrations}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    of {overview.maxCapacity} max capacity
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Remaining Capacity</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#075E9E] tabular-nums">
                    {overview.remainingCapacity}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Available delegate seats</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Total Students</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#087FAF] tabular-nums">
                    {overview.studentCount}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Registered students</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Total Professionals</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#092B55] tabular-nums">
                    {overview.professionalCount}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Industry professionals</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Breakdown by Category */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display text-base font-bold text-[#092B55]">
                    Participants by Category
                  </h2>
                  <div className="space-y-3">
                    {Object.entries(overview.categoryBreakdown).map(([cat, count]) => {
                      const pct =
                        overview.totalRegistrations > 0
                          ? Math.round((count / overview.totalRegistrations) * 100)
                          : 0;
                      return (
                        <div key={cat}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-medium text-slate-700">{cat}</span>
                            <span className="font-mono font-semibold text-[#092B55] tabular-nums">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#075E9E]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Registration Type & Program Totals */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <h2 className="font-display text-base font-bold text-[#092B55]">
                    Registration Pass Mix & Content
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(overview.registrationTypeBreakdown).map(([type, count]) => (
                      <div key={type} className="bg-[#F2F5F9] rounded-lg p-4">
                        <p className="text-xs text-slate-600">{type}</p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#092B55] tabular-nums">
                          {count}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
                    <div className="flex justify-between p-2.5 bg-slate-50 rounded">
                      <span className="text-slate-600">Speakers</span>
                      <span className="font-mono font-bold text-[#092B55]">{overview.speakerCount}</span>
                    </div>
                    <div className="flex justify-between p-2.5 bg-slate-50 rounded">
                      <span className="text-slate-600">Agenda Sessions</span>
                      <span className="font-mono font-bold text-[#092B55]">{overview.agendaCount}</span>
                    </div>
                    <div className="flex justify-between p-2.5 bg-slate-50 rounded">
                      <span className="text-slate-600">Exhibitors</span>
                      <span className="font-mono font-bold text-[#092B55]">{overview.exhibitorCount}</span>
                    </div>
                    <div className="flex justify-between p-2.5 bg-slate-50 rounded">
                      <span className="text-slate-600">Sponsors</span>
                      <span className="font-mono font-bold text-[#092B55]">{overview.sponsorCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Registrations */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#092B55]">
                    Latest Registrations
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('participants')}
                    className="text-xs font-semibold text-[#075E9E] hover:text-[#092B55]"
                  >
                    Manage All Participants
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3 font-semibold">Code</th>
                        <th className="px-6 py-3 font-semibold">Full Name</th>
                        <th className="px-6 py-3 font-semibold">Institution</th>
                        <th className="px-6 py-3 font-semibold">Category</th>
                        <th className="px-6 py-3 font-semibold">Type</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.recentRegistrations.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3 font-mono text-xs font-semibold text-[#075E9E] tabular-nums">
                            {r.registration_code}
                          </td>
                          <td className="px-6 py-3 font-medium text-[#092B55]">{r.full_name}</td>
                          <td className="px-6 py-3 text-slate-600">{r.institution}</td>
                          <td className="px-6 py-3 text-xs text-slate-600">{r.participant_category}</td>
                          <td className="px-6 py-3 text-xs font-medium text-[#087FAF]">
                            {r.registration_type}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PARTICIPANT MANAGEMENT */}
          {activeTab === 'participants' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={regSearch}
                      onChange={(e) => setRegSearch(e.target.value)}
                      placeholder="Search name, email, institution, code..."
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#075E9E]"
                    />
                  </div>
                  <select
                    value={regCategory}
                    onChange={(e) => setRegCategory(e.target.value)}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#075E9E]"
                  >
                    {PARTICIPANT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c === 'All' ? 'All Categories' : c}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  Export CSV ({registrations.length})
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#092B55] text-xs text-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Reg. Code</th>
                        <th className="px-4 py-3 font-semibold">Participant</th>
                        <th className="px-4 py-3 font-semibold">Institution & Role</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold">Type</th>
                        <th className="px-4 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {registrations.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                            No participants match the current search or filter.
                          </td>
                        </tr>
                      ) : (
                        registrations.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-[#075E9E] tabular-nums whitespace-nowrap">
                              {r.registration_code}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-[#092B55]">{r.full_name}</p>
                              <p className="text-xs text-slate-500">{r.email}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-slate-700 font-medium">{r.institution}</p>
                              <p className="text-xs text-slate-500">{r.job_position}</p>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                              {r.participant_category}
                            </td>
                            <td className="px-4 py-3 text-xs text-[#087FAF] font-medium whitespace-nowrap">
                              {r.registration_type}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedReg(r)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#075E9E] hover:bg-slate-100 rounded mr-1"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRegistration(r.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AGENDA MANAGEMENT */}
          {activeTab === 'agenda' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                  Manage agenda schedules, session details, rooms, and multiple performers per session dynamically.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSpeakerPickerId('');
                    setAgendaModal({
                      open: true,
                      editingId: null,
                      form: {
                        time_slot: '16.00–16.30',
                        title: '',
                        description_id: '',
                        description_en: '',
                        session_detail_id: '',
                        session_detail_en: '',
                        location_room: 'Plenary Hall · JICC',
                        speaker_id: null,
                        speaker_name: '',
                        performers: [],
                        category: 'Conference Session',
                        sort_order: agendas.length + 1,
                      },
                    });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  Add Session
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {agendas.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
                  >
                    <div className="lg:col-span-6 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-[#075E9E] tabular-nums">
                          {item.time_slot}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#087FAF]">{item.category}</span>
                        {item.location_room && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-slate-500">
                              <MapPin className="w-3 h-3" />
                              {item.location_room}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-[#092B55]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                        {item.description_id}
                      </p>
                    </div>

                    <div className="lg:col-span-4">
                      <p className="text-[11px] font-semibold text-slate-500 mb-1.5">
                        Pengisi Acara ({item.performers?.length || 0})
                      </p>
                      <AgendaPerformerList
                        performers={item.performers}
                        fallbackLabel={item.speaker_name || 'Committee'}
                        mode="compact"
                        maxCompact={2}
                      />
                    </div>

                    <div className="lg:col-span-2 flex items-center lg:justify-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSpeakerPickerId('');
                          setAgendaModal({
                            open: true,
                            editingId: item.id,
                            form: {
                              time_slot: item.time_slot,
                              title: item.title,
                              description_id: item.description_id,
                              description_en: item.description_en,
                              session_detail_id: item.session_detail_id || '',
                              session_detail_en: item.session_detail_en || '',
                              location_room: item.location_room || 'Plenary Hall · JICC',
                              speaker_id: item.speaker_id,
                              speaker_name: item.speaker_name,
                              performers: (item.performers || []).map((p) => ({ ...p })),
                              category: item.category,
                              sort_order: item.sort_order,
                            },
                          });
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#092B55] border border-slate-300 hover:border-[#092B55] rounded-md"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAgenda(item.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SPEAKER MANAGEMENT */}
          {activeTab === 'speakers' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">
                  Manage speaker profiles, upload portraits, and publish updates directly to the website.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setSpeakerModal({
                      open: true,
                      editingId: null,
                      form: {
                        full_name: '',
                        title: '',
                        organization: '',
                        category: 'Cloud Technology Expert',
                        topic: '',
                        bio_id: '',
                        bio_en: '',
                        photo_url: '',
                        is_keynote: false,
                        sort_order: speakers.length + 1,
                      },
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  Add Speaker
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {speakers.map((sp) => (
                  <div
                    key={sp.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className="h-48 bg-[#092B55]">
                      <SafeImage
                        src={sp.photo_url}
                        alt={sp.full_name}
                        fallbackTitle={sp.full_name}
                        fallbackSubtitle={sp.category}
                        variant="portrait"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <p className="text-xs font-medium text-[#087FAF]">{sp.category}</p>
                      <h3 className="font-display text-base font-bold text-[#092B55] mt-1">
                        {sp.full_name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">{sp.title}</p>
                      <p className="text-xs text-slate-500">{sp.organization}</p>
                      <p className="text-xs text-slate-700 mt-2 line-clamp-2">
                        <span className="font-semibold">Topic:</span> {sp.topic}
                      </p>
                      <div className="mt-auto pt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSpeakerModal({
                              open: true,
                              editingId: sp.id,
                              form: {
                                full_name: sp.full_name,
                                title: sp.title,
                                organization: sp.organization,
                                category: sp.category,
                                topic: sp.topic,
                                bio_id: sp.bio_id,
                                bio_en: sp.bio_en,
                                photo_url: sp.photo_url,
                                is_keynote: sp.is_keynote,
                                sort_order: sp.sort_order,
                              },
                            })
                          }
                          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#092B55] border border-slate-300 hover:border-[#092B55] rounded-md"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSpeaker(sp.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: EVENT SETTINGS, SPONSORS & EXHIBITORS */}
          {activeTab === 'event' && settingsForm && (
            <div className="space-y-8">
              {/* Event Settings Form */}
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#092B55]">
                      General Event Configuration
                    </h2>
                    <p className="text-xs text-slate-500">
                      Updates reflect immediately across Home, About, Agenda, and Registration pages.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-4 py-2 text-xs font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md whitespace-nowrap"
                  >
                    {savingSettings ? 'Saving...' : 'Save Event Settings'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Event Name
                    </label>
                    <input
                      type="text"
                      value={settingsForm.event_name}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, event_name: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={settingsForm.tagline}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, tagline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={settingsForm.subtitle}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, subtitle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#092B55] mb-1">
                    Official Theme
                  </label>
                  <input
                    type="text"
                    value={settingsForm.theme}
                    onChange={(e) => setSettingsForm({ ...settingsForm, theme: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Countdown Date (YYYY-MM-DD)
                    </label>
                    <input
                      type="date"
                      value={settingsForm.event_date}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, event_date: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Display Date (ID)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.event_date_display_id}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          event_date_display_id: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Event Hours
                    </label>
                    <input
                      type="text"
                      value={settingsForm.event_time}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, event_time: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Max Capacity
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={10000}
                      value={settingsForm.max_capacity}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          max_capacity: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Venue Name
                    </label>
                    <input
                      type="text"
                      value={settingsForm.venue_name}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, venue_name: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Venue Address
                    </label>
                    <input
                      type="text"
                      value={settingsForm.venue_address}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, venue_address: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Description (Bahasa Indonesia)
                    </label>
                    <textarea
                      rows={3}
                      value={settingsForm.description_id}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, description_id: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#092B55] mb-1">
                      Description (English)
                    </label>
                    <textarea
                      rows={3}
                      value={settingsForm.description_en}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, description_en: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              </form>

              {/* Sponsors Management */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#092B55]">
                    Sponsors & Media Partners ({sponsors.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setSponsorModal({
                        open: true,
                        editingId: null,
                        form: {
                          name: '',
                          tier: 'Supporting Sponsor',
                          description: '',
                          logo_url: '',
                          website_url: '',
                          sort_order: sponsors.length + 1,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#092B55] hover:bg-[#075E9E] rounded-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Sponsor
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {sponsors.map((sp) => (
                    <div
                      key={sp.id}
                      className="border border-slate-200 rounded-lg p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#087FAF]">{sp.tier}</p>
                        <p className="text-sm font-bold text-[#092B55] truncate">{sp.name}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setSponsorModal({
                              open: true,
                              editingId: sp.id,
                              form: {
                                name: sp.name,
                                tier: sp.tier,
                                description: sp.description,
                                logo_url: sp.logo_url,
                                website_url: sp.website_url,
                                sort_order: sp.sort_order,
                              },
                            })
                          }
                          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
                          aria-label="Edit sponsor"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSponsor(sp.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          aria-label="Delete sponsor"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exhibitors Management */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#092B55]">
                    Industry Exhibitors ({exhibitors.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setExhibitorModal({
                        open: true,
                        editingId: null,
                        form: {
                          company_name: '',
                          category: 'Cloud Service Provider',
                          booth_number: `F0${exhibitors.length + 1}`,
                          description: '',
                          logo_url: '',
                          website_url: '',
                          sort_order: exhibitors.length + 1,
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#092B55] hover:bg-[#075E9E] rounded-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Exhibitor
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {exhibitors.map((ex) => (
                    <div
                      key={ex.id}
                      className="border border-slate-200 rounded-lg p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono font-bold text-[#075E9E]">
                          Booth {ex.booth_number} · {ex.category}
                        </p>
                        <p className="text-sm font-bold text-[#092B55] truncate">
                          {ex.company_name}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExhibitorModal({
                              open: true,
                              editingId: ex.id,
                              form: {
                                company_name: ex.company_name,
                                category: ex.category,
                                booth_number: ex.booth_number,
                                description: ex.description,
                                logo_url: ex.logo_url,
                                website_url: ex.website_url,
                                sort_order: ex.sort_order,
                              },
                            })
                          }
                          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
                          aria-label="Edit exhibitor"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteExhibitor(ex.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          aria-label="Delete exhibitor"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* PARTICIPANT DETAIL MODAL */}
      {selectedReg && (
        <div className="fixed inset-0 z-50 bg-[#092B55]/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#075E9E]">
                  {selectedReg.registration_code}
                </p>
                <h3 className="font-display text-lg font-bold text-[#092B55]">
                  {selectedReg.full_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReg(null)}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-slate-500">Email</dt>
                <dd className="font-semibold text-[#092B55] break-all">{selectedReg.email}</dd>
              </div>
              <div>
                <dt className="text-slate-500">WhatsApp</dt>
                <dd className="font-mono font-semibold text-[#092B55]">{selectedReg.whatsapp}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Institution</dt>
                <dd className="font-semibold text-[#092B55]">{selectedReg.institution}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Position</dt>
                <dd className="font-semibold text-[#092B55]">{selectedReg.job_position}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Category</dt>
                <dd className="font-semibold text-[#092B55]">
                  {selectedReg.participant_category}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Registration Type</dt>
                <dd className="font-semibold text-[#075E9E]">{selectedReg.registration_type}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Country</dt>
                <dd className="font-semibold text-[#092B55]">{selectedReg.country}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold text-emerald-700">{selectedReg.status}</dd>
              </div>
            </dl>
            <div className="pt-3 border-t border-slate-200 flex justify-between">
              <button
                type="button"
                onClick={() => handleDeleteRegistration(selectedReg.id)}
                className="px-3.5 py-2 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-md"
              >
                Delete Participant
              </button>
              <button
                type="button"
                onClick={() => setSelectedReg(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#092B55] text-white rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SPEAKER EDITOR MODAL */}
      {speakerModal.open && (
        <div className="fixed inset-0 z-50 bg-[#092B55]/70 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveSpeaker}
            className="bg-white rounded-xl max-w-xl w-full p-6 space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-lg font-bold text-[#092B55]">
                {speakerModal.editingId ? 'Edit Speaker Profile' : 'Add New Speaker'}
              </h3>
              <button
                type="button"
                onClick={() => setSpeakerModal((p) => ({ ...p, open: false }))}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">Full Name *</label>
                <input
                  required
                  value={speakerModal.form.full_name}
                  onChange={(e) =>
                    setSpeakerModal((p) => ({
                      ...p,
                      form: { ...p.form, full_name: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">Category *</label>
                <select
                  value={speakerModal.form.category}
                  onChange={(e) =>
                    setSpeakerModal((p) => ({
                      ...p,
                      form: { ...p.form, category: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                >
                  {SPEAKER_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">Job Title *</label>
                <input
                  required
                  value={speakerModal.form.title}
                  onChange={(e) =>
                    setSpeakerModal((p) => ({
                      ...p,
                      form: { ...p.form, title: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">
                  Institution / Company *
                </label>
                <input
                  required
                  value={speakerModal.form.organization}
                  onChange={(e) =>
                    setSpeakerModal((p) => ({
                      ...p,
                      form: { ...p.form, organization: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">Session Topic *</label>
              <input
                required
                value={speakerModal.form.topic}
                onChange={(e) =>
                  setSpeakerModal((p) => ({
                    ...p,
                    form: { ...p.form, topic: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">
                Photo Upload or Image URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  value={speakerModal.form.photo_url}
                  onChange={(e) =>
                    setSpeakerModal((p) => ({
                      ...p,
                      form: { ...p.form, photo_url: e.target.value },
                    }))
                  }
                  placeholder="/src/assets/images/... or upload image"
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-[#092B55] rounded-md cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingMedia ? 'Uploading...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        void handleUploadImage(file, (url) =>
                          setSpeakerModal((p) => ({
                            ...p,
                            form: { ...p.form, photo_url: url },
                          }))
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">Bio (ID)</label>
                <textarea
                  rows={3}
                  value={speakerModal.form.bio_id}
                  onChange={(e) =>
                    setSpeakerModal((p) => ({
                      ...p,
                      form: { ...p.form, bio_id: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">Bio (EN)</label>
                <textarea
                  rows={3}
                  value={speakerModal.form.bio_en}
                  onChange={(e) =>
                    setSpeakerModal((p) => ({
                      ...p,
                      form: { ...p.form, bio_en: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#092B55]">
              <input
                type="checkbox"
                checked={speakerModal.form.is_keynote}
                onChange={(e) =>
                  setSpeakerModal((p) => ({
                    ...p,
                    form: { ...p.form, is_keynote: e.target.checked },
                  }))
                }
              />
              Feature as Keynote Speaker on Home page
            </label>

            <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSpeakerModal((p) => ({ ...p, open: false }))}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md"
              >
                Save Speaker
              </button>
            </div>
          </form>
        </div>
      )}

      {/* AGENDA EDITOR MODAL */}
      {agendaModal.open && (
        <div className="fixed inset-0 z-50 bg-[#092B55]/75 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveAgenda}
            className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 my-6 shadow-2xl border border-slate-200"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 sticky top-0 bg-white z-10">
              <div>
                <h3 className="font-display text-lg font-bold text-[#092B55]">
                  {agendaModal.editingId
                    ? 'Edit Sesi Agenda & Pengisi Acara'
                    : 'Tambah Sesi Agenda & Pengisi Acara'}
                </h3>
                <p className="text-xs text-slate-500">
                  Semua perubahan langsung tersimpan ke database dan tampil di halaman Agenda & Home.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAgendaModal((p) => ({ ...p, open: false }))}
                className="p-1.5 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Session Core Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">
                  Waktu (WIB) *
                </label>
                <input
                  required
                  value={agendaModal.form.time_slot}
                  onChange={(e) =>
                    setAgendaModal((p) => ({
                      ...p,
                      form: { ...p.form, time_slot: e.target.value },
                    }))
                  }
                  placeholder="10.15–11.00"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">Kategori *</label>
                <select
                  value={agendaModal.form.category}
                  onChange={(e) =>
                    setAgendaModal((p) => ({
                      ...p,
                      form: { ...p.form, category: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                >
                  {AGENDA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">
                  Ruangan / Lokasi
                </label>
                <input
                  value={agendaModal.form.location_room}
                  onChange={(e) =>
                    setAgendaModal((p) => ({
                      ...p,
                      form: { ...p.form, location_room: e.target.value },
                    }))
                  }
                  placeholder="Plenary Hall · JICC"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">
                  Urutan (Sort)
                </label>
                <input
                  type="number"
                  min={1}
                  value={agendaModal.form.sort_order}
                  onChange={(e) =>
                    setAgendaModal((p) => ({
                      ...p,
                      form: { ...p.form, sort_order: Number(e.target.value) || 0 },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">
                Nama Sesi / Judul Agenda *
              </label>
              <input
                required
                value={agendaModal.form.title}
                onChange={(e) =>
                  setAgendaModal((p) => ({
                    ...p,
                    form: { ...p.form, title: e.target.value },
                  }))
                }
                placeholder="Contoh: Panel Discussion: The Future of Data Center Industry"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">
                  Deskripsi Singkat (ID)
                </label>
                <textarea
                  rows={2}
                  value={agendaModal.form.description_id}
                  onChange={(e) =>
                    setAgendaModal((p) => ({
                      ...p,
                      form: { ...p.form, description_id: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">
                  Short Description (EN)
                </label>
                <textarea
                  rows={2}
                  value={agendaModal.form.description_en}
                  onChange={(e) =>
                    setAgendaModal((p) => ({
                      ...p,
                      form: { ...p.form, description_en: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">
                  Detail Materi / Pokok Bahasan (ID)
                </label>
                <textarea
                  rows={3}
                  value={agendaModal.form.session_detail_id}
                  onChange={(e) =>
                    setAgendaModal((p) => ({
                      ...p,
                      form: { ...p.form, session_detail_id: e.target.value },
                    }))
                  }
                  placeholder="Rincian topik, studi kasus, atau alur sesi yang tampil pada modal detail..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">
                  Detailed Topics & Notes (EN)
                </label>
                <textarea
                  rows={3}
                  value={agendaModal.form.session_detail_en}
                  onChange={(e) =>
                    setAgendaModal((p) => ({
                      ...p,
                      form: { ...p.form, session_detail_en: e.target.value },
                    }))
                  }
                  placeholder="Detailed talking points shown in the session detail modal..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>

            {/* Dynamic Performers Builder */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-sm font-bold text-[#092B55]">
                    Pengisi Acara Sesi Ini ({agendaModal.form.performers?.length || 0})
                  </h4>
                  <p className="text-xs text-slate-500">
                    Tambahkan pembicara terdaftar atau pengisi acara kustom (Moderator, MC, Panelis, Panitia).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddCustomPerformer}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#092B55] bg-[#F2F5F9] hover:bg-slate-200 border border-slate-300 rounded-md whitespace-nowrap self-start"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  + Pengisi Kustom
                </button>
              </div>

              {/* Quick import from registered Speakers */}
              <div className="bg-[#F2F5F9] border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <select
                  value={speakerPickerId}
                  onChange={(e) => setSpeakerPickerId(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="">-- Pilih dari Daftar Pembicara Terdaftar --</option>
                  {speakers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} — {s.organization}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!speakerPickerId}
                  onClick={handleAddSpeakerToAgenda}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#075E9E] hover:bg-[#092B55] disabled:opacity-40 rounded-md whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah ke Sesi
                </button>
              </div>

              <datalist id="performer-roles-list">
                <option value="Keynote Speaker" />
                <option value="Pembicara Utama" />
                <option value="Pembicara" />
                <option value="Panelis" />
                <option value="Moderator" />
                <option value="MC / Host" />
                <option value="Sambutan Pembuka" />
                <option value="Tamu Kehormatan" />
                <option value="Narasumber Q&A" />
                <option value="Panitia Penyelenggara" />
              </datalist>

              {(agendaModal.form.performers || []).length === 0 ? (
                <div className="border border-dashed border-slate-300 rounded-lg p-5 text-center text-xs text-slate-500">
                  Belum ada pengisi acara di sesi ini. Pilih pembicara di atas atau klik &ldquo;+ Pengisi Kustom&rdquo;.
                </div>
              ) : (
                <div className="space-y-3">
                  {(agendaModal.form.performers || []).map((perf, idx) => (
                    <div
                      key={perf.id}
                      className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/70 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-md overflow-hidden bg-[#092B55] shrink-0">
                            <SafeImage
                              src={perf.photo_url}
                              alt={perf.name || 'Performer'}
                              fallbackTitle={perf.name || 'P'}
                              variant="portrait"
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                          <span className="text-xs font-bold text-[#092B55] truncate">
                            Pengisi #{idx + 1}
                            {perf.speaker_id ? ' · Terhubung ke Pembicara' : ' · Kustom'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMovePerformer(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 text-slate-500 hover:text-[#092B55] disabled:opacity-30 rounded"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMovePerformer(idx, 1)}
                            disabled={idx === (agendaModal.form.performers?.length || 1) - 1}
                            className="p-1 text-slate-500 hover:text-[#092B55] disabled:opacity-30 rounded"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemovePerformer(idx)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Remove performer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Nama Pengisi Acara *
                          </label>
                          <input
                            required
                            value={perf.name}
                            onChange={(e) =>
                              handleUpdatePerformer(idx, { name: e.target.value })
                            }
                            placeholder="Nama lengkap pengisi acara"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Peran di Sesi *
                          </label>
                          <input
                            list="performer-roles-list"
                            value={perf.role}
                            onChange={(e) =>
                              handleUpdatePerformer(idx, { role: e.target.value })
                            }
                            placeholder="Keynote Speaker / Panelis / Moderator / MC"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Jabatan / Title
                          </label>
                          <input
                            value={perf.title}
                            onChange={(e) =>
                              handleUpdatePerformer(idx, { title: e.target.value })
                            }
                            placeholder="Contoh: CEO / Moderator / Conference Chair"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Institusi / Perusahaan
                          </label>
                          <input
                            value={perf.organization}
                            onChange={(e) =>
                              handleUpdatePerformer(idx, { organization: e.target.value })
                            }
                            placeholder="Nama perusahaan atau institusi"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Foto (URL atau Upload)
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              value={perf.photo_url}
                              onChange={(e) =>
                                handleUpdatePerformer(idx, { photo_url: e.target.value })
                              }
                              placeholder="/src/assets/images/... atau upload"
                              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                            />
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-white border border-slate-300 hover:bg-slate-100 text-[#092B55] rounded-md cursor-pointer whitespace-nowrap">
                              <Upload className="w-3 h-3" />
                              Upload
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    void handleUploadImage(f, (url) =>
                                      handleUpdatePerformer(idx, { photo_url: url })
                                    );
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                            Bio / Catatan Singkat
                          </label>
                          <input
                            value={perf.bio}
                            onChange={(e) =>
                              handleUpdatePerformer(idx, { bio: e.target.value })
                            }
                            placeholder="Ringkasan peran atau pengalaman singkat"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end gap-2 sticky bottom-0 bg-white">
              <button
                type="button"
                onClick={() => setAgendaModal((p) => ({ ...p, open: false }))}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md"
              >
                Simpan Agenda & Pengisi Acara
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SPONSOR MODAL */}
      {sponsorModal.open && (
        <div className="fixed inset-0 z-50 bg-[#092B55]/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSponsor}
            className="bg-white rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-lg font-bold text-[#092B55]">
                {sponsorModal.editingId ? 'Edit Sponsor' : 'Add Sponsor'}
              </h3>
              <button
                type="button"
                onClick={() => setSponsorModal((p) => ({ ...p, open: false }))}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">Name *</label>
              <input
                required
                value={sponsorModal.form.name}
                onChange={(e) =>
                  setSponsorModal((p) => ({ ...p, form: { ...p.form, name: e.target.value } }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">Tier *</label>
              <select
                value={sponsorModal.form.tier}
                onChange={(e) =>
                  setSponsorModal((p) => ({
                    ...p,
                    form: { ...p.form, tier: e.target.value as SponsorTier },
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
              >
                <option value="Main Sponsor">Main Sponsor</option>
                <option value="Supporting Sponsor">Supporting Sponsor</option>
                <option value="Media Partner">Media Partner</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">Description</label>
              <input
                value={sponsorModal.form.description}
                onChange={(e) =>
                  setSponsorModal((p) => ({
                    ...p,
                    form: { ...p.form, description: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">Logo Upload / URL</label>
              <div className="flex items-center gap-2">
                <input
                  value={sponsorModal.form.logo_url}
                  onChange={(e) =>
                    setSponsorModal((p) => ({
                      ...p,
                      form: { ...p.form, logo_url: e.target.value },
                    }))
                  }
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
                <label className="px-3 py-2 text-xs font-semibold bg-slate-100 rounded-md cursor-pointer">
                  Upload
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void handleUploadImage(f, (url) =>
                          setSponsorModal((p) => ({
                            ...p,
                            form: { ...p.form, logo_url: url },
                          }))
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSponsorModal((p) => ({ ...p, open: false }))}
                className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-[#092B55] bg-[#E5B936] rounded-md"
              >
                Save Sponsor
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EXHIBITOR MODAL */}
      {exhibitorModal.open && (
        <div className="fixed inset-0 z-50 bg-[#092B55]/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveExhibitor}
            className="bg-white rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-lg font-bold text-[#092B55]">
                {exhibitorModal.editingId ? 'Edit Exhibitor' : 'Add Exhibitor'}
              </h3>
              <button
                type="button"
                onClick={() => setExhibitorModal((p) => ({ ...p, open: false }))}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">
                Company Name *
              </label>
              <input
                required
                value={exhibitorModal.form.company_name}
                onChange={(e) =>
                  setExhibitorModal((p) => ({
                    ...p,
                    form: { ...p.form, company_name: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">Booth *</label>
                <input
                  required
                  value={exhibitorModal.form.booth_number}
                  onChange={(e) =>
                    setExhibitorModal((p) => ({
                      ...p,
                      form: { ...p.form, booth_number: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#092B55] mb-1">Category *</label>
                <select
                  value={exhibitorModal.form.category}
                  onChange={(e) =>
                    setExhibitorModal((p) => ({
                      ...p,
                      form: { ...p.form, category: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                >
                  {EXHIBITOR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#092B55] mb-1">Description</label>
              <textarea
                rows={3}
                value={exhibitorModal.form.description}
                onChange={(e) =>
                  setExhibitorModal((p) => ({
                    ...p,
                    form: { ...p.form, description: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExhibitorModal((p) => ({ ...p, open: false }))}
                className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-[#092B55] bg-[#E5B936] rounded-md"
              >
                Save Exhibitor
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
