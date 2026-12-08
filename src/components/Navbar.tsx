import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronRight, Menu, X } from 'lucide-react';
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
  const [scrolled, setScrolled] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const progressRef = useRef<HTMLDivElement | null>(null);

  const { lang, setLang, t } = useLanguage();
  const { pathname } = useLocation();

  const navItems = [
    { to: '/', label: t('Beranda', 'Home') },
    { to: '/about', label: t('Tentang', 'About') },
    { to: '/speakers', label: t('Pembicara', 'Speakers') },
    { to: '/agenda', label: t('Agenda', 'Agenda') },
    { to: '/exhibition', label: t('Pameran', 'Exhibition') },
    { to: '/faq', label: t('FAQ', 'FAQ') },
  ];

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Passive scroll listener for shadow elevation + zero-rerender 60fps progress bar
  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const isScrolled = scrollTop > 8;
      setScrolled((prev) => (prev === isScrolled ? prev : isScrolled));

      if (progressRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  // Measure sliding indicator position for active or hovered desktop nav item
  const syncIndicator = useCallback(() => {
    const targetPath = hoveredPath ?? pathname;
    const activeEl = linkRefs.current[targetPath];
    const navEl = navRef.current;

    if (activeEl && navEl) {
      const navRect = navEl.getBoundingClientRect();
      const linkRect = activeEl.getBoundingClientRect();
      setIndicator({
        left: linkRect.left - navRect.left,
        width: linkRect.width,
        visible: true,
      });
    } else {
      setIndicator((prev) => ({ ...prev, visible: false }));
    }
  }, [hoveredPath, pathname]);

  useLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, lang]);

  useEffect(() => {
    window.addEventListener('resize', syncIndicator, { passive: true });
    return () => window.removeEventListener('resize', syncIndicator);
  }, [syncIndicator]);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? 'bg-white/98 md:bg-white/95 md:backdrop-blur-md border-slate-200 shadow-[0_4px_20px_rgba(15,23,42,0.06)]'
          : 'bg-white/95 md:bg-white/90 md:backdrop-blur-md border-slate-200/80'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="focus-visible:outline-2 focus-visible:outline-sky-600 focus-visible:outline-offset-4 rounded shrink-0 transition-opacity duration-150 active:opacity-80"
          aria-label="CLOUDX 2026 Home"
        >
          <BrandLogo variant="dark" />
        </Link>

        {/* Zone 2: Desktop nav with physical sliding cyan/sky underline indicator */}
        <nav
          ref={navRef}
          onMouseLeave={() => setHoveredPath(null)}
          className="relative hidden md:flex items-center gap-2"
          aria-label={t('Navigasi Utama', 'Main Navigation')}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              ref={(el) => {
                linkRefs.current[item.to] = el;
              }}
              onMouseEnter={() => setHoveredPath(item.to)}
              className={({ isActive }) =>
                `relative px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 ease-out active:scale-[0.97] ${
                  isActive
                    ? 'text-slate-900 font-semibold bg-sky-50/70'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/75'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Sliding active/hover underline bar */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 h-[2.5px] rounded-full bg-cyan-500 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: `${indicator.width}px`,
              transform: `translate3d(${indicator.left}px, 0, 0)`,
              opacity: indicator.visible ? 1 : 0,
            }}
          />
        </nav>

        {/* Zone 3: Single primary CTA + ONE global ID/EN switcher */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/register"
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 focus-visible:outline-offset-2"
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
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 whitespace-nowrap active:scale-95 ${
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
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 whitespace-nowrap active:scale-95 ${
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
            className="md:hidden relative inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 active:bg-sky-50 active:scale-95 transition-all duration-150"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            <Menu
              className={`w-5 h-5 absolute transition-all duration-200 ${
                mobileOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'
              }`}
            />
            <X
              className={`w-5 h-5 absolute transition-all duration-200 ${
                mobileOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Zero-rerender 2px scroll reading progress bar */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-sky-600 origin-left pointer-events-none"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Mobile Backdrop (smooth fade in & out) */}
      <div
        className={`md:hidden fixed inset-0 top-16 bg-slate-900/25 z-30 transition-opacity duration-250 ease-out ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Drawer (always mounted for buttery open & close transition) */}
      <div
        className={`md:hidden absolute inset-x-0 top-full z-40 bg-white border-b border-slate-200 px-4 pt-3 pb-5 space-y-1 shadow-xl transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-medium transition-all duration-200 active:scale-[0.98] active:bg-sky-100/80 ${
                isActive
                  ? 'bg-sky-50 text-sky-700 font-semibold'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span>{item.label}</span>
                <ChevronRight
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isActive ? 'text-sky-600 translate-x-0.5' : 'text-slate-400'
                  }`}
                  strokeWidth={1.75}
                />
              </>
            )}
          </NavLink>
        ))}

        <div className="pt-3 mt-2 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-1">
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => setLang('id')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-150 active:scale-95 ${
                lang === 'id' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-150 active:scale-95 ${
                lang === 'en' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              EN
            </button>
          </div>
          <Link
            to="/register"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => setMobileOpen(false)}
            className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 active:scale-[0.98] rounded-lg transition-all duration-150 whitespace-nowrap"
          >
            {t('Daftar Sekarang', 'Register Now')}
          </Link>
        </div>
      </div>
    </header>
  );
}
