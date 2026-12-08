import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { RegistrationSection } from '../components/RegistrationSection';

export function RegistrationPage() {
  const { t } = useLanguage();

  return (
    <div className="bg-slate-50 text-slate-900">
      <RegistrationSection />
      <div className="pb-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <Link
              to="/exhibition"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              {t('Kembali ke Pameran & Sponsor', 'Back to Exhibition & Sponsors')}
            </Link>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/faq"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-sky-600 transition-colors"
              >
                {t('Pertanyaan Umum (FAQ)', 'Frequently Asked Questions')}
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-sky-600 hover:text-sky-700 transition-colors"
              >
                {t('Kembali ke Beranda', 'Back to Home')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
