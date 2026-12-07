import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Printer,
  Search,
  Ticket,
  Users,
} from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import type {
  ParticipantCategory,
  Registration,
  RegistrationType,
} from '../types/cloudx';

const CATEGORIES: ParticipantCategory[] = [
  'Student',
  'Academic',
  'Professional',
  'Business Owner',
  'Government Representative',
  'General Public',
];

const REG_TYPES: RegistrationType[] = [
  'Conference Only',
  'Conference + Exhibition',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WA_RE = /^\+?[0-9\s\-()]{8,20}$/;

function buildPassSvg(reg: Registration, eventDate: string, eventTime: string, venueName: string) {
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  // Deterministic geometric verification matrix derived from registration code
  let seed = 0;
  for (let i = 0; i < reg.registration_code.length; i++) {
    seed = (seed * 31 + reg.registration_code.charCodeAt(i)) >>> 0;
  }
  const cells: string[] = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const isCorner =
        (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      const bit = ((seed >> ((r * 7 + c) % 24)) ^ (r * 3 + c * 5)) & 1;
      if (isCorner || bit === 1) {
        cells.push(
          `<rect x="${630 + c * 14}" y="${155 + r * 14}" width="11" height="11" rx="2" fill="#092B55"/>`
        );
      }
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
  <rect width="800" height="420" rx="16" fill="#092B55"/>
  <rect x="0" y="0" width="800" height="96" rx="16" fill="#075E9E"/>
  <rect x="0" y="80" width="800" height="16" fill="#075E9E"/>
  <text x="40" y="48" fill="#FFFFFF" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="26" font-weight="800">CLOUDX 2026</text>
  <text x="40" y="72" fill="#E5B936" font-family="DM Sans, Arial, sans-serif" font-size="13" font-weight="600">OFFICIAL DELEGATE PASS · POWERING INDONESIA'S DIGITAL FUTURE</text>
  <text x="760" y="54" text-anchor="end" fill="#25B5C9" font-family="monospace" font-size="18" font-weight="700">${esc(reg.registration_code)}</text>

  <rect x="32" y="120" width="540" height="264" rx="12" fill="#FFFFFF"/>
  <text x="56" y="156" fill="#087FAF" font-family="DM Sans, Arial, sans-serif" font-size="12" font-weight="700">${esc(reg.participant_category.toUpperCase())} · ${esc(reg.registration_type.toUpperCase())}</text>
  <text x="56" y="192" fill="#092B55" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="24" font-weight="800">${esc(reg.full_name)}</text>
  <text x="56" y="218" fill="#334155" font-family="DM Sans, Arial, sans-serif" font-size="14">${esc(reg.job_position)} — ${esc(reg.institution)}</text>
  <line x1="56" y1="240" x2="548" y2="240" stroke="#E2E8F0" stroke-width="1"/>
  <text x="56" y="268" fill="#64748B" font-family="DM Sans, Arial, sans-serif" font-size="12">DATE &amp; TIME</text>
  <text x="56" y="288" fill="#092B55" font-family="DM Sans, Arial, sans-serif" font-size="14" font-weight="700">${esc(eventDate)} · ${esc(eventTime)}</text>
  <text x="56" y="320" fill="#64748B" font-family="DM Sans, Arial, sans-serif" font-size="12">VENUE</text>
  <text x="56" y="340" fill="#092B55" font-family="DM Sans, Arial, sans-serif" font-size="14" font-weight="700">${esc(venueName)}</text>
  <text x="56" y="366" fill="#64748B" font-family="monospace" font-size="11">Email: ${esc(reg.email)} · WhatsApp: ${esc(reg.whatsapp)}</text>

  <rect x="596" y="120" width="172" height="264" rx="12" fill="#F2F5F9"/>
  <text x="682" y="144" text-anchor="middle" fill="#092B55" font-family="DM Sans, Arial, sans-serif" font-size="11" font-weight="700">CHECK-IN CODE</text>
  ${cells.join('\n  ')}
  <text x="682" y="284" text-anchor="middle" fill="#092B55" font-family="monospace" font-size="13" font-weight="700">${esc(reg.registration_code)}</text>
  <text x="682" y="308" text-anchor="middle" fill="#16A34A" font-family="DM Sans, Arial, sans-serif" font-size="12" font-weight="700">STATUS: CONFIRMED</text>
  <text x="682" y="352" text-anchor="middle" fill="#475569" font-family="DM Sans, Arial, sans-serif" font-size="10">Present at JICC Main Foyer</text>
  <text x="682" y="367" text-anchor="middle" fill="#475569" font-family="DM Sans, Arial, sans-serif" font-size="10">Desk opens 08.00 WIB</text>
</svg>`;
}

export function RegistrationPage() {
  const { data, refresh } = useEventData();
  const { lang, t } = useLanguage();
  const [mode, setMode] = useState<'register' | 'verify'>('register');

  // Form state
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    whatsapp: '',
    institution: '',
    job_position: '',
    participant_category: 'Professional' as ParticipantCategory,
    country: 'Indonesia',
    registration_type: 'Conference + Exhibition' as RegistrationType,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [confirmed, setConfirmed] = useState<Registration | null>(null);

  // Verify existing registration state
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);

  const settings = data?.settings;
  const capacity = data?.capacity;
  const isFull = Boolean(capacity && capacity.remainingCapacity <= 0);
  const fillPercent = capacity
    ? Math.min(100, Math.round((capacity.registeredCount / capacity.maxCapacity) * 100))
    : 0;

  const validateClient = () => {
    const errs: Record<string, string> = {};
    if (form.full_name.trim().length < 2) {
      errs.full_name = t('Nama lengkap wajib diisi minimal 2 karakter.', 'Full name must be at least 2 characters.');
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      errs.email = t('Format alamat email tidak valid.', 'Please enter a valid email address.');
    }
    if (!WA_RE.test(form.whatsapp.trim())) {
      errs.whatsapp = t(
        'Masukkan nomor WhatsApp yang valid (contoh: +6281234567890).',
        'Please enter a valid WhatsApp number (e.g., +6281234567890).'
      );
    }
    if (form.institution.trim().length < 2) {
      errs.institution = t('Nama institusi atau perusahaan wajib diisi.', 'Institution or company is required.');
    }
    if (form.job_position.trim().length < 2) {
      errs.job_position = t('Jabatan atau status mahasiswa wajib diisi.', 'Job position or student field is required.');
    }
    if (form.country.trim().length < 2) {
      errs.country = t('Negara wajib diisi.', 'Country is required.');
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    if (!validateClient()) {
      setBanner({
        type: 'error',
        text: t('Mohon lengkapi seluruh kolom wajib dengan format yang benar.', 'Please correct the highlighted fields before submitting.'),
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.fields) setFieldErrors(json.fields);
        setBanner({
          type: 'error',
          text:
            json.code === 'DUPLICATE_EMAIL'
              ? t(
                  'Alamat email ini sudah terdaftar pada CLOUDX 2026. Gunakan tab Verifikasi Bukti untuk mengunduh ulang tiket Anda.',
                  'This email address is already registered for CLOUDX 2026. Use the Verify Pass tab to re-download your pass.'
                )
              : json.error || t('Pendaftaran gagal diproses.', 'Registration could not be completed.'),
        });
        return;
      }

      setConfirmed(json.registration as Registration);
      setBanner({
        type: 'success',
        text: t(
          'Pendaftaran berhasil! Nomor registrasi unik Anda telah diterbitkan dan tersimpan di database CLOUDX 2026.',
          'Registration confirmed! Your unique registration code has been generated and stored in the CLOUDX 2026 database.'
        ),
      });
      await refresh();
    } catch {
      setBanner({
        type: 'error',
        text: t('Terjadi gangguan koneksi server. Silakan coba lagi.', 'Network error. Please try again.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setVerifyLoading(true);
    try {
      const params = new URLSearchParams({
        code: verifyCode.trim(),
        email: verifyEmail.trim(),
      });
      const res = await fetch(`/api/registrations/verify?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setBanner({
          type: 'error',
          text: t(
            'Data pendaftaran tidak ditemukan. Pastikan kode registrasi dan email sesuai.',
            'No matching registration found. Please verify your code and email address.'
          ),
        });
        return;
      }
      setConfirmed(json.registration as Registration);
      setBanner({
        type: 'success',
        text: t('Bukti pendaftaran ditemukan.', 'Registration record verified.'),
      });
    } catch {
      setBanner({
        type: 'error',
        text: t('Gagal memverifikasi data pendaftaran.', 'Unable to verify registration.'),
      });
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleDownloadPass = (reg: Registration) => {
    const eventDate =
      lang === 'id'
        ? settings?.event_date_display_id || '19 Desember 2026'
        : settings?.event_date_display_en || 'December 19, 2026';
    const svg = buildPassSvg(
      reg,
      eventDate,
      settings?.event_time || '08.00–17.00 WIB',
      settings?.venue_name || 'Jakarta International Convention Center (JICC)'
    );
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CLOUDX2026-Pass-${reg.registration_code}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#F2F5F9]">
      <PageBanner
        kicker={t('Registrasi Delegasi · CLOUDX 2026', 'Delegate Registration · CLOUDX 2026')}
        title={t('Pendaftaran Peserta Resmi CLOUDX 2026', 'Official Delegate Registration')}
        description={t(
          'Lengkapi formulir pendaftaran di bawah ini untuk mengamankan kursi Anda pada 19 Desember 2026 di Jakarta International Convention Center. Kapasitas dibatasi maksimal 500 peserta.',
          'Complete the registration form below to secure your seat on December 19, 2026 at the Jakarta International Convention Center. Total capacity is strictly capped at 500 delegates.'
        )}
      />

      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Status Notification Banner */}
          {banner && (
            <div
              role="alert"
              className={`mb-6 rounded-xl p-4 border flex items-start gap-3 ${
                banner.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {banner.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <p className="text-sm font-medium">{banner.text}</p>
            </div>
          )}

          {/* Confirmation Screen */}
          {confirmed ? (
            <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-[#092B55] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#E5B936]">
                    {t('Bukti Pendaftaran Terkonfirmasi', 'Confirmed Delegate Pass')}
                  </p>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold">
                    {confirmed.full_name}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1">
                    {confirmed.job_position} · {confirmed.institution}
                  </p>
                </div>
                <div className="bg-[#075E9E]/60 border border-[#25B5C9]/50 rounded-lg px-4 py-3 text-left sm:text-right">
                  <p className="text-[11px] text-slate-300">
                    {t('Nomor Registrasi Unik', 'Registration Code')}
                  </p>
                  <p className="font-mono text-lg font-bold text-[#E5B936] tabular-nums">
                    {confirmed.registration_code}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-3.5 bg-[#F2F5F9] rounded-lg">
                    <dt className="text-xs text-slate-500">Email</dt>
                    <dd className="font-semibold text-[#092B55] mt-0.5 break-all">
                      {confirmed.email}
                    </dd>
                  </div>
                  <div className="p-3.5 bg-[#F2F5F9] rounded-lg">
                    <dt className="text-xs text-slate-500">WhatsApp</dt>
                    <dd className="font-mono font-semibold text-[#092B55] mt-0.5 tabular-nums">
                      {confirmed.whatsapp}
                    </dd>
                  </div>
                  <div className="p-3.5 bg-[#F2F5F9] rounded-lg">
                    <dt className="text-xs text-slate-500">
                      {t('Kategori Peserta', 'Participant Category')}
                    </dt>
                    <dd className="font-semibold text-[#092B55] mt-0.5">
                      {confirmed.participant_category}
                    </dd>
                  </div>
                  <div className="p-3.5 bg-[#F2F5F9] rounded-lg">
                    <dt className="text-xs text-slate-500">
                      {t('Tipe Akses', 'Registration Type')}
                    </dt>
                    <dd className="font-semibold text-[#075E9E] mt-0.5">
                      {confirmed.registration_type}
                    </dd>
                  </div>
                  <div className="p-3.5 bg-[#F2F5F9] rounded-lg">
                    <dt className="text-xs text-slate-500">{t('Negara', 'Country')}</dt>
                    <dd className="font-semibold text-[#092B55] mt-0.5">{confirmed.country}</dd>
                  </div>
                  <div className="p-3.5 bg-[#F2F5F9] rounded-lg">
                    <dt className="text-xs text-slate-500">{t('Lokasi & Tanggal', 'Event Details')}</dt>
                    <dd className="font-semibold text-[#092B55] mt-0.5">
                      {lang === 'id'
                        ? settings?.event_date_display_id || '19 Desember 2026'
                        : settings?.event_date_display_en || 'December 19, 2026'}{' '}
                      · JICC Jakarta
                    </dd>
                  </div>
                </dl>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownloadPass(confirmed)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      {t('Unduh Bukti Pendaftaran', 'Download Registration Pass')}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#092B55] border border-slate-300 hover:border-[#092B55] rounded-md transition-colors whitespace-nowrap"
                    >
                      <Printer className="w-4 h-4" />
                      {t('Cetak', 'Print')}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmed(null);
                      setBanner(null);
                      setForm({
                        full_name: '',
                        email: '',
                        whatsapp: '',
                        institution: '',
                        job_position: '',
                        participant_category: 'Professional',
                        country: 'Indonesia',
                        registration_type: 'Conference + Exhibition',
                      });
                    }}
                    className="text-xs font-semibold text-[#075E9E] hover:text-[#092B55]"
                  >
                    {t('Daftarkan Peserta Lain', 'Register Another Delegate')}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Form Card */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
                {/* Mode Tabs */}
                <div className="border-b border-slate-200 px-6 pt-5 flex items-center gap-6">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setBanner(null);
                    }}
                    className={`pb-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      mode === 'register'
                        ? 'border-[#092B55] text-[#092B55]'
                        : 'border-transparent text-slate-500 hover:text-[#092B55]'
                    }`}
                  >
                    {t('Formulir Registrasi Baru', 'New Delegate Registration')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('verify');
                      setBanner(null);
                    }}
                    className={`pb-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      mode === 'verify'
                        ? 'border-[#092B55] text-[#092B55]'
                        : 'border-transparent text-slate-500 hover:text-[#092B55]'
                    }`}
                  >
                    {t('Verifikasi & Unduh Ulang Bukti', 'Verify & Re-download Pass')}
                  </button>
                </div>

                {mode === 'register' ? (
                  <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
                    {isFull && (
                      <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-lg p-4 text-sm font-medium">
                        {t(
                          'Kuota maksimal 500 peserta telah terpenuhi. Pendaftaran ditutup sementara.',
                          'Maximum capacity of 500 delegates has been reached. Registration is currently closed.'
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="full_name"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Nama Lengkap *', 'Full Name *')}
                        </label>
                        <input
                          id="full_name"
                          type="text"
                          required
                          value={form.full_name}
                          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                          placeholder="Contoh: Budi Santoso"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        />
                        {fieldErrors.full_name && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.full_name}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Alamat Email *', 'Email Address *')}
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="nama@perusahaan.co.id"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        />
                        {fieldErrors.email && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="whatsapp"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Nomor WhatsApp *', 'WhatsApp Number *')}
                        </label>
                        <input
                          id="whatsapp"
                          type="tel"
                          required
                          value={form.whatsapp}
                          onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                          placeholder="+6281234567890"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] font-mono focus:outline-none focus:border-[#075E9E]"
                        />
                        {fieldErrors.whatsapp && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.whatsapp}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="country"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Negara *', 'Country *')}
                        </label>
                        <input
                          id="country"
                          type="text"
                          required
                          value={form.country}
                          onChange={(e) => setForm({ ...form, country: e.target.value })}
                          placeholder="Indonesia"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        />
                        {fieldErrors.country && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.country}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="institution"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Institusi / Perusahaan *', 'Institution / Company *')}
                        </label>
                        <input
                          id="institution"
                          type="text"
                          required
                          value={form.institution}
                          onChange={(e) => setForm({ ...form, institution: e.target.value })}
                          placeholder="PT Teknologi Nusantara / Universitas Indonesia"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        />
                        {fieldErrors.institution && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.institution}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="job_position"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Jabatan / Status Mahasiswa *', 'Job Position / Student *')}
                        </label>
                        <input
                          id="job_position"
                          type="text"
                          required
                          value={form.job_position}
                          onChange={(e) => setForm({ ...form, job_position: e.target.value })}
                          placeholder="Cloud Architect / Mahasiswa S1 Informatika"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        />
                        {fieldErrors.job_position && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.job_position}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="participant_category"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Kategori Peserta *', 'Participant Category *')}
                        </label>
                        <select
                          id="participant_category"
                          value={form.participant_category}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              participant_category: e.target.value as ParticipantCategory,
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="registration_type"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Jenis Registrasi *', 'Registration Type *')}
                        </label>
                        <select
                          id="registration_type"
                          value={form.registration_type}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              registration_type: e.target.value as RegistrationType,
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        >
                          {REG_TYPES.map((rt) => (
                            <option key={rt} value={rt}>
                              {rt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200">
                      <p className="text-xs text-slate-500">
                        {t(
                          'Satu alamat email hanya dapat digunakan untuk satu pendaftaran resmi.',
                          'Each email address may only be used for one official registration.'
                        )}
                      </p>
                      <button
                        type="submit"
                        disabled={submitting || isFull}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap"
                      >
                        <Ticket className="w-4 h-4" />
                        {submitting
                          ? t('Memproses Pendaftaran...', 'Submitting Registration...')
                          : t('Kirim Pendaftaran', 'Complete Registration')}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleVerify} className="p-6 sm:p-8 space-y-5">
                    <p className="text-sm text-slate-600">
                      {t(
                        'Masukkan nomor registrasi unik dan alamat email yang digunakan saat mendaftar untuk melihat dan mengunduh ulang bukti pendaftaran Anda.',
                        'Enter your unique registration code and registered email address to verify and re-download your pass.'
                      )}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="verify_code"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Nomor Registrasi', 'Registration Code')}
                        </label>
                        <input
                          id="verify_code"
                          type="text"
                          required
                          value={verifyCode}
                          onChange={(e) => setVerifyCode(e.target.value)}
                          placeholder="CLX26-1001-IDN"
                          className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="verify_email"
                          className="block text-xs font-semibold text-[#092B55] mb-1.5"
                        >
                          {t('Alamat Email Terdaftar', 'Registered Email')}
                        </label>
                        <input
                          id="verify_email"
                          type="email"
                          required
                          value={verifyEmail}
                          onChange={(e) => setVerifyEmail(e.target.value)}
                          placeholder="nama@perusahaan.co.id"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-[#092B55] focus:outline-none focus:border-[#075E9E]"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={verifyLoading}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#092B55] hover:bg-[#075E9E] rounded-md transition-colors whitespace-nowrap"
                    >
                      <Search className="w-4 h-4" />
                      {verifyLoading
                        ? t('Memeriksa...', 'Verifying...')
                        : t('Cari Bukti Pendaftaran', 'Find My Pass')}
                    </button>
                  </form>
                )}
              </div>

              {/* Right Sidebar: Capacity & Pass Info */}
              <aside className="lg:col-span-4 space-y-5">
                <div className="bg-[#092B55] text-white rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#25B5C9]">
                      {t('Kapasitas Delegasi Real-Time', 'Live Seat Availability')}
                    </span>
                    <Users className="w-4 h-4 text-[#E5B936]" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-3xl font-bold text-white tabular-nums">
                      {capacity ? capacity.remainingCapacity : 500}
                    </span>
                    <span className="text-xs text-slate-300 font-mono tabular-nums">
                      {t('Tersisa dari', 'Remaining of')} {capacity?.maxCapacity || 500}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#25B5C9] transition-all duration-300"
                      style={{ width: `${fillPercent}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {t(
                      'Pendaftaran otomatis ditutup setelah mencapai batas 500 peserta terdaftar.',
                      'Registration automatically closes once 500 confirmed delegates are reached.'
                    )}
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="font-display text-base font-bold text-[#092B55]">
                    {t('Fasilitas Delegasi', 'What Your Pass Includes')}
                  </h3>
                  <div className="space-y-3 text-sm text-slate-600">
                    <div>
                      <p className="font-semibold text-[#092B55]">Conference Only</p>
                      <p className="text-xs mt-0.5 leading-relaxed">
                        {t(
                          'Akses penuh seluruh sesi Keynote, Sesi 1–4, Panel Diskusi, Interactive Q&A, serta materi digital & sertifikat kehadiran.',
                          'Full access to Keynotes, Sessions 1–4, Panel Discussion, Interactive Q&A, digital proceedings, and attendance certificate.'
                        )}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100">
                      <p className="font-semibold text-[#075E9E]">Conference + Exhibition</p>
                      <p className="text-xs mt-0.5 leading-relaxed">
                        {t(
                          'Seluruh fasilitas Conference Only ditambah akses penuh 20 booth pameran industri, demo solusi teknis, dan sesi business networking.',
                          'All Conference Only benefits plus full access to all 20 industry exhibition pavilions, live demos, and executive networking lounge.'
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
