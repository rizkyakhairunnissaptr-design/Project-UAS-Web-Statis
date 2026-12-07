import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Printer,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import { CountdownTimer } from '../components/CountdownTimer';
import { HeroNodeSculpture3D } from '../components/HeroNodeSculpture3D';
import { ExhibitionEcosystem3D, PillarIsometricIcon } from '../components/Isometric3DIcons';
import { AgendaPerformerList } from '../components/AgendaPerformerList';
import { SafeImage } from '../components/SafeImage';
import { VenueMap } from '../components/VenueMap';
import { RegistrationSection } from '../components/RegistrationSection';
import { scrollToSection, type SectionId } from '../components/Navbar';
import type { AgendaItem, NewsItem, Speaker } from '../types/cloudx';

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

const EXHIBITOR_CATEGORIES = [
  'All',
  'Data Center Provider',
  'Cloud Service Provider',
  'Cybersecurity Company',
  'Network Infrastructure',
  'Technology Solutions',
];

interface LandingPageProps {
  initialSection?: SectionId;
}

export function LandingPage({ initialSection }: LandingPageProps) {
  const { data, loading } = useEventData();
  const { lang, t } = useLanguage();

  // Interactive states for Speakers, Agenda, Exhibition, and Modals
  const [speakerCategory, setSpeakerCategory] = useState('All');
  const [activeSpeaker, setActiveSpeaker] = useState<Speaker | null>(null);

  const [agendaCategory, setAgendaCategory] = useState('All');
  const [agendaSearch, setAgendaSearch] = useState('');
  const [activeSession, setActiveSession] = useState<AgendaItem | null>(null);

  const [exhibitorCategory, setExhibitorCategory] = useState('All');
  const [activeNews, setActiveNews] = useState<NewsItem | null>(null);

  useEffect(() => {
    if (initialSection) {
      const timer = window.setTimeout(() => scrollToSection(initialSection), 80);
      return () => window.clearTimeout(timer);
    }
  }, [initialSection]);

  const settings = data?.settings;
  const speakers = data?.speakers || [];
  const agendas = data?.agendas || [];
  const sponsors = data?.sponsors || [];
  const exhibitors = data?.exhibitors || [];
  const news = data?.news || [];
  const capacity = data?.capacity;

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

  const filteredExhibitors = useMemo(() => {
    if (exhibitorCategory === 'All') return exhibitors;
    return exhibitors.filter((e) => e.category === exhibitorCategory);
  }, [exhibitors, exhibitorCategory]);

  const mainSponsors = sponsors.filter((s) => s.tier === 'Main Sponsor');
  const supportingSponsors = sponsors.filter((s) => s.tier === 'Supporting Sponsor');
  const mediaPartners = sponsors.filter((s) => s.tier === 'Media Partner');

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

  // Format hero headline cleanly without gradients (solid #0F172A + solid #0284C7 keyword)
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
                <span aria-hidden="true" className="text-slate-300">·</span>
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
                    <p className="text-sm font-semibold text-slate-900">
                      JICC, Jakarta Pusat
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href="#daftar"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('daftar');
                  }}
                  className="group inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  {t('Daftar Sekarang', 'Register Now')}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
                </a>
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
        className="min-h-screen scroll-mt-[72px] pt-5 pb-14 lg:pt-6 lg:pb-16 bg-slate-50 border-y border-slate-200"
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
                  “{settings?.theme ||
                    'Accelerating Digital Infrastructure, Cloud Innovation, and Sustainable Data Center Development in Indonesia'}”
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

            {/* Right 8 Columns: Narrative + 3 Pillar Cards with Animated CSS 3D Isometric Icons */}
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
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {pillar.desc}
                    </p>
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
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
                        </button>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SCREEN 3 — #pembicara (SPEAKERS & PANELISTS — ZERO 3D CLUTTER)      */}
      {/* =================================================================== */}
      <section
        id="pembicara"
        className="min-h-screen scroll-mt-[72px] pt-5 pb-14 lg:pt-6 lg:pb-16 bg-white"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
              {t('Para Pemimpin & Pakar Industri ', 'Industry Leaders & Specialists in ')}
              <span className="text-sky-600">Cloud &amp; Data Center</span>
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {t(
                'Pelajari profil pembuat kebijakan, eksekutif operator data center, arsitek cloud & AI, serta spesialis infrastruktur berkelanjutan yang mengisi rangkaian sesi CLOUDX 2026.',
                'Explore profiles of policymakers, hyperscale data center executives, cloud & AI architects, and sustainable infrastructure specialists leading CLOUDX 2026.'
              )}
            </p>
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
                    <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                      {speaker.full_name}
                    </h3>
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
                        <span className="text-sm font-semibold text-slate-900">
                          {speaker.topic}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSpeaker(speaker)}
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700"
                      >
                        {t('Lihat Profil Lengkap', 'View Full Profile')}
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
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
      {/* SCREEN 4 — #agenda (CONFERENCE SCHEDULE — ZERO 3D GIMMICK)          */}
      {/* =================================================================== */}
      <section
        id="agenda"
        className="min-h-screen scroll-mt-[72px] pt-5 pb-14 lg:pt-6 lg:pb-16 bg-slate-50 border-y border-slate-200"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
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
                placeholder={t('Cari sesi, ruang, atau pengisi acara...', 'Search session, room, or performer...')}
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Precision Vertical Schedule Timeline / Table */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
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
                        isHighlight ? 'bg-sky-50/35 hover:bg-sky-50/60' : 'bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      {/* Monospace Tabular Time Slot & Room */}
                      <div className="lg:col-span-2 space-y-1">
                        <div className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                          {item.time_slot}
                        </div>
                        <p className="text-xs font-semibold text-cyan-700">
                          {item.category}
                        </p>
                        {item.location_room && (
                          <p className="text-xs text-slate-500 inline-flex items-start gap-1 pt-0.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" strokeWidth={1.75} />
                            <span>{item.location_room}</span>
                          </p>
                        )}
                      </div>

                      {/* Session Title & Description */}
                      <div className="lg:col-span-5">
                        <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                          {lang === 'id' ? item.description_id : item.description_en}
                        </p>
                      </div>

                      {/* Performers Component */}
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

                      {/* Detail Trigger */}
                      <div className="no-print lg:col-span-1 flex lg:justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveSession(item)}
                          className="group inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 transition-colors whitespace-nowrap"
                        >
                          {t('Detail', 'Details')}
                          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* SCREEN 5 — #pameran (EXHIBITION BENTO GRID & PARTNER ECOSYSTEM)     */}
      {/* =================================================================== */}
      <section
        id="pameran"
        className="min-h-screen scroll-mt-[72px] pt-5 pb-14 lg:pt-6 lg:pb-16 bg-white"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl">
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
              {t('Etalase Infrastruktur & ', 'Digital Infrastructure Showcase & ')}
              <span className="text-sky-600">{t('20 Exhibitor Industri', '20 Industry Exhibitors')}</span>
            </h2>
          </div>

          {/* Bento Architectural Grid Header pairing 1 Interactive 3D Ecosystem Icon with Core Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5">
              <ExhibitionEcosystem3D />
            </div>

            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {t(
                    'Interkoneksi Plenary Conference Hall & Area Pameran Terpadu',
                    'Plenary Conference Hall Connected Directly to 20 Exhibition Pavilions'
                  )}
                </h3>
                <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {t(
                    'Area pameran industri CLOUDX 2026 mempertemukan langsung 500 delegasi dengan 20 penyedia solusi data center hyperscale, cloud platform, keamanan siber, jaringan optik, dan pendinginan hijau dalam satu hall terintegrasi di JICC.',
                    'The CLOUDX 2026 exhibition floor connects 500 conference delegates directly with 20 providers of hyperscale data center infrastructure, cloud platforms, cybersecurity, optical networking, and green liquid cooling.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-sky-600 tabular-nums">
                    {settings?.target_exhibitors || 20}
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">
                    {t('Exhibitor Industri', 'Exhibitor Pavilions')}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                    {settings?.max_capacity || 500}+
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">
                    {t('Delegasi Aktif', 'Active Delegates')}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="font-mono text-2xl sm:text-3xl font-bold text-cyan-600 tabular-nums">
                    1
                  </div>
                  <p className="text-xs font-medium text-slate-600 mt-1">
                    {t('Integrated Hall', 'Integrated Hall')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Exhibitor Directory Filter & Grid */}
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  {t(
                    `Direktori Booth Exhibitor (${exhibitors.length} Paviliun)`,
                    `Exhibitor Booth Directory (${exhibitors.length} Pavilions)`
                  )}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {t(
                    'Nama exhibitor dan sponsor berikut bersifat representatif/simulasi dan dapat diperbarui melalui Admin Dashboard.',
                    'Exhibitor and sponsor listings below are representative simulations managed via the Admin Dashboard.'
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {EXHIBITOR_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setExhibitorCategory(cat)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      exhibitorCategory === cat
                        ? 'bg-sky-600 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-400 hover:text-slate-900'
                    }`}
                  >
                    {cat === 'All' ? t(`Semua Sektor (${exhibitors.length})`, `All Sectors (${exhibitors.length})`) : cat}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div key={n} className="h-44 bg-slate-50 border border-slate-200 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredExhibitors.map((ex) => (
                  <article
                    key={ex.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-sky-400 hover:-translate-y-0.5 transition-all duration-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums">
                          Booth {ex.booth_number}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 truncate">
                          {ex.category}
                        </span>
                      </div>
                      <h4 className="mt-3 font-display text-base font-bold text-slate-900 leading-snug">
                        {ex.company_name}
                      </h4>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                        {ex.description}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-medium text-cyan-700">
                      <Building2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                      Exhibition Hall · JICC
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Partner & Sponsor Showcase */}
          <div className="pt-8 border-t border-slate-200 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  {t('Sponsor & Ekosistem Mitra', 'Sponsors & Partner Ecosystem')}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {t(
                    'Didukung oleh mitra infrastruktur cloud, data center, dan media industri.',
                    'Supported by cloud infrastructure, data center, and industry media partners.'
                  )}
                </p>
              </div>
              <a
                href={`mailto:${settings?.contact_email || 'secretariat@cloudx2026.id'}?subject=CLOUDX%202026%20Sponsorship%20Prospectus`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 hover:border-sky-400 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
              >
                <Mail className="w-3.5 h-3.5" strokeWidth={1.75} />
                {t('Minta Proposal Sponsorship', 'Request Sponsorship Prospectus')}
              </a>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-3">
                  {t('Sponsor Utama (Main Sponsors)', 'Main Sponsors')}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {mainSponsors.map((sp) => (
                    <div
                      key={sp.id}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-center gap-4 hover:border-sky-400 transition-colors"
                    >
                      <SafeImage
                        src={sp.logo_url}
                        alt={sp.name}
                        fallbackTitle={sp.name}
                        variant="logo"
                        className="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-200 bg-white"
                      />
                      <div className="min-w-0">
                        <h4 className="font-display text-base font-bold text-slate-900 truncate">
                          {sp.name}
                        </h4>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {sp.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {supportingSponsors.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-3">
                    {t('Sponsor Pendukung (Supporting Sponsors)', 'Supporting Sponsors')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {supportingSponsors.map((sp) => (
                      <div
                        key={sp.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5 hover:border-sky-400 transition-colors"
                      >
                        <SafeImage
                          src={sp.logo_url}
                          alt={sp.name}
                          fallbackTitle={sp.name}
                          variant="logo"
                          className="w-11 h-11 rounded-lg object-cover shrink-0 border border-slate-200 bg-slate-50"
                        />
                        <div className="min-w-0">
                          <h4 className="font-display text-sm font-bold text-slate-900 truncate">
                            {sp.name}
                          </h4>
                          <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                            {sp.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {mediaPartners.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-3">
                    {t('Mitra Media Resmi (Media Partners)', 'Official Media Partners')}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {mediaPartners.map((sp) => (
                      <div
                        key={sp.id}
                        className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex items-center gap-3 hover:border-sky-400 transition-colors"
                      >
                        <SafeImage
                          src={sp.logo_url}
                          alt={sp.name}
                          fallbackTitle={sp.name}
                          variant="logo"
                          className="w-9 h-9 rounded-md object-cover shrink-0 border border-slate-200 bg-white"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold text-slate-900 truncate">
                            {sp.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">Media Partner</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SCREEN 6 — #daftar (INTEGRATED REGISTRATION & DIGITAL PASS)         */}
      {/* =================================================================== */}
      <RegistrationSection />

      {/* =================================================================== */}
      {/* MODALS — SPEAKER PROFILE, SESSION DETAIL, & BRIEFING ARTICLE        */}
      {/* =================================================================== */}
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
                  <h3 id="speaker-modal-title" className="font-display text-xl font-bold text-slate-900 mt-0.5">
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
                  scrollToSection('daftar');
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
                <h3 id="session-modal-title" className="mt-2 font-display text-xl sm:text-2xl font-bold text-slate-900">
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
                    {lang === 'id' ? activeSession.session_detail_id : activeSession.session_detail_en}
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
                  scrollToSection('daftar');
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
                <h3 id="news-modal-title" className="mt-2 font-display text-xl font-bold text-slate-900 leading-snug">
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