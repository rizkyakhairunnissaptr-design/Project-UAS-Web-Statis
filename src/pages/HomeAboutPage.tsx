import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, MapPin, X } from 'lucide-react';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import { CountdownTimer } from '../components/CountdownTimer';
import { HeroNodeSculpture3D } from '../components/HeroNodeSculpture3D';
import { PillarIsometricIcon } from '../components/Isometric3DIcons';
import { VenueMap } from '../components/VenueMap';
import { scrollToSection } from '../components/Navbar';
import type { NewsItem } from '../types/cloudx';

interface HomeAboutPageProps {
  initialSection?: 'beranda' | 'tentang';
}

export function HomeAboutPage({ initialSection }: HomeAboutPageProps) {
  const { data } = useEventData();
  const { lang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeNews, setActiveNews] = useState<NewsItem | null>(null);

  useEffect(() => {
    const hashTarget =
      location.hash === '#tentang'
        ? 'tentang'
        : location.hash === '#beranda'
        ? 'beranda'
        : initialSection;

    if (hashTarget === 'tentang') {
      const timer = window.setTimeout(() => scrollToSection('tentang'), 80);
      return () => window.clearTimeout(timer);
    }
    if (hashTarget === 'beranda') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [initialSection, location.hash]);

  const settings = data?.settings;
  const news = data?.news || [];
  const capacity = data?.capacity;

  const strategicPillars = [
    {
      num: '01',
      variant: 'cloud-ai' as const,
      title: 'Cloud & AI Infrastructure',
      desc: t(
        'Modernisasi sistem enterprise melalui arsitektur hybrid cloud, klaster GPU berdensitas tinggi, dan jaringan interkoneksi berlatensi rendah.',
        'Enterprise modernization via hybrid cloud architectures, high-density GPU clusters, and ultra-low-latency optical interconnection.'
      ),
    },
    {
      num: '02',
      variant: 'datacenter' as const,
      title: 'Hyperscale Data Center',
      desc: t(
        'Ekspansi kapasitas pusat data Tier-3 dan Tier-4 di koridor Jabodetabek, Batam, serta kota penyangga dengan kesiapan daya dan pendanaan.',
        'Tier-3 and Tier-4 capacity expansion across Greater Jakarta, Batam, and emerging corridors backed by power and capital readiness.'
      ),
    },
    {
      num: '03',
      variant: 'sustainability' as const,
      title: 'Digital Policy & Sustainability',
      desc: t(
        'Tata kelola Zero-Trust, kepatuhan regulasi Perlindungan Data Pribadi, efisiensi PUE melalui liquid cooling, dan integrasi energi terbarukan.',
        'Zero-Trust governance, Personal Data Protection compliance, liquid-cooling PUE optimization, and renewable power procurement.'
      ),
    },
  ];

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

  return (
    <div className="bg-white text-slate-900">
      {/* =================================================================== */}
      {/* SCREEN 1 — #beranda (HERO SECTION)                                  */}
      {/* =================================================================== */}
      <section
        id="beranda"
        className="relative min-h-screen scroll-mt-[72px] pt-5 pb-14 lg:pt-6 lg:pb-16 bg-white flex items-center overflow-hidden"
      >
        {/* Crisp Architectural Hairline Grid */}
        <div
          className="absolute inset-0 bg-arch-grid opacity-60 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 7 Columns: Proposition, CTAs & Live Countdown */}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-slate-200">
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
                <button
                  type="button"
                  onClick={() => navigate('/exhibition#daftar')}
                  className="group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  {t('Daftar Sekarang', 'Register Now')}
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    strokeWidth={1.75}
                  />
                </button>
                <a
                  href="#tentang"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('tentang');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-sky-400 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
                >
                  {t('Jelajahi Acara', 'Explore Event')}
                </a>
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

            {/* Right 5 Columns: Interactive Vanilla Three.js 3D Cloud & Node Sculpture */}
            <div className="lg:col-span-5">
              <HeroNodeSculpture3D />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SCREEN 2 — #tentang (ABOUT CLOUDX & 3 STRATEGIC PILLARS)            */}
      {/* =================================================================== */}
      <section
        id="tentang"
        className="min-h-screen scroll-mt-[72px] pt-5 pb-14 lg:pt-6 lg:pb-16 bg-slate-50 border-t border-slate-200"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Sticky Left Editorial Column (4 cols) */}
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
              <div>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
                  {t(
                    'Membangun Fondasi Infrastruktur Digital ',
                    'Building Indonesia’s Digital Infrastructure '
                  )}
                  <span className="text-sky-600">{t('Indonesia', 'Foundation')}</span>
                </h2>
              </div>

              {/* Official Theme Card */}
              <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-5">
                <p className="text-xs font-semibold text-sky-700">
                  {t('Tema CLOUDX 2026', 'CLOUDX 2026 Theme')}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-900 leading-relaxed">
                  “
                  {settings?.theme ||
                    'Accelerating Digital Infrastructure, Cloud Innovation, and Sustainable Data Center Development in Indonesia'}
                  ”
                </p>
              </div>

              {/* Fast Facts Hairline Panel */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  {t('Profil Penyelenggaraan', 'Official Event Profile')}
                </p>
                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t('Format', 'Format')}</dt>
                    <dd className="font-semibold text-sky-700 text-right">
                      {settings?.event_format || 'Offline'} ({t('Tatap Muka', 'In-Person')})
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t('Tanggal', 'Date')}</dt>
                    <dd className="font-mono font-semibold text-slate-900 text-right tabular-nums">
                      {lang === 'id'
                        ? settings?.event_date_display_id || '19 Desember 2026'
                        : settings?.event_date_display_en || 'December 19, 2026'}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t('Jam', 'Hours')}</dt>
                    <dd className="font-mono font-semibold text-slate-900 text-right tabular-nums">
                      {settings?.event_time || '08.00–17.00 WIB'}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t('Kapasitas', 'Capacity')}</dt>
                    <dd className="font-mono font-semibold text-slate-900 text-right tabular-nums">
                      {settings?.max_capacity || 500} {t('Delegasi', 'Delegates')}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t('Pameran', 'Exhibition')}</dt>
                    <dd className="font-mono font-semibold text-slate-900 text-right tabular-nums">
                      {settings?.target_exhibitors || 20} {t('Exhibitor', 'Exhibitors')}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Right 8 Columns: Narrative + 3 Pillar Cards + VenueMap + Briefings */}
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {t(
                    'Visi Terpadu Pemerintah, Investor, Operator & Praktisi Cloud',
                    'Uniting Policymakers, Capital, Operators & Cloud Architects'
                  )}
                </h3>
                <p className="text-[15px] text-slate-600 leading-relaxed">
                  {t(
                    'Pertumbuhan ekonomi digital Indonesia mendorong lonjakan kebutuhan kapasitas data center berkeandalan tinggi, interkoneksi antarwilayah, serta layanan komputasi awan yang patuh regulasi. Dengan berkembangnya beban kerja AI, perbankan digital, dan layanan publik, infrastruktur cloud kini menjadi penopang utama daya saing nasional.',
                    'Indonesia’s digital economy is accelerating demand for high-reliability data center capacity, regional fiber interconnection, and sovereign cloud platforms. As enterprise AI, digital finance, and public services scale, cloud infrastructure serves as the cornerstone of national competitiveness.'
                  )}
                </p>
                <p className="text-[15px] text-slate-600 leading-relaxed">
                  {t(
                    'Dalam satu hari penuh di Jakarta International Convention Center, CLOUDX 2026 menghubungkan 500 delegasi dari kalangan pemerintah, investor, operator fasilitas, vendor teknologi, akademisi, dan mahasiswa untuk membedah implementasi nyata serta peluang kemitraan strategis.',
                    'Across one full day at the Jakarta International Convention Center, CLOUDX 2026 convenes 500 delegates across regulators, infrastructure funds, operators, technology vendors, faculty, and students to evaluate concrete architectures and cross-sector partnerships.'
                  )}
                </p>
              </div>

              {/* 3 Strategic Pillar Cards with Interactive 3D Isometric Icons */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {strategicPillars.map((pillar) => (
                  <article
                    key={pillar.num}
                    className="bg-white border border-slate-200 rounded-xl p-6 hover:border-sky-400 hover:-translate-y-0.5 transition-all duration-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <PillarIsometricIcon variant={pillar.variant} />
                      <span className="font-mono text-xs font-semibold text-cyan-600 tabular-nums">
                        {pillar.num}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-slate-900 leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
                  </article>
                ))}
              </div>

              {/* Interactive Venue Map & Hall Floorplan */}
              <VenueMap />

              {/* Latest Conference Briefings */}
              {news.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {t('Berita & Pembaruan CLOUDX 2026', 'Latest Briefings Ahead of CLOUDX 2026')}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {news.map((item) => (
                      <article
                        key={item.id}
                        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-sky-400 transition-colors shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                      >
                        <div>
                          <div className="text-xs text-slate-500 flex items-center gap-1.5">
                            <span className="font-medium text-cyan-700">
                              {lang === 'id' ? item.category_id : item.category_en}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {lang === 'id' ? item.date_id : item.date_en}
                            </span>
                          </div>
                          <h4 className="mt-2.5 font-display text-base font-bold text-slate-900 leading-snug">
                            {lang === 'id' ? item.title_id : item.title_en}
                          </h4>
                          <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3">
                            {lang === 'id' ? item.summary_id : item.summary_en}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveNews(item)}
                          className="group mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700 self-start"
                        >
                          {t('Baca Selengkapnya', 'Read Briefing')}
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                            strokeWidth={1.75}
                          />
                        </button>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* Page Continuation Bar to Page 2 & Page 3 */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <div>
                  <p className="text-xs font-semibold text-cyan-700">
                    {t('Jelajahi Program Lengkap', 'Explore Full Program')}
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-slate-900">
                    {t(
                      'Lihat jajaran pembicara, jadwal sesi lengkap, atau direktori pameran.',
                      'Continue to speaker profiles, full conference agenda, or exhibition directory.'
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    to="/program"
                    className="group inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {t('Pembicara & Agenda', 'Speakers & Agenda')}
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      strokeWidth={1.75}
                    />
                  </Link>
                  <Link
                    to="/exhibition"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-sky-400 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {t('Pameran & Registrasi', 'Exhibition & Register')}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Briefing Article Modal */}
      {activeNews && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveNews(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="news-modal-title"
          >
            <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <span className="font-semibold text-cyan-700">
                    {lang === 'id' ? activeNews.category_id : activeNews.category_en}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {lang === 'id' ? activeNews.date_id : activeNews.date_en}
                  </span>
                </div>
                <h3
                  id="news-modal-title"
                  className="mt-2 font-display text-xl font-bold text-slate-900 leading-snug"
                >
                  {lang === 'id' ? activeNews.title_id : activeNews.title_en}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveNews(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label={t('Tutup artikel', 'Close briefing')}
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm font-medium text-slate-800 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-4">
                {lang === 'id' ? activeNews.summary_id : activeNews.summary_en}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {lang === 'id' ? activeNews.content_id : activeNews.content_en}
              </p>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveNews(null)}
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
