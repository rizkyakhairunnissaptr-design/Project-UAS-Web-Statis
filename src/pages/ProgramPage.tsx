import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  Printer,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import { AgendaPerformerList } from '../components/AgendaPerformerList';
import { SafeImage } from '../components/SafeImage';
import { scrollToSection } from '../components/Navbar';
import type { AgendaItem, Speaker } from '../types/cloudx';

const SPEAKER_CATEGORIES = [
  'All',
  'Government Representative',
  'Data Center Industry Executive',
  'Cloud Technology Expert',
  'Digital Infrastructure Specialist',
];

const PREFERRED_AGENDA_CATEGORIES = [
  'Registration',
  'Ceremony',
  'Keynote',
  'Conference Session',
  'Networking',
  'Panel Discussion',
  'Interactive Session',
];

interface ProgramPageProps {
  initialSection?: 'pembicara' | 'agenda';
}

export function ProgramPage({ initialSection }: ProgramPageProps) {
  const { data, loading } = useEventData();
  const { lang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [speakerCategory, setSpeakerCategory] = useState('All');
  const [activeSpeaker, setActiveSpeaker] = useState<Speaker | null>(null);

  const [agendaCategory, setAgendaCategory] = useState('All');
  const [agendaSearch, setAgendaSearch] = useState('');
  const [activeSession, setActiveSession] = useState<AgendaItem | null>(null);

  useEffect(() => {
    const hashTarget =
      location.hash === '#agenda'
        ? 'agenda'
        : location.hash === '#pembicara'
        ? 'pembicara'
        : initialSection;

    if (hashTarget === 'agenda') {
      const timer = window.setTimeout(() => scrollToSection('agenda'), 80);
      return () => window.clearTimeout(timer);
    }
    if (hashTarget === 'pembicara') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [initialSection, location.hash]);

  const settings = data?.settings;
  const speakers = data?.speakers || [];
  const agendas = data?.agendas || [];

  const filteredSpeakers = useMemo(() => {
    if (speakerCategory === 'All') return speakers;
    return speakers.filter((s) => s.category === speakerCategory);
  }, [speakers, speakerCategory]);

  const agendaCategories = useMemo(() => {
    const existing = new Set(agendas.map((a) => a.category));
    const ordered = PREFERRED_AGENDA_CATEGORIES.filter((c) => existing.has(c));
    const extra = Array.from(existing).filter((c) => !PREFERRED_AGENDA_CATEGORIES.includes(c));
    return ['All', ...ordered, ...extra];
  }, [agendas]);

  const filteredAgendas = useMemo(() => {
    const q = agendaSearch.trim().toLowerCase();
    return agendas.filter((item) => {
      const matchCat = agendaCategory === 'All' || item.category === agendaCategory;
      const matchPerformers = (item.performers || []).some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.organization.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q)
      );
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.speaker_name.toLowerCase().includes(q) ||
        item.location_room.toLowerCase().includes(q) ||
        item.description_id.toLowerCase().includes(q) ||
        item.description_en.toLowerCase().includes(q) ||
        item.session_detail_id.toLowerCase().includes(q) ||
        item.session_detail_en.toLowerCase().includes(q) ||
        matchPerformers;
      return matchCat && matchQuery;
    });
  }, [agendas, agendaCategory, agendaSearch]);

  return (
    <div className="bg-white text-slate-900">
      {/* =================================================================== */}
      {/* #pembicara (SPEAKERS & PANELISTS)                                   */}
      {/* =================================================================== */}
      <section
        id="pembicara"
        className="min-h-screen scroll-mt-[72px] pt-8 pb-14 lg:pt-10 lg:pb-16 bg-white"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
                {t('Para Pemimpin & Pakar Industri ', 'Industry Leaders & Specialists in ')}
                <span className="text-sky-600">Cloud &amp; Data Center</span>
              </h1>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                {t(
                  'Pelajari profil pembuat kebijakan, eksekutif operator data center, arsitek cloud & AI, serta spesialis infrastruktur berkelanjutan yang mengisi rangkaian sesi CLOUDX 2026.',
                  'Explore profiles of policymakers, hyperscale data center executives, cloud & AI architects, and sustainable infrastructure specialists leading CLOUDX 2026.'
                )}
              </p>
            </div>

            <a
              href="#agenda"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('agenda');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 hover:border-sky-400 rounded-lg transition-colors whitespace-nowrap self-start lg:self-auto"
            >
              {t('Lihat Jadwal Agenda', 'Jump to Conference Agenda')}
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </a>
          </div>

          {/* Interactive Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {SPEAKER_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSpeakerCategory(cat)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  speakerCategory === cat
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-400 hover:text-slate-900'
                }`}
              >
                {cat === 'All' ? t('Semua Kategori', 'All Categories') : cat}
              </button>
            ))}
          </div>

          {/* Speakers Editorial Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-[420px] bg-slate-50 border border-slate-200 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredSpeakers.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-12 text-center">
              <p className="text-sm text-slate-600">
                {t(
                  'Belum ada pembicara pada kategori ini.',
                  'No speakers currently listed in this category.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSpeakers.map((speaker) => (
                <article
                  key={speaker.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-sky-400 hover:-translate-y-0.5 transition-all duration-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                >
                  <div className="aspect-[4/3] bg-slate-50 border-b border-slate-100 overflow-hidden">
                    <SafeImage
                      src={speaker.photo_url}
                      alt={speaker.full_name}
                      fallbackTitle={speaker.full_name}
                      fallbackSubtitle={speaker.category}
                      variant="portrait"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-1.5">
                      <span className="text-cyan-700 font-semibold">{speaker.category}</span>
                      {speaker.is_keynote && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-sky-700 font-semibold">
                            {t('Pembicara Utama', 'Keynote')}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                      {speaker.full_name}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-slate-700">{speaker.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{speaker.organization}</p>

                    <p className="mt-4 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {lang === 'id' ? speaker.bio_id : speaker.bio_en}
                    </p>

                    <div className="mt-auto pt-4 mt-5 border-t border-slate-100 space-y-3">
                      <div>
                        <span className="text-xs font-medium text-slate-500 block">
                          {t('Topik Sesi', 'Session Topic')}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">{speaker.topic}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSpeaker(speaker)}
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700"
                      >
                        {t('Lihat Profil Lengkap', 'View Full Profile')}
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                          strokeWidth={1.75}
                        />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* #agenda (CONFERENCE SCHEDULE)                                       */}
      {/* =================================================================== */}
      <section
        id="agenda"
        className="min-h-screen scroll-mt-[72px] pt-8 pb-14 lg:pt-10 lg:pb-16 bg-slate-50 border-t border-slate-200"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
              {t('Agenda Lengkap & ', 'Full Conference Program & ')}
              <span className="text-sky-600">{t('Pengisi Acara', 'Performers')}</span>
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {t(
                'Rangkaian sesi keynote, diskusi panel strategis, presentasi teknis, dan daftar pengisi acara mulai pukul 08.00 hingga 17.00 WIB di Jakarta International Convention Center.',
                'Full-day program of strategic keynotes, executive panels, technical tracks, and session speakers from 08:00 to 17:00 WIB at JICC Jakarta.'
              )}
            </p>
          </div>

          {/* Structured Date, Time, Venue & Print Action Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-800">
              <span className="inline-flex items-center gap-2 font-semibold font-mono tabular-nums">
                <Calendar className="w-4 h-4 text-sky-600" strokeWidth={1.75} />
                {lang === 'id'
                  ? settings?.event_date_display_id || '19 Desember 2026'
                  : settings?.event_date_display_en || 'December 19, 2026'}
              </span>
              <span className="inline-flex items-center gap-2 font-mono tabular-nums font-semibold text-cyan-700">
                <Clock className="w-4 h-4 text-cyan-600" strokeWidth={1.75} />
                {settings?.event_time || '08.00–17.00 WIB'}
              </span>
              <span className="inline-flex items-center gap-2 text-slate-600">
                <MapPin className="w-4 h-4 text-sky-600" strokeWidth={1.75} />
                {settings?.venue_name || 'Jakarta International Convention Center (JICC)'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-sky-400 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-sky-600" strokeWidth={1.75} />
              {t('Cetak Agenda', 'Print Schedule')}
            </button>
          </div>

          {/* Responsive Session Filter Bar + Search Input */}
          <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {agendaCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAgendaCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    agendaCategory === cat
                      ? 'bg-sky-600 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-400 hover:text-slate-900'
                  }`}
                >
                  {cat === 'All' ? t('Semua Sesi', 'All Sessions') : cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={agendaSearch}
                onChange={(e) => setAgendaSearch(e.target.value)}
                placeholder={t(
                  'Cari sesi, ruang, atau pengisi acara...',
                  'Search session, room, or performer...'
                )}
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Precision Vertical Schedule Timeline / Table */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : filteredAgendas.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-600">
              {t(
                'Tidak ditemukan sesi yang cocok dengan filter Anda.',
                'No agenda sessions match your current filter.'
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="hidden lg:grid grid-cols-12 gap-6 px-6 py-3.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <div className="col-span-2">{t('Waktu & Ruang', 'Time & Room')}</div>
                <div className="col-span-5">{t('Sesi & Deskripsi', 'Session & Overview')}</div>
                <div className="col-span-4">{t('Pengisi Acara', 'Performers & Speakers')}</div>
                <div className="col-span-1 text-right">{t('Detail', 'Detail')}</div>
              </div>

              <div className="divide-y divide-slate-200">
                {filteredAgendas.map((item) => {
                  const isHighlight =
                    item.category === 'Keynote' || item.category === 'Panel Discussion';
                  return (
                    <div
                      key={item.id}
                      className={`p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start transition-colors ${
                        isHighlight
                          ? 'bg-sky-50/35 hover:bg-sky-50/60'
                          : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="lg:col-span-2 space-y-1">
                        <div className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                          {item.time_slot}
                        </div>
                        <p className="text-xs font-semibold text-cyan-700">{item.category}</p>
                        {item.location_room && (
                          <p className="text-xs text-slate-500 inline-flex items-start gap-1 pt-0.5">
                            <MapPin
                              className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400"
                              strokeWidth={1.75}
                            />
                            <span>{item.location_room}</span>
                          </p>
                        )}
                      </div>

                      <div className="lg:col-span-5">
                        <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                          {lang === 'id' ? item.description_id : item.description_en}
                        </p>
                      </div>

                      <div className="lg:col-span-4">
                        <p className="lg:hidden text-xs font-semibold text-slate-500 mb-2 inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-cyan-600" strokeWidth={1.75} />
                          {t('Pengisi Acara', 'Performers & Speakers')}
                        </p>
                        <AgendaPerformerList
                          performers={item.performers}
                          fallbackLabel={item.speaker_name || 'CLOUDX Event Committee'}
                          mode="compact"
                          maxCompact={3}
                        />
                      </div>

                      <div className="no-print lg:col-span-1 flex lg:justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveSession(item)}
                          className="group inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 transition-colors whitespace-nowrap"
                        >
                          {t('Detail', 'Details')}
                          <ChevronRight
                            className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                            strokeWidth={1.75}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Page Navigation Bar */}
          <div className="no-print bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              {t('Kembali ke Beranda & Tentang', 'Back to Home & Overview')}
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/exhibition"
                className="group inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
              >
                {t('Pameran & Registrasi Delegasi', 'Exhibition & Delegate Registration')}
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Speaker Detail Modal */}
      {activeSpeaker && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveSpeaker(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="speaker-modal-title"
          >
            <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                  <SafeImage
                    src={activeSpeaker.photo_url}
                    alt={activeSpeaker.full_name}
                    fallbackTitle={activeSpeaker.full_name}
                    variant="portrait"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-cyan-700">{activeSpeaker.category}</p>
                  <h3
                    id="speaker-modal-title"
                    className="font-display text-xl font-bold text-slate-900 mt-0.5"
                  >
                    {activeSpeaker.full_name}
                  </h3>
                  <p className="text-sm font-medium text-slate-700">{activeSpeaker.title}</p>
                  <p className="text-xs text-slate-500">{activeSpeaker.organization}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSpeaker(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label={t('Tutup detail pembicara', 'Close speaker detail')}
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-4">
                <p className="text-xs font-semibold text-sky-700">
                  {t('Topik Sesi CLOUDX 2026', 'CLOUDX 2026 Session Topic')}
                </p>
                <p className="mt-1 font-display text-base font-bold text-slate-900">
                  {activeSpeaker.topic}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  {t('Biografi Profesional', 'Executive Biography')}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {lang === 'id' ? activeSpeaker.bio_id : activeSpeaker.bio_en}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setActiveSpeaker(null);
                  navigate('/exhibition#daftar');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors"
              >
                {t('Daftar Hadir di Sesi Ini', 'Register for This Session')}
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => setActiveSpeaker(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-sky-400 rounded-lg transition-colors"
              >
                {t('Tutup', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Session Detail Modal */}
      {activeSession && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveSession(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="session-modal-title"
          >
            <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="font-mono text-sky-700 tabular-nums inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {activeSession.time_slot}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-cyan-700">{activeSession.category}</span>
                  {activeSession.location_room && (
                    <>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-600 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.75} />
                        {activeSession.location_room}
                      </span>
                    </>
                  )}
                </div>
                <h3
                  id="session-modal-title"
                  className="mt-2 font-display text-xl sm:text-2xl font-bold text-slate-900"
                >
                  {activeSession.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label={t('Tutup detail sesi', 'Close session detail')}
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-1.5">
                  {t('Ringkasan Sesi', 'Session Overview')}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {lang === 'id' ? activeSession.description_id : activeSession.description_en}
                </p>
              </div>

              {(activeSession.session_detail_id || activeSession.session_detail_en) && (
                <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-sky-700 mb-1.5">
                    {t('Materi & Fokus Pembahasan', 'Technical Focus & Takeaways')}
                  </p>
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {lang === 'id'
                      ? activeSession.session_detail_id
                      : activeSession.session_detail_en}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-3 inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-cyan-600" strokeWidth={1.75} />
                  {t('Pengisi Acara & Panelis', 'Performers & Panelists')}
                </p>
                <AgendaPerformerList
                  performers={activeSession.performers}
                  fallbackLabel={activeSession.speaker_name || 'CLOUDX Event Committee'}
                  mode="detailed"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setActiveSession(null);
                  navigate('/exhibition#daftar');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors"
              >
                {t('Amankan Kursi Delegasi', 'Reserve Delegate Seat')}
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-sky-400 rounded-lg transition-colors"
              >
                {t('Tutup', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
