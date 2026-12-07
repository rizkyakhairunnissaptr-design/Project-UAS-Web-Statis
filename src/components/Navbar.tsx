import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';

export type SectionId = 'beranda' | 'tentang' | 'pembicara' | 'agenda' | 'pameran' | 'daftar';

const TRACKED_SECTIONS: SectionId[] = [
  'beranda',
  'tentang',
  'pembicara',
  'agenda',
  'pameran',
  'daftar',
];

export function scrollToSection(id: SectionId) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('beranda');
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems: { id: SectionId; label: string }[] = [
    { id: 'beranda', label: t('Beranda', 'Home') },
    { id: 'tentang', label: t('Tentang', 'About') },
    { id: 'pembicara', label: t('Pembicara', 'Speakers') },
    { id: 'agenda', label: t('Agenda', 'Agenda') },
    { id: 'pameran', label: t('Pameran', 'Exhibition') },
  ];

  useEffect(() => {
    const visibleRatios = new Map<SectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id as SectionId;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        });

        if (visibleRatios.size > 0) {
          let bestId: SectionId = 'beranda';
          let bestRatio = -1;
          for (const [id, ratio] of visibleRatios.entries()) {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = id;
            }
          }
          setActiveSection(bestId);
        }
      },
      {
        rootMargin: '-18% 0px -42% 0px',
        threshold: [0.05, 0.2, 0.45, 0.7],
      }
    );

    const elements: HTMLElement[] = [];
    TRACKED_SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        elements.push(el);
      }
    });

    return () => {
      elements.forEach((el) => observer.unobserve(el));
      observer.disconnect();
    };
  }, [location.pathname]);

  const handleNavClick = (id: SectionId) => {
    setMobileOpen(false);
    setActiveSection(id);
    if (location.pathname === '/admin') {
      navigate('/');
      window.setTimeout(() => scrollToSection(id), 80);
      return;
    }
    scrollToSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single line) */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('beranda');
          }}
          className="focus-visible:outline-2 focus-visible:outline-sky-600 focus-visible:outline-offset-4 rounded shrink-0"
          aria-label="CLOUDX 2026 Home"
        >
          <BrandLogo variant="dark" />
        </a>

        {/* Zone 2: 5 concise single-line smooth-scroll nav links with Scroll-Spy indicator */}
        <nav
          className="hidden md:flex items-center gap-7"
          aria-label={t('Navigasi Utama', 'Main Navigation')}
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'text-slate-900 border-cyan-500 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-sky-400/60'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + ONE global ID/EN switcher */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#daftar"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('daftar');
            }}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 focus-visible:outline-offset-2"
          >
            {t('Daftar Sekarang', 'Register Now')}
          </a>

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
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`block px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sky-50 text-sky-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.label}
              </a>
            );
          })}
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
            <a
              href="#daftar"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('daftar');
              }}
              className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap"
            >
              {t('Daftar Sekarang', 'Register Now')}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
