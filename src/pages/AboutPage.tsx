import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Calendar, Clock, MapPin, Users } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { VenueMap } from '../components/VenueMap';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';

export function AboutPage() {
  const { data } = useEventData();
  const { lang, t } = useLanguage();
  const settings = data?.settings;

  const objectives = [
    {
      num: '01',
      title: t('Harmonisasi Kebijakan & Investasi', 'Policy & Investment Alignment'),
      body: t(
        'Menjembatani dialog strategis antara regulator, pemerintah, dan investor infrastruktur untuk mempercepat pengembangan pusat data nasional berstandar internasional.',
        'Bridge strategic dialogue between policymakers and capital partners to accelerate international-grade data center development across Indonesia.'
      ),
    },
    {
      num: '02',
      title: t('Akselerasi Adopsi Cloud & AI', 'Cloud & AI Adoption Acceleration'),
      body: t(
        'Mendorong transformasi arsitektur komputasi awan dan kesiapan klaster AI bagi sektor perbankan, manufaktur, kesehatan, pendidikan, dan layanan publik.',
        'Advance hybrid cloud architectures and AI compute readiness across financial services, industry, healthcare, higher education, and public agencies.'
      ),
    },
    {
      num: '03',
      title: t('Standar Keberlanjutan & Efisiensi Energi', 'Sustainability & Energy Efficiency'),
      body: t(
        'Memperkenalkan praktik terbaik green data center, optimasi rasio PUE, dan integrasi pasokan energi bersih guna mendukung target dekarbonisasi nasional.',
        'Promote green data center engineering, PUE optimization, and renewable energy sourcing in alignment with Indonesia’s decarbonization commitments.'
      ),
    },
    {
      num: '04',
      title: t('Penguatan Ekosistem & Talenta Digital', 'Ecosystem & Talent Development'),
      body: t(
        'Menghubungkan praktisi industri, akademisi, dan mahasiswa untuk memperkuat ketersediaan talenta teknik infrastruktur digital di Indonesia.',
        'Connect industry leaders, universities, and emerging engineers to strengthen Indonesia’s cloud and critical infrastructure talent pipeline.'
      ),
    },
  ];

  const targetAudience = [
    {
      title: t('Pelaku Industri Teknologi', 'Technology Industry Leaders'),
      desc: t(
        'CTO, VP Engineering, vendor perangkat keras server, sistem pendinginan, serta penyedia solusi integrasi enterprise.',
        'CTOs, engineering leaders, server hardware OEMs, thermal systems providers, and enterprise systems integrators.'
      ),
    },
    {
      title: t('Perusahaan Penyedia Layanan Cloud', 'Cloud Service Providers'),
      desc: t(
        'Operator public cloud, sovereign cloud, platform Kubernetes terkelola, serta penyedia layanan keamanan cloud.',
        'Public cloud operators, sovereign cloud platforms, managed Kubernetes providers, and cloud security vendors.'
      ),
    },
    {
      title: t('Investor & Pelaku Bisnis', 'Investors & Business Executives'),
      desc: t(
        'Lembaga investasi infrastruktur, pengembang kawasan industri, serta direksi perusahaan yang memperluas kapasitas digital.',
        'Infrastructure funds, industrial park developers, and corporate executives expanding digital infrastructure portfolios.'
      ),
    },
    {
      title: t('Mahasiswa & Akademisi', 'Students & Academics'),
      desc: t(
        'Dosen, peneliti sistem terdistribusi dan energi bersih, serta mahasiswa teknik informatika, elektro, dan sistem informasi.',
        'Faculty, distributed-systems and clean-energy researchers, and computer science and electrical engineering students.'
      ),
    },
    {
      title: t('Pemerintah & Regulator', 'Government & Regulators'),
      desc: t(
        'Pembuat kebijakan infrastruktur telekomunikasi, keamanan siber, perlindungan data pribadi, dan transisi energi.',
        'Policymakers overseeing telecommunications infrastructure, cybersecurity, personal data protection, and clean energy.'
      ),
    },
    {
      title: t('Profesional IT & Digital Infrastructure', 'IT & Infrastructure Professionals'),
      desc: t(
        'Data center facility manager, network architect, DevOps engineer, serta spesialis kepatuhan dan keamanan informasi.',
        'Data center facility managers, network architects, DevOps engineers, and information security compliance leads.'
      ),
    },
  ];

  const subthemes = [
    'Data Center Investment & Development',
    'Cloud Computing & Digital Transformation',
    'Artificial Intelligence Infrastructure',
    'Cybersecurity & Data Protection',
    'Green Data Center & Sustainable Technology',
    'Digital Infrastructure Investment Opportunities',
  ];

  return (
    <div className="bg-[#F2F5F9]">
      <PageBanner
        kicker={t('Tentang Acara · CLOUDX 2026', 'About the Event · CLOUDX 2026')}
        title={t(
          'Membangun Fondasi Infrastruktur Digital Indonesia',
          'Building the Foundation of Indonesia’s Digital Infrastructure'
        )}
        description={
          settings
            ? lang === 'id'
              ? settings.description_id
              : settings.description_en
            : ''
        }
      />

      {/* Event Background & Strategic Importance */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-sm font-semibold text-[#075E9E]">
                {t('Latar Belakang Acara', 'Event Background')}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#092B55]">
                {t(
                  'Mengapa CLOUDX 2026 Penting bagi Industri Nasional',
                  'Why CLOUDX 2026 Matters to Indonesia’s Industry'
                )}
              </h2>
            </div>

            <div className="space-y-4 text-slate-700 leading-relaxed text-[15px]">
              <p>
                {t(
                  'Pertumbuhan ekonomi digital Indonesia mendorong lonjakan permintaan terhadap kapasitas data center berstandar tinggi, konektivitas lintas wilayah, serta layanan komputasi awan yang aman dan patuh regulasi. Dengan berkembangnya adopsi kecerdasan buatan (AI), layanan finansial digital, dan transformasi pemerintahan elektronik, infrastruktur digital tidak lagi sekadar pendukung—melainkan tulang punggung daya saing nasional.',
                  'Indonesia’s expanding digital economy is driving unprecedented demand for high-reliability data center capacity, low-latency regional interconnection, and sovereign-ready cloud platforms. As enterprise AI workloads, digital banking, and e-government scale rapidly, digital infrastructure has become the backbone of national economic competitiveness.'
                )}
              </p>
              <p>
                {t(
                  'CLOUDX 2026 hadir sebagai konferensi nasional dan pameran industri yang mempertemukan seluruh pemangku kepentingan dalam satu forum terpadu. Selama satu hari penuh di Jakarta International Convention Center (JICC), 500 delegasi dan 20 perusahaan exhibitor akan membedah peluang investasi, standar keamanan siber, kesiapan infrastruktur AI, serta transisi menuju pusat data ramah lingkungan.',
                  'CLOUDX 2026 convenes the entire value chain in a single national forum. Over one intensive day at the Jakarta International Convention Center (JICC), 500 delegates and 20 industry exhibitors will examine capital deployment, cybersecurity governance, AI-ready facility engineering, and the transition to low-carbon green data centers.'
                )}
              </p>
            </div>
          </div>

          {/* Fast Facts Panel */}
          <div className="lg:col-span-5">
            <div className="bg-[#092B55] text-white rounded-xl p-6 sm:p-8 space-y-5">
              <p className="text-xs font-semibold text-[#E5B936]">
                {t('Informasi Penyelenggaraan', 'Official Event Profile')}
              </p>
              <dl className="divide-y divide-white/10 text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-300">{t('Nama Acara', 'Event Name')}</dt>
                  <dd className="font-semibold text-white text-right">
                    {settings?.event_name || 'CLOUDX 2026'}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-300">{t('Kategori', 'Category')}</dt>
                  <dd className="font-medium text-white text-right">
                    {settings?.category || 'National Conference & Industry Exhibition'}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-300">{t('Tanggal & Waktu', 'Date & Time')}</dt>
                  <dd className="font-medium text-white text-right tabular-nums">
                    {lang === 'id'
                      ? settings?.event_date_display_id || '19 Desember 2026'
                      : settings?.event_date_display_en || 'December 19, 2026'}{' '}
                    · {settings?.event_time || '08.00–17.00 WIB'}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-300">{t('Format', 'Format')}</dt>
                  <dd className="font-medium text-[#25B5C9] text-right">
                    {settings?.event_format || 'Offline'} ({t('Tatap Muka', 'In-Person')})
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-300">{t('Target Peserta', 'Target Delegates')}</dt>
                  <dd className="font-mono font-semibold text-white text-right tabular-nums">
                    {settings?.max_capacity || 500} {t('Orang', 'Participants')}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-300">{t('Target Exhibitor', 'Target Exhibitors')}</dt>
                  <dd className="font-mono font-semibold text-white text-right tabular-nums">
                    {settings?.target_exhibitors || 20} {t('Perusahaan', 'Companies')}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-300">{t('Penyelenggara', 'Organizer')}</dt>
                  <dd className="font-semibold text-[#E5B936] text-right">
                    {settings?.organizer || 'CLOUDX Event Committee'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Theme & Subthemes */}
      <section className="py-16 bg-[#F2F5F9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="bg-gradient-to-r from-[#092B55] via-[#075E9E] to-[#087FAF] text-white rounded-xl p-8 sm:p-10">
            <p className="text-xs font-semibold text-[#E5B936]">
              {t('Tema Utama CLOUDX 2026', 'Official Conference Theme')}
            </p>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold leading-snug max-w-4xl">
              “{settings?.theme ||
                'Accelerating Digital Infrastructure, Cloud Innovation, and Sustainable Data Center Development in Indonesia'}”
            </h2>
            <div className="mt-6 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-slate-100">
              {subthemes.map((sub, idx) => (
                <div key={sub} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#25B5C9] mt-0.5 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Objectives */}
          <div>
            <p className="text-sm font-semibold text-[#075E9E]">
              {t('Tujuan Penyelenggaraan', 'Strategic Objectives')}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#092B55]">
              {t('Empat Fokus Hasil Konferensi', 'Four Core Conference Outcomes')}
            </h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {objectives.map((obj) => (
                <div
                  key={obj.num}
                  className="bg-white border border-slate-200 rounded-xl p-6"
                >
                  <span className="font-mono text-xs font-semibold text-[#087FAF]">
                    {obj.num}.
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#092B55]">
                    {obj.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{obj.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Target Audience */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#075E9E]">
              {t('Target Peserta', 'Who Should Attend')}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#092B55]">
              {t(
                'Dirancang untuk 6 Segmen Ekosistem Digital',
                'Curated for 6 Core Digital Ecosystem Segments'
              )}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {targetAudience.map((seg) => (
              <div
                key={seg.title}
                className="bg-[#F2F5F9] border border-slate-200 rounded-xl p-6"
              >
                <Users className="w-5 h-5 text-[#075E9E]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-bold text-[#092B55]">
                  {seg.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{seg.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Venue Info & Map */}
      <section className="py-16 bg-[#F2F5F9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#075E9E]">
                {t('Informasi Venue & Penyelenggara', 'Venue & Organizer Information')}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#092B55]">
                {settings?.venue_name || 'Jakarta International Convention Center (JICC)'}
              </h2>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md transition-colors whitespace-nowrap self-start md:self-auto"
            >
              {t('Daftar Sebagai Peserta', 'Register as Delegate')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-start gap-3">
              <Building2 className="w-5 h-5 text-[#075E9E] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">{t('Penyelenggara', 'Organizer')}</p>
                <p className="text-sm font-semibold text-[#092B55]">
                  {settings?.organizer || 'CLOUDX Event Committee'}
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#075E9E] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">{t('Tanggal', 'Date')}</p>
                <p className="text-sm font-semibold text-[#092B55]">
                  {lang === 'id'
                    ? settings?.event_date_display_id || '19 Desember 2026'
                    : settings?.event_date_display_en || 'December 19, 2026'}
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#075E9E] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">{t('Jam Operasional', 'Event Hours')}</p>
                <p className="text-sm font-semibold text-[#092B55] tabular-nums">
                  {settings?.event_time || '08.00–17.00 WIB'}
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#075E9E] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500">{t('Kota', 'Location')}</p>
                <p className="text-sm font-semibold text-[#092B55]">
                  Senayan, Jakarta Pusat
                </p>
              </div>
            </div>
          </div>

          <VenueMap />
        </div>
      </section>
    </div>
  );
}
