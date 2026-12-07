import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  X,
} from 'lucide-react';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import { CountdownTimer } from '../components/CountdownTimer';
import { SafeImage } from '../components/SafeImage';
import { AgendaPerformerList } from '../components/AgendaPerformerList';
import type { NewsItem } from '../types/cloudx';

const HERO_IMG = '/src/assets/images/hero_datacenter_jakarta_1796016269881.jpg';
const EXHIBITION_IMG = '/src/assets/images/exhibition_convention_hall_1796016270731.jpg';

export function HomePage() {
  const { data, loading } = useEventData();
  const { lang, t } = useLanguage();
  const [activeNews, setActiveNews] = useState<NewsItem | null>(null);

  const settings = data?.settings;
  const speakers = data?.speakers || [];
  const agendas = data?.agendas || [];
  const sponsors = data?.sponsors || [];
  const news = data?.news || [];
  const capacity = data?.capacity;

  const featuredSpeakers = speakers.filter((s) => s.is_keynote).slice(0, 4);
  const displaySpeakers = featuredSpeakers.length >= 4 ? featuredSpeakers : speakers.slice(0, 4);

  const agendaHighlights = agendas
    .filter((a) =>
      ['Keynote', 'Conference Session', 'Panel Discussion'].includes(a.category)
    )
    .slice(0, 6);

  const coreTopics = [
    {
      num: '01',
      title: 'Data Center Investment & Development',
      descId:
        'Strategi pendanaan, kesiapan lahan, dan ekspansi kapasitas hyperscale di koridor Jabodetabek, Batam, dan kota tier-2.',
      descEn:
        'Capital structuring, site readiness, and hyperscale expansion across Greater Jakarta, Batam, and emerging corridors.',
    },
    {
      num: '02',
      title: 'Cloud Computing & Digital Transformation',
      descId:
        'Modernisasi sistem enterprise, arsitektur hybrid cloud, dan percepatan layanan publik berbasis komputasi awan.',
      descEn:
        'Enterprise modernization, hybrid cloud architectures, and resilient public-sector digital service delivery.',
    },
    {
      num: '03',
      title: 'Artificial Intelligence Infrastructure',
      descId:
        'Desain klaster GPU berdensitas tinggi, jaringan interkoneksi berlatensi rendah, dan kesiapan daya untuk beban kerja AI.',
      descEn:
        'High-density GPU clusters, ultra-low-latency optical fabrics, and power density engineering for AI workloads.',
    },
    {
      num: '04',
      title: 'Cybersecurity & Data Protection',
      descId:
        'Tata kelola keamanan multi-cloud, penerapan Zero Trust, serta kepatuhan penuh terhadap regulasi Perlindungan Data Pribadi.',
      descEn:
        'Multi-cloud security governance, Zero-Trust controls, and alignment with Indonesia’s Personal Data Protection law.',
    },
    {
      num: '05',
      title: 'Green Data Center & Sustainable Technology',
      descId:
        'Efisiensi energi (PUE), direct-to-chip liquid cooling, dan integrasi energi terbarukan untuk operasi berkelanjutan.',
      descEn:
        'PUE optimization, direct-to-chip liquid cooling, and renewable energy integration for sustainable operations.',
    },
    {
      num: '06',
      title: 'Digital Infrastructure Investment Opportunities',
      descId:
        'Peluang kemitraan investor global, regulator, dan operator lokal dalam memperkuat kedaulatan digital nasional.',
      descEn:
        'Cross-border co-investment opportunities uniting institutional capital, regulators, and domestic operators.',
    },
  ];

  const mainSponsors = sponsors.filter((s) => s.tier === 'Main Sponsor');
  const supportingSponsors = sponsors.filter((s) => s.tier === 'Supporting Sponsor');

  return (
    <div className="bg-[#F2F5F9]">
      {/* HERO SECTION */}
      <section className="relative bg-[#092B55] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMG}
            alt="CLOUDX 2026 Hyperscale Data Center Infrastructure"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#092B55] via-[#092B55]/88 to-[#075E9E]/65"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#092B55] via-transparent to-[#092B55]/40"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-tech-grid opacity-55" aria-hidden="true" />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            {/* Left Dominant Content */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-white leading-[1.08] [text-wrap:balance]">
                {settings?.tagline || "Powering Indonesia's Digital Future"}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                {settings
                  ? lang === 'id'
                    ? settings.description_id
                    : settings.description_en
                  : t(
                      'Seminar nasional dan pameran industri Cloud Computing & Data Center yang mempertemukan pemerintah, investor, operator fasilitas, dan profesional teknologi Indonesia.',
                      'National conference and industry exhibition uniting government leaders, investors, facility operators, and cloud engineers shaping Indonesia’s digital infrastructure.'
                    )}
              </p>

              {/* Event Metadata Line */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/15">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#E5B936] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-300">{t('Tanggal', 'Date')}</p>
                    <p className="text-sm font-semibold text-white">
                      {lang === 'id'
                        ? settings?.event_date_display_id || '19 Desember 2026'
                        : settings?.event_date_display_en || 'December 19, 2026'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#25B5C9] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-300">{t('Waktu', 'Time')}</p>
                    <p className="text-sm font-semibold text-white tabular-nums">
                      {settings?.event_time || '08.00–17.00 WIB'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#25B5C9] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-300">{t('Lokasi', 'Venue')}</p>
                    <p className="text-sm font-semibold text-white">
                      JICC, Jakarta, Indonesia
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md shadow-[0_0_12px_rgba(229,185,54,0.3)] hover:shadow-[0_0_16px_rgba(229,185,54,0.48)] transition-all duration-200 whitespace-nowrap"
                >
                  {t('Daftar Sekarang', 'Register Now')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white border border-white/25 hover:border-[#25B5C9] hover:bg-white/5 rounded-md transition-colors whitespace-nowrap"
                >
                  {t('Jelajahi Acara', 'Explore Event')}
                </Link>
              </div>
            </div>

            {/* Right Countdown + Official Theme Card */}
            <div className="lg:col-span-5 space-y-4">
              <CountdownTimer targetDateStr={settings?.event_date || '2026-12-19'} />

              <div className="bg-[#075E9E]/35 backdrop-blur-md border border-white/15 rounded-lg p-5">
                <p className="text-xs font-medium text-[#E5B936]">
                  {t('Tema CLOUDX 2026', 'CLOUDX 2026 Theme')}
                </p>
                <p className="mt-2 text-sm sm:text-[15px] font-medium text-white leading-relaxed">
                  “{settings?.theme ||
                    'Accelerating Digital Infrastructure, Cloud Innovation, and Sustainable Data Center Development in Indonesia'}”
                </p>
                {capacity && (
                  <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-slate-200">
                    <span>{t('Kuota Delegasi Tersedia', 'Available Delegate Seats')}</span>
                    <span className="font-display font-semibold text-[#E5B936] tabular-nums">
                      {capacity.remainingCapacity} / {capacity.maxCapacity}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH SCALE & KEY METRICS BAR */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 divide-y-0 lg:divide-x divide-slate-200">
            <div className="lg:pr-6">
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#092B55] [text-shadow:0_0_8px_rgba(37,181,201,0.28)] tabular-nums">
                {settings?.max_capacity || 500}
              </div>
              <p className="mt-1 text-sm font-medium text-slate-600">
                {t('Target Delegasi Nasional', 'National Delegate Capacity')}
              </p>
            </div>
            <div className="lg:px-6">
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#075E9E] [text-shadow:0_0_8px_rgba(37,181,201,0.3)] tabular-nums">
                {settings?.target_exhibitors || 20}
              </div>
              <p className="mt-1 text-sm font-medium text-slate-600">
                {t('Perusahaan Exhibitor Industri', 'Industry Exhibitor Pavilions')}
              </p>
            </div>
            <div className="lg:px-6">
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#087FAF] [text-shadow:0_0_8px_rgba(37,181,201,0.32)] tabular-nums">
                {agendas.length || 14}
              </div>
              <p className="mt-1 text-sm font-medium text-slate-600">
                {t('Sesi Konferensi & Panel', 'Keynotes, Panels & Sessions')}
              </p>
            </div>
            <div className="lg:pl-6">
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#092B55]">
                JICC
              </div>
              <p className="mt-1 text-sm font-medium text-slate-600">
                {t('Format Offline · Jakarta Pusat', 'In-Person Format · Central Jakarta')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONFERENCE OVERVIEW & 6 STRATEGIC TOPICS */}
      <section className="py-16 lg:py-24 bg-[#F2F5F9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#075E9E]">
              {t('Ikhtisar Konferensi', 'Conference Overview')}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#092B55] tracking-tight [text-wrap:balance]">
              {t(
                'Enam Pilar Strategis Infrastruktur Cloud & Data Center Indonesia',
                'Six Strategic Pillars Shaping Indonesia’s Cloud & Data Center Ecosystem'
              )}
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              {t(
                'Dirancang sebagai forum pertemuan pembuat kebijakan, investor infrastruktur, operator data center, penyedia cloud, akademisi, dan praktisi teknologi untuk menjawab tantangan kapasitas, keamanan, dan keberlanjutan.',
                'Structured as a national convergence point for policymakers, infrastructure investors, data center operators, cloud architects, and academics addressing scale, security, and sustainability.'
              )}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coreTopics.map((topic) => (
              <div
                key={topic.num}
                className="bg-white border border-slate-200 rounded-xl p-6 hover:border-[#25B5C9] transition-colors"
              >
                <div className="font-display text-xs font-bold text-[#087FAF] tabular-nums">
                  {topic.num}.
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#092B55] leading-snug">
                  {topic.title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {lang === 'id' ? topic.descId : topic.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED SPEAKERS HIGHLIGHT */}
      <section className="py-16 lg:py-24 bg-white border-y border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#075E9E]">
                {t('Pembicara Utama', 'Featured Speakers')}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#092B55] tracking-tight">
                {t(
                  'Perspektif Regulator, Eksekutif & Arsitek Teknologi',
                  'Insights from Regulators, Executives & Cloud Architects'
                )}
              </h2>
            </div>
            <Link
              to="/speakers"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#075E9E] hover:text-[#092B55] whitespace-nowrap shrink-0"
            >
              {t('Lihat Semua Pembicara', 'View All Speakers')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-96 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displaySpeakers.map((speaker) => (
                <article
                  key={speaker.id}
                  className="bg-[#F2F5F9] border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-square bg-[#092B55] overflow-hidden">
                    <SafeImage
                      src={speaker.photo_url}
                      alt={speaker.full_name}
                      fallbackTitle={speaker.full_name}
                      fallbackSubtitle={speaker.category}
                      variant="portrait"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-medium text-[#087FAF]">
                      {speaker.category}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#092B55]">
                      {speaker.full_name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 leading-snug">
                      {speaker.title}
                    </p>
                    <p className="text-xs font-medium text-slate-700 mt-0.5">
                      {speaker.organization}
                    </p>
                    <div className="mt-auto pt-4 border-t border-slate-200/80 text-xs text-slate-600">
                      <span className="font-semibold text-[#092B55]">
                        {t('Topik:', 'Topic:')}{' '}
                      </span>
                      {speaker.topic}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* EXHIBITION HIGHLIGHT (DARK SECTION) */}
      <section className="py-16 lg:py-24 bg-[#092B55] text-white relative overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#092B55] via-[#075E9E]/35 to-[#087FAF]/25 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#25B5C9]">
                CLOUDX Industry Exhibition
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white tracking-tight [text-wrap:balance]">
                {t(
                  '20 Paviliun Teknologi Infrastruktur Digital & Cloud Terpadu',
                  '20 Integrated Pavilions Showcasing Digital & Cloud Infrastructure'
                )}
              </h2>
              <p className="mt-4 text-base text-slate-200 leading-relaxed">
                {t(
                  'Area pameran industri CLOUDX 2026 menghadirkan demonstrasi langsung solusi data center hyperscale, penyedia layanan cloud, sistem pendinginan hijau, keamanan siber, hingga interkoneksi serat optik nasional.',
                  'The CLOUDX 2026 exhibition floor features live engineering demonstrations across hyperscale data centers, cloud platforms, liquid cooling systems, cybersecurity, and optical fiber interconnection.'
                )}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 pt-6 border-t border-white/15">
                <div>
                  <p className="font-display text-2xl font-bold text-[#E5B936] tabular-nums">
                    5 {t('Sektor', 'Sectors')}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    Data Center · Cloud · Cybersecurity · Network · Tech Solutions
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#25B5C9] tabular-nums">
                    A01–E04
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    {t('20 Booth Pameran Interaktif di JICC', '20 Interactive Pavilions at JICC')}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/exhibition"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md shadow-[0_0_12px_rgba(229,185,54,0.3)] hover:shadow-[0_0_16px_rgba(229,185,54,0.48)] transition-all duration-200 whitespace-nowrap"
                >
                  {t('Lihat Direktori Exhibitor', 'Explore Exhibitor Directory')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-white/15">
                <SafeImage
                  src={EXHIBITION_IMG}
                  alt="CLOUDX 2026 Exhibition Hall at JICC Jakarta"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AGENDA SUMMARY */}
      <section className="py-16 lg:py-24 bg-[#F2F5F9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#075E9E]">
                {t('Ringkasan Program', 'Program Overview')}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#092B55] tracking-tight">
                {t('Agenda Utama · 19 Desember 2026', 'Key Sessions · December 19, 2026')}
              </h2>
            </div>
            <Link
              to="/agenda"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#075E9E] hover:text-[#092B55] whitespace-nowrap shrink-0"
            >
              {t('Lihat Rundown Lengkap (08.00–17.00)', 'View Full Schedule (08:00–17:00)')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-10 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
            {agendaHighlights.map((item) => (
              <div
                key={item.id}
                className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start hover:bg-[#F2F5F9]/60 transition-colors"
              >
                <div className="md:col-span-2 font-display text-sm font-semibold text-[#075E9E] tabular-nums">
                  {item.time_slot}
                  <span className="block text-[11px] font-sans font-normal text-slate-500 mt-0.5">
                    WIB
                  </span>
                  {item.location_room && (
                    <span className="block text-[11px] font-sans font-normal text-slate-500 mt-1">
                      {item.location_room}
                    </span>
                  )}
                </div>
                <div className="md:col-span-6">
                  <p className="text-xs font-medium text-[#087FAF]">{item.category}</p>
                  <h3 className="mt-1 font-display text-base sm:text-lg font-bold text-[#092B55]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {lang === 'id' ? item.description_id : item.description_en}
                  </p>
                </div>
                <div className="md:col-span-4">
                  <AgendaPerformerList
                    performers={item.performers}
                    fallbackLabel={item.speaker_name || 'CLOUDX Panel'}
                    mode="compact"
                    maxCompact={2}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPONSORS & PARTNERS */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-[#075E9E]">
              {t('Sponsor & Mitra Industri', 'Sponsors & Industry Partners')}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#092B55]">
              {t('Didukung Ekosistem Infrastruktur Digital', 'Supported by the Digital Infrastructure Ecosystem')}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              {t(
                'Seluruh nama perusahaan di bawah ini adalah mitra simulasi / contoh representatif untuk CLOUDX 2026.',
                'All partner names listed below are illustrative / simulated entities representing CLOUDX 2026 sponsorship tiers.'
              )}
            </p>
          </div>

          <div className="mt-10 space-y-8">
            <div>
              <p className="text-xs font-semibold text-slate-500 text-center mb-4">
                {t('Sponsor Utama (Main Sponsors)', 'Main Sponsors')}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {mainSponsors.map((sp) => (
                  <div
                    key={sp.id}
                    className="bg-[#F2F5F9] border border-slate-200 rounded-xl p-6 flex items-center gap-4"
                  >
                    <SafeImage
                      src={sp.logo_url}
                      alt={sp.name}
                      fallbackTitle={sp.name}
                      variant="logo"
                      className="w-12 h-12 rounded-lg shrink-0 object-contain"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#092B55] truncate">
                        {sp.name}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                        {sp.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 text-center mb-4">
                {t('Sponsor Pendukung (Supporting Sponsors)', 'Supporting Sponsors')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {supportingSponsors.map((sp) => (
                  <div
                    key={sp.id}
                    className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-3.5"
                  >
                    <SafeImage
                      src={sp.logo_url}
                      alt={sp.name}
                      fallbackTitle={sp.name}
                      variant="logo"
                      className="w-10 h-10 rounded-md shrink-0 object-contain"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-[#092B55] truncate">
                        {sp.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{sp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISUAL GALLERY & NEWS UPDATES */}
      <section className="py-16 lg:py-24 bg-[#F2F5F9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Gallery */}
          <div>
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#075E9E]">
                {t('Galeri Visual & Atmosfer Acara', 'Visual Showcase & Event Atmosphere')}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#092B55] tracking-tight">
                {t('Standar Penyelenggaraan Kelas Internasional', 'International-Standard Convention Experience')}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-slate-200 min-h-[280px] bg-[#092B55]">
                <SafeImage
                  src={EXHIBITION_IMG}
                  alt="Plenary Stage and Exhibition Hall"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#092B55]/95 via-[#092B55]/50 to-transparent p-6 text-white">
                  <p className="text-xs text-[#25B5C9] font-medium">
                    Jakarta International Convention Center
                  </p>
                  <p className="font-display text-lg font-bold mt-1">
                    {t('Plenary Hall & Area Pameran Terintegrasi', 'Integrated Plenary Stage & Exhibition Floor')}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-rows-2 gap-6">
                <div className="relative rounded-xl overflow-hidden border border-slate-200 min-h-[160px] bg-[#092B55]">
                  <SafeImage
                    src={HERO_IMG}
                    alt="Hyperscale Data Center Architecture"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#092B55]/95 to-transparent p-5 text-white">
                    <p className="font-display text-base font-bold">
                      {t('Showcase Infrastruktur Hyperscale & AI', 'Hyperscale & AI Infrastructure Showcase')}
                    </p>
                  </div>
                </div>

                <div className="bg-[#092B55] text-white rounded-xl p-6 flex flex-col justify-between border border-[#075E9E]/50">
                  <div>
                    <p className="text-xs font-semibold text-[#E5B936]">
                      {t('Jejaring Eksekutif & Akademisi', 'Executive & Academic Networking')}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-bold leading-snug">
                      {t(
                        'Amankan Kursi Anda di CLOUDX 2026',
                        'Reserve Your Delegate Pass for CLOUDX 2026'
                      )}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300">
                      {t(
                        'Kapasitas terbatas hanya 500 peserta untuk menjaga kualitas diskusi dan interaksi bisnis.',
                        'Strictly capped at 500 delegates to preserve executive dialogue and high-value networking.'
                      )}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#E5B936] hover:text-white transition-colors"
                    >
                      {t('Menuju Formulir Registrasi', 'Proceed to Registration Form')}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* News & Updates */}
          <div>
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#075E9E]">
                {t('Berita & Pembaruan', 'News & Updates')}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#092B55] tracking-tight">
                {t('Informasi Terbaru Menjelang CLOUDX 2026', 'Latest Briefings Ahead of CLOUDX 2026')}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {news.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#25B5C9] transition-colors"
                >
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-medium text-[#087FAF]">
                        {lang === 'id' ? item.category_id : item.category_en}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{lang === 'id' ? item.date_id : item.date_en}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#092B55] leading-snug">
                      {lang === 'id' ? item.title_id : item.title_en}
                    </h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {lang === 'id' ? item.summary_id : item.summary_en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNews(item)}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#075E9E] hover:text-[#092B55] self-start"
                  >
                    {t('Baca Selengkapnya', 'Read Briefing')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* News Detail Modal */}
      {activeNews && (
        <div
          className="fixed inset-0 z-50 bg-[#092B55]/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-4">
              <div className="text-xs text-slate-500">
                <span className="font-semibold text-[#087FAF]">
                  {lang === 'id' ? activeNews.category_id : activeNews.category_en}
                </span>{' '}
                · {lang === 'id' ? activeNews.date_id : activeNews.date_en}
              </div>
              <button
                type="button"
                onClick={() => setActiveNews(null)}
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#092B55]"
                aria-label="Close briefing"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold text-[#092B55] leading-snug">
              {lang === 'id' ? activeNews.title_id : activeNews.title_en}
            </h3>
            <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
              {lang === 'id' ? activeNews.content_id : activeNews.content_en}
            </p>
            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">CLOUDX Event Committee</span>
              <button
                type="button"
                onClick={() => setActiveNews(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#092B55] text-white rounded-md hover:bg-[#075E9E] transition-colors"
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
