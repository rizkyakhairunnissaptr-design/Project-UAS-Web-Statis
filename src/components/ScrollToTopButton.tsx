import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function ScrollToTopButton() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const show = window.scrollY > 380;
      setVisible((prev) => (prev === show ? prev : show));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={t('Kembali ke atas', 'Back to top')}
      className={`no-print fixed bottom-5 right-5 z-30 w-11 h-11 rounded-xl bg-white/95 border border-slate-200 text-slate-700 hover:text-sky-600 hover:border-sky-400 shadow-[0_6px_20px_rgba(15,23,42,0.10)] flex items-center justify-center transition-all duration-250 ease-out active:scale-95 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-4 h-4" strokeWidth={2} />
    </button>
  );
}
