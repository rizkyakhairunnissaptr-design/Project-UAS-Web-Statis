import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, Mail } from 'lucide-react';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import { ExhibitionEcosystem3D } from '../components/Isometric3DIcons';
import { RegistrationSection } from '../components/RegistrationSection';
import { SafeImage } from '../components/SafeImage';
import { scrollToSection } from '../components/Navbar';

const EXHIBITOR_CATEGORIES = [
  'All',
  'Data Center Provider',
  'Cloud Service Provider',
  'Cybersecurity Company',
  'Network Infrastructure',
  'Technology Solutions',
];

interface ExhibitionRegisterPageProps {
  initialSection?: 'pameran' | 'daftar';
}

export function ExhibitionRegisterPage({ initialSection }: ExhibitionRegisterPageProps) {
  const { data, loading } = useEventData();
  const { t } = useLanguage();
  const location = useLocation();
  const [exhibitorCategory, setExhibitorCategory] = useState('All');

  useEffect(() => {
    const hashTarget =
      location.hash === '#daftar'
        ? 'daftar'
        : location.hash === '#pameran'
        ? 'pameran'
        : initialSection;

    if (hashTarget === 'daftar') {
      const timer = window.setTimeout(() => scrollToSection('daftar'), 80);
      return () => window.clearTimeout(timer);
    }
    if (hashTarget === 'pameran') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [initialSection, location.hash]);

  const settings = data?.settings;
  const sponsors = data?.sponsors || [];
  const exhibitors = data?.exhibitors || [];

  const filteredExhibitors = useMemo(() => {
    if (exhibitorCategory === 'All') return exhibitors;
    return exhibitors.filter((e) => e.category === exhibitorCategory);
  }, [exhibitors, exhibitorCategory]);

  const mainSponsors = sponsors.filter((s) => s.tier === 'Main Sponsor');
  const supportingSponsors = sponsors.filter((s) => s.tier === 'Supporting Sponsor');
  const mediaPartners = sponsors.filter((s) => s.tier === 'Media Partner');

  return (
    <div className="bg-white text-slate-900">
      {/* =================================================================== */}
      {/* #pameran (EXHIBITION BENTO GRID & PARTNER ECOSYSTEM)                */}
      {/* =================================================================== */}
      <section
        id="pameran"
        className="min-h-screen scroll-mt-[72px] pt-8 pb-14 lg:pt-10 lg:pb-16 bg-white"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
                {t('Etalase Infrastruktur & ', 'Digital Infrastructure Showcase & ')}
                <span className="text-sky-600">
                  {t('20 Exhibitor Industri', '20 Industry Exhibitors')}
                </span>
              </h1>
            </div>

            <a
              href="#daftar"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('daftar');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap self-start lg:self-auto"
            >
              {t('Langsung ke Formulir Registrasi', 'Go to Delegate Registration')}
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </a>
          </div>

          {/* Bento Architectural Grid Header pairing 1 Interactive 3D Ecosystem Icon with Core Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5">
              <ExhibitionEcosystem3D />
            </div>

            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {t(
                    'Interkoneksi Plenary Conference Hall & Area Pameran Terpadu',
                    'Plenary Conference Hall Connected Directly to 20 Exhibition Pavilions'
                  )}
                </h2>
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
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {t(
                    `Direktori Booth Exhibitor (${exhibitors.length} Paviliun)`,
                    `Exhibitor Booth Directory (${exhibitors.length} Pavilions)`
                  )}
                </h2>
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
                    {cat === 'All'
                      ? t(`Semua Sektor (${exhibitors.length})`, `All Sectors (${exhibitors.length})`)
                      : cat}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div
                    key={n}
                    className="h-44 bg-slate-50 border border-slate-200 rounded-xl animate-pulse"
                  />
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
                      <h3 className="mt-3 font-display text-base font-bold text-slate-900 leading-snug">
                        {ex.company_name}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">{ex.description}</p>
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
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {t('Sponsor & Ekosistem Mitra', 'Sponsors & Partner Ecosystem')}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {t(
                    'Didukung oleh mitra infrastruktur cloud, data center, dan media industri.',
                    'Supported by cloud infrastructure, data center, and industry media partners.'
                  )}
                </p>
              </div>
              <a
                href={`mailto:${
                  settings?.contact_email || 'secretariat@cloudx2026.id'
                }?subject=CLOUDX%202026%20Sponsorship%20Prospectus`}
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
                        <h3 className="font-display text-base font-bold text-slate-900 truncate">
                          {sp.name}
                        </h3>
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
                          <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                            {sp.name}
                          </h3>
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
      {/* #daftar (INTEGRATED REGISTRATION & DIGITAL PASS)                    */}
      {/* =================================================================== */}
      <RegistrationSection />

      {/* Bottom Navigation Strip back to Page 1 / Page 2 */}
      <div className="bg-slate-50 pb-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <Link
              to="/program"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              {t('Kembali ke Pembicara & Agenda', 'Back to Speakers & Agenda')}
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-sky-600 hover:text-sky-700 transition-colors"
            >
              {t('Kembali ke Halaman Utama', 'Back to Home Page')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
