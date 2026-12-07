import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Check, Info, Mail } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { SafeImage } from '../components/SafeImage';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';

const EXHIBITION_IMG = '/src/assets/images/exhibition_convention_hall_1796016270731.jpg';

const EXHIBITOR_CATEGORIES = [
  'All',
  'Data Center Provider',
  'Cloud Service Provider',
  'Cybersecurity Company',
  'Network Infrastructure',
  'Technology Solutions',
];

export function ExhibitionPage() {
  const { data, loading } = useEventData();
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const exhibitors = data?.exhibitors || [];
  const sponsors = data?.sponsors || [];
  const settings = data?.settings;

  const filteredExhibitors = useMemo(() => {
    if (selectedCategory === 'All') return exhibitors;
    return exhibitors.filter((e) => e.category === selectedCategory);
  }, [exhibitors, selectedCategory]);

  const mainSponsors = sponsors.filter((s) => s.tier === 'Main Sponsor');
  const supportingSponsors = sponsors.filter((s) => s.tier === 'Supporting Sponsor');
  const mediaPartners = sponsors.filter((s) => s.tier === 'Media Partner');

  const sponsorshipPackages = [
    {
      name: 'Platinum Partner',
      audience: t('Untuk Operator Hyperscale & Cloud Global', 'For Hyperscale & Sovereign Cloud Leaders'),
      booth: '36 m² Island Pavilion (Prime Entrance)',
      passes: t('20 Tiket Delegasi VIP', '20 VIP Delegate Passes'),
      speaking: t('Slot Keynote / Panel Utama (20 Menit)', 'Main Stage Keynote / Panel Slot (20 Min)'),
      branding: t('Logo Utama di Panggung, Backdrop & Seluruh Materi', 'Headline Branding Across Stage, Media & Passes'),
    },
    {
      name: 'Gold Partner',
      audience: t('Untuk Penyedia Solusi Enterprise & Keamanan Siber', 'For Enterprise & Cybersecurity Solution Leaders'),
      booth: '18 m² Corner Booth (Hall A/B)',
      passes: t('12 Tiket Delegasi VIP', '12 VIP Delegate Passes'),
      speaking: t('Slot Sesi Teknis / Panelis', 'Technical Track / Panelist Seat'),
      branding: t('Logo Sponsor Pendukung di Panggung & Katalog', 'Supporting Partner Branding & Program Guide'),
    },
    {
      name: 'Industry Exhibitor',
      audience: t('Untuk Vendor Infrastruktur, Jaringan & Cooling', 'For Infrastructure, Network & Thermal Vendors'),
      booth: '9 m² Standard Modular Booth (3m × 3m)',
      passes: t('5 Tiket Delegasi & Exhibitor', '5 Delegate & Exhibitor Badges'),
      speaking: t('Demo Produk di Area Exhibition', 'Live Product Showcase in Exhibition Hall'),
      branding: t('Profil di Direktori Resmi & Peta Booth CLOUDX', 'Listing in Official Exhibitor Directory & Map'),
    },
  ];

  return (
    <div className="bg-[#F2F5F9]">
      <PageBanner
        kicker={t('Pameran Industri & Sponsor · CLOUDX 2026', 'Industry Exhibition & Sponsors · CLOUDX 2026')}
        title={t(
          'CLOUDX Industry Exhibition & Ekosistem Mitra',
          'CLOUDX Industry Exhibition & Partner Ecosystem'
        )}
        description={t(
          'Pameran teknologi infrastruktur digital berkapasitas 20 perusahaan exhibitor yang menampilkan solusi data center, layanan cloud, keamanan siber, jaringan, dan teknologi keberlanjutan di JICC Jakarta.',
          'A dedicated 20-company technology exhibition showcasing hyperscale data centers, cloud platforms, cybersecurity, optical networking, and sustainable cooling solutions at JICC Jakarta.'
        )}
      />

      {/* Exhibition Overview Split */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-sm font-semibold text-[#075E9E]">
              {t('Tentang Pameran Industri', 'About the Exhibition')}
            </p>
            <h2 className="font-display text-3xl font-bold text-[#092B55] tracking-tight">
              {t(
                'Etalase Teknologi Cloud & Data Center Terlengkap di Satu Hall',
                'A Focused Showcase of Mission-Critical Cloud & Data Center Technology'
              )}
            </h2>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              {t(
                'CLOUDX Industry Exhibition dirancang berdampingan langsung dengan Plenary Conference Hall agar 500 delegasi dapat berinteraksi langsung dengan 20 perusahaan teknologi terkemuka selama sesi rehat, makan siang, maupun kunjungan pameran sepanjang hari.',
                'Located directly adjacent to the Plenary Conference Hall, the CLOUDX Industry Exhibition connects 500 delegates directly with 20 technology providers for hands-on product briefings, architecture reviews, and B2B procurement discussions.'
              )}
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200">
              <div>
                <div className="font-mono text-2xl font-bold text-[#092B55] tabular-nums">
                  {settings?.target_exhibitors || 20}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {t('Target Exhibitor', 'Target Exhibitors')}
                </div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-[#075E9E] tabular-nums">5</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {t('Kategori Industri', 'Industry Sectors')}
                </div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-[#087FAF] tabular-nums">
                  08–17
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {t('Jam Buka (WIB)', 'Open Hours (WIB)')}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-200 bg-[#092B55]">
              <SafeImage
                src={EXHIBITION_IMG}
                alt="CLOUDX 2026 Industry Exhibition Hall"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Exhibitor Booth Grid */}
      <section className="py-16 bg-[#F2F5F9]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#075E9E]">
                {t('Direktori Booth Pameran', 'Exhibition Booth Directory')}
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold text-[#092B55]">
                {t(
                  `Daftar Exhibitor (${exhibitors.length} Paviliun)`,
                  `Exhibitor Directory (${exhibitors.length} Pavilions)`
                )}
              </h2>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#075E9E] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <span className="font-semibold text-[#092B55]">
                {t('Label Mitra Simulasi: ', 'Simulated Exhibitor Notice: ')}
              </span>
              {t(
                'Seluruh nama perusahaan exhibitor, sponsor, dan media partner berikut adalah perusahaan fiktif / contoh simulasi untuk menggambarkan struktur pameran CLOUDX 2026. Daftar ini dapat diubah secara dinamis oleh admin.',
                'All exhibitor, sponsor, and media partner names listed below are illustrative / simulated entities representing the CLOUDX 2026 floorplan and can be updated live through the Admin Dashboard.'
              )}
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {EXHIBITOR_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#092B55] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-[#25B5C9]'
                }`}
              >
                {cat === 'All' ? t('Semua Kategori (20)', 'All Sectors (20)') : cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="h-44 bg-white rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredExhibitors.map((ex) => (
                <article
                  key={ex.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-[#25B5C9] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <span className="font-mono text-xs font-bold text-[#075E9E] tabular-nums">
                        Booth {ex.booth_number}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 truncate">
                        {ex.category}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold text-[#092B55] leading-snug">
                      {ex.company_name}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                      {ex.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-medium text-[#087FAF]">
                    <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Exhibition Hall · JICC
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sponsors & Media Partners */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <p className="text-sm font-semibold text-[#075E9E]">
              {t('Sponsor & Media Partner', 'Sponsors & Media Partners')}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-[#092B55]">
              {t('Jajaran Mitra Resmi (Simulasi)', 'Official Event Partners (Simulated)')}
            </h2>
          </div>

          <div className="space-y-8">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-3">
                {t('Sponsor Utama', 'Main Sponsors')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
                      className="w-14 h-14 rounded-lg shrink-0 object-contain"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-base font-bold text-[#092B55]">{sp.name}</p>
                      <p className="text-xs text-slate-600 mt-1">{sp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-3">
                {t('Sponsor Pendukung', 'Supporting Sponsors')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {supportingSponsors.map((sp) => (
                  <div
                    key={sp.id}
                    className="bg-white border border-slate-200 rounded-lg p-5 flex items-center gap-3.5"
                  >
                    <SafeImage
                      src={sp.logo_url}
                      alt={sp.name}
                      fallbackTitle={sp.name}
                      variant="logo"
                      className="w-11 h-11 rounded-md shrink-0 object-contain"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#092B55]">{sp.name}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{sp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-3">Media Partners</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {mediaPartners.map((sp) => (
                  <div
                    key={sp.id}
                    className="bg-[#F2F5F9]/70 border border-slate-200 rounded-lg p-4 flex items-center gap-3"
                  >
                    <SafeImage
                      src={sp.logo_url}
                      alt={sp.name}
                      fallbackTitle={sp.name}
                      variant="logo"
                      className="w-9 h-9 rounded shrink-0 object-contain"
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

      {/* Sponsorship Opportunities */}
      <section className="py-16 bg-[#092B55] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#E5B936]">
                {t('Peluang Sponsorship & Exhibitor', 'Sponsorship & Exhibition Opportunities')}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                {t(
                  'Tampilkan Solusi Teknologi Anda di Hadapan 500 Pengambil Keputusan',
                  'Position Your Brand in Front of 500 Industry Decision-Makers'
                )}
              </h2>
            </div>
            <a
              href={`mailto:${settings?.contact_email || 'secretariat@cloudx2026.id'}?subject=CLOUDX%202026%20Sponsorship%20Prospectus`}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <Mail className="w-4 h-4" />
              {t('Minta Proposal Sponsorship', 'Request Sponsorship Prospectus')}
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {sponsorshipPackages.map((pkg, idx) => (
              <div
                key={pkg.name}
                className={`rounded-xl p-6 border flex flex-col justify-between ${
                  idx === 0
                    ? 'bg-[#075E9E]/50 border-[#E5B936]/70'
                    : 'bg-white/5 border-white/15'
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-[#25B5C9]">{pkg.audience}</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-white">{pkg.name}</h3>
                  <ul className="mt-5 space-y-3 text-sm text-slate-200">
                    {[pkg.booth, pkg.passes, pkg.speaking, pkg.branding].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#E5B936] mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10">
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5B936] hover:text-white transition-colors"
                  >
                    {t('Daftar atau Hubungi Panitia', 'Register or Contact Committee')}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
