import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';

export type SectionId = 'beranda' | 'tentang' | 'pembicara' | 'agenda' | 'pameran' | 'daftar';

export function scrollToSection(id: SectionId) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const navItems = [
    { to: '/', label: t('Beranda', 'Home') },
    { to: '/about', label: t('Tentang', 'About') },
    { to: '/speakers', label: t('Pembicara', 'Speakers') },
    { to: '/agenda', label: t('Agenda', 'Agenda') },
    { to: '/exhibition', label: t('Pameran', 'Exhibition') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="focus-visible:outline-2 focus-visible:outline-sky-600 focus-visible:outline-offset-4 rounded shrink-0"
          aria-label="CLOUDX 2026 Home"
        >
          <BrandLogo variant="dark" />
        </Link>

        {/* Zone 2: 5 page navigation links */}
        <nav
          className="hidden md:flex items-center gap-7"
          aria-label={t('Navigasi Utama', 'Main Navigation')}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'text-slate-900 border-cyan-500 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-sky-400/60'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + ONE global ID/EN switcher */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/register"
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 focus-visible:outline-offset-2"
          >
            {t('Daftar Sekarang', 'Register Now')}
          </Link>

          <div
            className="hidden md:inline-flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-1"
            role="group"
            aria-label={t('Pilih Bahasa', 'Select Language')}
          >
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                lang === 'id'
                  ? 'bg-white text-sky-700 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-white text-sky-700 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 pt-3 pb-5 space-y-1 shadow-sm">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sky-50 text-sky-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  lang === 'id' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  lang === 'en' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
                }`}
              >
                EN
              </button>
            </div>
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
            >
              {t('Daftar Sekarang', 'Register Now')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
