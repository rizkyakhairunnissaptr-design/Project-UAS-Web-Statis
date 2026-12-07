import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Shield } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { scrollToSection, type SectionId } from './Navbar';
import { useLanguage } from '../context/LanguageContext';
import { useEventData } from '../context/EventDataContext';

export function Footer() {
  const { lang, t } = useLanguage();
  const { data } = useEventData();
  const settings = data?.settings;

  const navLinks: { id: SectionId; label: string; isAccent?: boolean }[] = [
    { id: 'beranda', label: t('Beranda', 'Home') },
    { id: 'tentang', label: t('Tentang CLOUDX 2026', 'About CLOUDX 2026') },
    { id: 'pembicara', label: t('Pembicara & Panelis', 'Speakers & Panelists') },
    { id: 'agenda', label: t('Agenda Konferensi', 'Conference Agenda') },
    { id: 'pameran', label: t('Pameran & Sponsor', 'Exhibition & Sponsors') },
    { id: 'daftar', label: t('Registrasi Peserta', 'Delegate Registration'), isAccent: true },
  ];

  return (
    <footer className="bg-white text-slate-600 border-t border-slate-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-200">
          {/* Column 1: Identity */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="dark" />
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              {settings
                ? lang === 'id'
                  ? settings.description_id
                  : settings.description_en
                : t(
                    'Konferensi Nasional dan Pameran Industri Cloud Computing & Data Center Indonesia.',
                    'National Conference & Industry Exhibition for Indonesia’s Cloud & Data Center Ecosystem.'
                  )}
            </p>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              {lang === 'id'
                ? settings?.event_date_display_id || '19 Desember 2026'
                : settings?.event_date_display_en || 'December 19, 2026'}{' '}
              · {settings?.event_time || '08.00–17.00 WIB'}
            </p>
          </div>

          {/* Column 2: Smooth-Scroll Navigation */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {t('Navigasi Acara', 'Event Navigation')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {navLinks.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className={`transition-colors ${
                      item.isAccent
                        ? 'font-semibold text-sky-600 hover:text-sky-700'
                        : 'text-slate-600 hover:text-sky-600'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Secretariat & Venue */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {t('Sekretariat & Lokasi', 'Secretariat & Venue')}
            </h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  <span className="font-medium text-slate-900">
                    {settings?.venue_name || 'Jakarta International Convention Center (JICC)'}
                  </span>
                  <br />
                  <span className="text-xs text-slate-500">
                    {settings?.venue_address || 'Jl. Gatot Subroto, Senayan, Jakarta Pusat'}
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-600 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <a
                  href={`mailto:${settings?.contact_email || 'secretariat@cloudx2026.id'}`}
                  className="hover:text-sky-600 transition-colors"
                >
                  {settings?.contact_email || 'secretariat@cloudx2026.id'}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-600 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-mono tabular-nums text-slate-700">
                  {settings?.contact_phone || '+62 21 5088 2026'}
                </span>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Channels & Discreet Admin Access */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {t('Kanal Resmi', 'Official Channels')}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="#linkedin"
                  onClick={(e) => e.preventDefault()}
                  className="hover:text-sky-600 transition-colors"
                >
                  LinkedIn · @cloudx2026id
                </a>
              </li>
              <li>
                <a
                  href="#instagram"
                  onClick={(e) => e.preventDefault()}
                  className="hover:text-sky-600 transition-colors"
                >
                  Instagram · @cloudx2026.id
                </a>
              </li>
              <li>
                <a
                  href="#youtube"
                  onClick={(e) => e.preventDefault()}
                  className="hover:text-sky-600 transition-colors"
                >
                  YouTube · CLOUDX Indonesia
                </a>
              </li>
            </ul>

            <div className="pt-4">
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 hover:border-sky-400 px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                <Shield className="w-3.5 h-3.5 text-sky-600" strokeWidth={1.75} aria-hidden="true" />
                {t('Admin Dashboard', 'Admin Dashboard')}
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © 2026 {settings?.organizer || 'CLOUDX Event Committee'}.{' '}
            {t('Seluruh hak cipta dilindungi.', 'All rights reserved.')}
          </p>
          <p>
            {t(
              'Penyelenggaraan Nasional · 19 Desember 2026 · Jakarta, Indonesia',
              'National Convention · December 19, 2026 · Jakarta, Indonesia'
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
