import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  Layers,
  MapPin,
  Mic2,
  Pause,
  Play,
} from 'lucide-react';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import { CountdownTimer } from '../components/CountdownTimer';
import { HeroCloudBackdrop3D } from '../components/HeroCloudBackdrop3D';
import { ScrollReveal } from '../components/ScrollReveal';

export function HomePage() {
  const { data } = useEventData();
  const { lang, t } = useLanguage();
  const [scenePaused, setScenePaused] = useState(false);

  const settings = data?.settings;
  const capacity = data?.capacity;

  const rawTagline = settings?.tagline || "Powering Indonesia's Digital Future";
  const renderHeroHeadline = () => {
    const marker = 'Digital Future';
    if (rawTagline.includes(marker)) {
      const idx = rawTagline.indexOf(marker);
      const before = rawTagline.slice(0, idx);
      const after = rawTagline.slice(idx + marker.length);
      return (
        <>
          {before}
          <span className="text-sky-600">{marker}</span>
          {after}
        </>
      );
    }
    return rawTagline;
  };

  const quickHighlights = [
    {
      to: '/about',
      icon: Layers,
      label: t('Tentang & Lokasi', 'About & Venue'),
      title: t('3 Pilar Strategis & Denah JICC', '3 Strategic Pillars & JICC Floorplan'),
      desc: t(
        'Visi infrastruktur digital nasional, tema resmi CLOUDX 2026, peta akses venue, serta berita terbaru.',
        'National digital infrastructure vision, official CLOUDX 2026 theme, venue access map, and briefings.'
      ),
    },
    {
      to: '/speakers',
      icon: Mic2,
      label: t('Pembicara & Panelis', 'Speakers & Panelists'),
      title: t('Pemimpin & Pakar Industri', 'Cloud & Data Center Leaders'),
      desc: t(
        'Profil pembicara keynote dari pemerintah, eksekutif data center hyperscale, dan arsitek cloud & AI.',
        'Keynote speakers across policymakers, hyperscale data center executives, and cloud & AI architects.'
      ),
    },
    {
      to: '/agenda',
      icon: Calendar,
      label: t('Agenda Konferensi', 'Conference Agenda'),
      title: t('Jadwal Lengkap 08.00–17.00 WIB', 'Full-Day Program 08:00–17:00 WIB'),
      desc: t(
        'Rangkaian sesi keynote, diskusi panel, daftar pengisi acara, pencarian sesi, serta fitur cetak agenda.',
        'Full schedule of keynotes, panel discussions, performers, live search, and printable agenda.'
      ),
    },
    {
      to: '/exhibition',
      icon: Building2,
      label: t('Pameran & Sponsor', 'Exhibition & Sponsors'),
      title: t('20 Exhibitor & Ekosistem Mitra', '20 Exhibitors & Partner Ecosystem'),
      desc: t(
        'Direktori 20 booth industri cloud, data center, keamanan siber, dan jajaran sponsor resmi CLOUDX 2026.',
        'Directory of 20 cloud, data center, and cybersecurity booths alongside official CLOUDX 2026 partners.'
      ),
    },
  ];

  return (
    <div className="bg-white text-slate-900">
      {/* =================================================================== */}
      {/* HERO SECTION WITH FULL-BLEED 3D CLOUD INFRASTRUCTURE ANIMATION      */}
      {/* =================================================================== */}
      <section
        id="beranda"
        className="relative min-h-[calc(100vh-72px)] pt-8 pb-14 lg:pt-10 lg:pb-16 bg-slate-50 flex items-center overflow-hidden"
      >
        {/* Subtle architectural grid under 3D WebGL backdrop */}
        <div
          className="absolute inset-0 bg-arch-grid opacity-55 pointer-events-none"
          aria-hidden="true"
        />

        {/* Full-hero-width animated 3D WebGL cloud & fiber infrastructure scene */}
        <HeroCloudBackdrop3D paused={scenePaused} />

        {/* Calibrated directional readability scrim: crisp left contrast, open right 3D viewport */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/70 to-white/35 lg:bg-gradient-to-r lg:from-white/86 lg:via-white/62 lg:to-white/5 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-cyan-600 tabular-nums">
                <span>
                  {lang === 'id'
                    ? (settings?.event_date_display_id || '19 DESEMBER 2026').toUpperCase()
                    : (settings?.event_date_display_en || 'DECEMBER 19, 2026').toUpperCase()}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>JICC JAKARTA</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-slate-900 leading-[1.08] [text-wrap:balance]">
                {renderHeroHeadline()}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {settings
                  ? lang === 'id'
                    ? settings.description_id
                    : settings.description_en
                  : t(
                      'CLOUDX 2026 adalah konferensi nasional dan pameran industri terkemuka yang mempertemukan pemerintah, investor, penyedia layanan cloud, pengelola data center, akademisi, dan profesional teknologi untuk mengakselerasi masa depan infrastruktur digital Indonesia.',
                      'CLOUDX 2026 is a flagship national conference and industry exhibition uniting government leaders, institutional investors, cloud providers, data center operators, academics, and engineering leaders to accelerate Indonesia’s digital infrastructure.'
                    )}
              </p>

              {/* Metadata Summary Line */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-slate-200/90">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-xs text-slate-500">{t('Tanggal', 'Date')}</p>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {lang === 'id'
                        ? settings?.event_date_display_id || '19 Desember 2026'
                        : settings?.event_date_display_en || 'December 19, 2026'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-cyan-600 mt-0.5 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-xs text-slate-500">{t('Waktu', 'Time')}</p>
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {settings?.event_time || '08.00–17.00 WIB'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-xs text-slate-500">{t('Lokasi', 'Venue')}</p>
                    <p className="text-sm font-semibold text-slate-900">JICC, Jakarta Pusat</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to="/register"
                  className="group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap"
                >
                  {t('Daftar Sekarang', 'Register Now')}
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    strokeWidth={1.75}
                  />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-700 bg-white/95 border border-slate-300 hover:border-sky-400 hover:text-slate-900 active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap"
                >
                  {t('Jelajahi Acara', 'Explore Event')}
                </Link>
              </div>

              {/* Precision White-Cyan Live Countdown Strip */}
              <div className="pt-2">
                <CountdownTimer
                  targetDateStr={settings?.event_date || '2026-12-19'}
                  remainingSeats={capacity?.remainingCapacity}
                  maxSeats={capacity?.maxCapacity}
                />
              </div>
            </div>

            {/* Right 5 Columns: Unobstructed 3D Viewport Window + Compact Motion Control */}
            <div className="lg:col-span-5 flex flex-col justify-end lg:min-h-[420px]">
              <div className="mt-4 lg:mt-auto bg-white/95 border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between gap-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {t('Simulasi Infrastruktur Cloud 3D', '3D Cloud Infrastructure Topology')}
                  </p>
                  <p className="font-mono text-[11px] text-cyan-700 tabular-nums truncate">
                    {t(
                      'Node Hyperscale · Jaringan Optik · Live',
                      'Hyperscale Nodes · Optical Mesh · Live'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScenePaused((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-sky-50 hover:text-sky-700 border border-slate-200 hover:border-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 active:scale-95"
                  aria-label={
                    scenePaused
                      ? t('Putar animasi 3D', 'Play 3D animation')
                      : t('Jeda animasi 3D', 'Pause 3D animation')
                  }
                >
                  {scenePaused ? (
                    <>
                      <Play className="w-3.5 h-3.5 text-sky-600" strokeWidth={1.75} />
                      <span>{t('Putar', 'Play')}</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 text-sky-600" strokeWidth={1.75} />
                      <span>{t('Jeda', 'Pause')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* OVERVIEW DIRECTORY ACROSS PAGES                                     */}
      {/* =================================================================== */}
      <section className="py-14 lg:py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {t('Eksplorasi Program ', 'Explore the Complete ')}
                  <span className="text-sky-600">CLOUDX 2026</span>
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                  {t(
                    'Akses detail visi konferensi, jajaran pembicara, jadwal sesi, hingga direktori pameran.',
                    'Navigate directly to conference overview, featured speakers, full agenda, and exhibition.'
                  )}
                </p>
              </div>
              <Link
                to="/register"
                className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-600 hover:text-sky-700 whitespace-nowrap"
              >
                {t('Buka Formulir Registrasi', 'Open Delegate Registration')}
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {quickHighlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.to} delayMs={idx * 65} className="h-full">
                  <Link
                    to={item.to}
                    className="group h-full bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-sky-400 hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
                        <Icon className="w-5 h-5" strokeWidth={1.75} />
                      </div>
                      <p className="mt-4 text-xs font-semibold text-cyan-700">{item.label}</p>
                      <h3 className="mt-1 font-display text-base font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 group-hover:text-sky-700">
                      {t('Buka Halaman', 'Open Page')}
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                        strokeWidth={1.75}
                      />
                    </span>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
