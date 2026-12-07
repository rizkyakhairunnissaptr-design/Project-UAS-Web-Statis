import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface PageBannerProps {
  kicker: string;
  title: string;
  description: string;
}

export function PageBanner({ kicker, title, description }: PageBannerProps) {
  const { lang, setLang } = useLanguage();

  return (
    <section className="relative bg-[#092B55] text-white overflow-hidden border-b border-white/10">
      <div
        className="absolute inset-0 bg-gradient-to-br from-[#092B55] via-[#075E9E]/50 to-[#087FAF]/35 pointer-events-none"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-tech-grid opacity-70 pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium text-[#25B5C9] mb-2.5">{kicker}</p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.15] [text-wrap:balance]">
              {title}
            </h1>
            <p className="mt-4 text-base text-slate-200 leading-relaxed max-w-2xl">
              {description}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start bg-white/10 border border-white/15 rounded-lg p-1 shrink-0">
            <Globe className="w-3.5 h-3.5 text-[#25B5C9] ml-2" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                lang === 'id'
                  ? 'bg-[#25B5C9] text-[#092B55]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-[#25B5C9] text-[#092B55]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
