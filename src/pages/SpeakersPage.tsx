import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { SafeImage } from '../components/SafeImage';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import type { Speaker } from '../types/cloudx';

const SPEAKER_CATEGORIES = [
  'All',
  'Government Representative',
  'Data Center Industry Executive',
  'Cloud Technology Expert',
  'Digital Infrastructure Specialist',
];

export function SpeakersPage() {
  const { data, loading } = useEventData();
  const { lang, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeSpeaker, setActiveSpeaker] = useState<Speaker | null>(null);

  const speakers = data?.speakers || [];

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return speakers;
    return speakers.filter((s) => s.category === selectedCategory);
  }, [speakers, selectedCategory]);

  return (
    <div className="bg-[#F2F5F9]">
      <PageBanner
        kicker={t('Pembicara & Panelis · CLOUDX 2026', 'Speakers & Panelists · CLOUDX 2026')}
        title={t(
          'Para Pemimpin & Pakar Industri Cloud dan Data Center',
          'Leaders & Specialists Across Cloud and Data Center Infrastructure'
        )}
        description={t(
          'Pelajari profil pembuat kebijakan, eksekutif operator data center, arsitek cloud & AI, serta spesialis infrastruktur berkelanjutan yang mengisi rangkaian sesi CLOUDX 2026.',
          'Explore profiles of policymakers, hyperscale data center executives, cloud & AI architects, and sustainable infrastructure specialists leading CLOUDX 2026 sessions.'
        )}
      />

      <section className="py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {SPEAKER_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#092B55] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-[#25B5C9] hover:text-[#092B55]'
                }`}
              >
                {cat === 'All' ? t('Semua Kategori', 'All Categories') : cat}
              </button>
            ))}
          </div>

          {/* Speakers Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-[440px] bg-white rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <p className="text-sm text-slate-600">
                {t(
                  'Belum ada pembicara pada kategori ini.',
                  'No speakers currently listed in this category.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((speaker) => (
                <article
                  key={speaker.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-[#25B5C9] transition-colors"
                >
                  <div className="aspect-[4/3] bg-[#092B55] overflow-hidden">
                    <SafeImage
                      src={speaker.photo_url}
                      alt={speaker.full_name}
                      fallbackTitle={speaker.full_name}
                      fallbackSubtitle={speaker.category}
                      variant="portrait"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="text-xs font-medium text-[#087FAF]">
                      {speaker.category}
                      {speaker.is_keynote ? ` · ${t('Pembicara Utama', 'Keynote')}` : ''}
                    </div>
                    <h2 className="mt-1.5 font-display text-xl font-bold text-[#092B55]">
                      {speaker.full_name}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-slate-700">{speaker.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{speaker.organization}</p>

                    <p className="mt-4 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {lang === 'id' ? speaker.bio_id : speaker.bio_en}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-200 space-y-3 mt-auto">
                      <div>
                        <span className="text-xs font-semibold text-slate-500 block">
                          {t('Topik Sesi', 'Session Topic')}
                        </span>
                        <span className="text-sm font-semibold text-[#092B55]">
                          {speaker.topic}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSpeaker(speaker)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075E9E] hover:text-[#092B55]"
                      >
                        {t('Lihat Profil Lengkap', 'View Full Profile')}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* CTA Banner */}
          <div className="bg-[#092B55] text-white rounded-xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-bold">
                {t(
                  'Ingin Berdiskusi Langsung Bersama Para Pembicara?',
                  'Join the Live Q&A & Executive Sessions'
                )}
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                {t(
                  'Daftarkan diri Anda sekarang untuk mengikuti seluruh sesi keynote, diskusi panel, dan tanya jawab interaktif.',
                  'Register now for full access to keynotes, panel discussions, and the interactive Q&A forum.'
                )}
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {t('Daftar Sekarang', 'Register Now')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Speaker Detail Modal */}
      {activeSpeaker && (
        <div
          className="fixed inset-0 z-50 bg-[#092B55]/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 bg-[#092B55] min-h-[240px]">
                <SafeImage
                  src={activeSpeaker.photo_url}
                  alt={activeSpeaker.full_name}
                  fallbackTitle={activeSpeaker.full_name}
                  fallbackSubtitle={activeSpeaker.category}
                  variant="portrait"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="sm:col-span-7 p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold text-[#087FAF]">
                    {activeSpeaker.category}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveSpeaker(null)}
                    className="p-1 rounded-md text-slate-500 hover:bg-slate-100"
                    aria-label="Close speaker profile"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#092B55]">
                    {activeSpeaker.full_name}
                  </h3>
                  <p className="text-sm font-medium text-slate-700 mt-1">
                    {activeSpeaker.title}
                  </p>
                  <p className="text-xs text-slate-500">{activeSpeaker.organization}</p>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {lang === 'id' ? activeSpeaker.bio_id : activeSpeaker.bio_en}
                </p>
                <div className="pt-3 border-t border-slate-200">
                  <p className="text-xs font-semibold text-slate-500">
                    {t('Topik Presentasi', 'Presentation Topic')}
                  </p>
                  <p className="text-sm font-bold text-[#092B55] mt-0.5">
                    {activeSpeaker.topic}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
