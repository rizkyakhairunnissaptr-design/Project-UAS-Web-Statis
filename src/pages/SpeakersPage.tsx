import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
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
  const navigate = useNavigate();

  const [speakerCategory, setSpeakerCategory] = useState('All');
  const [activeSpeaker, setActiveSpeaker] = useState<Speaker | null>(null);

  const speakers = data?.speakers || [];

  const filteredSpeakers = useMemo(() => {
    if (speakerCategory === 'All') return speakers;
    return speakers.filter((s) => s.category === speakerCategory);
  }, [speakers, speakerCategory]);

  return (
    <div className="bg-white text-slate-900">
      <section className="min-h-screen pt-8 pb-14 lg:pt-10 lg:pb-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
              {t('Para Pemimpin & Pakar Industri ', 'Industry Leaders & Specialists in ')}
              <span className="text-sky-600">Cloud &amp; Data Center</span>
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {t(
                'Pelajari profil pembuat kebijakan, eksekutif operator data center, arsitek cloud & AI, serta spesialis infrastruktur berkelanjutan yang mengisi rangkaian sesi CLOUDX 2026.',
                'Explore profiles of policymakers, hyperscale data center executives, cloud & AI architects, and sustainable infrastructure specialists leading CLOUDX 2026.'
              )}
            </p>
          </div>

          {/* Interactive Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {SPEAKER_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSpeakerCategory(cat)}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  speakerCategory === cat
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-400 hover:text-slate-900'
                }`}
              >
                {cat === 'All' ? t('Semua Kategori', 'All Categories') : cat}
              </button>
            ))}
          </div>

          {/* Speakers Editorial Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-[420px] bg-slate-50 border border-slate-200 rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : filteredSpeakers.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-12 text-center">
              <p className="text-sm text-slate-600">
                {t(
                  'Belum ada pembicara pada kategori ini.',
                  'No speakers currently listed in this category.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSpeakers.map((speaker, idx) => (
                <ScrollReveal key={speaker.id} delayMs={(idx % 3) * 60} className="h-full">
                  <article className="h-full bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-sky-400 hover:-translate-y-0.5 transition-all duration-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    <div className="aspect-[4/3] bg-slate-50 border-b border-slate-100 overflow-hidden">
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
                      <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-1.5">
                        <span className="text-cyan-700 font-semibold">{speaker.category}</span>
                        {speaker.is_keynote && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-sky-700 font-semibold">
                              {t('Pembicara Utama', 'Keynote')}
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                        {speaker.full_name}
                      </h2>
                      <p className="mt-1 text-sm font-medium text-slate-700">{speaker.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{speaker.organization}</p>

                      <p className="mt-4 text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {lang === 'id' ? speaker.bio_id : speaker.bio_en}
                      </p>

                      <div className="mt-auto pt-4 mt-5 border-t border-slate-100 space-y-3">
                        <div>
                          <span className="text-xs font-medium text-slate-500 block">
                            {t('Topik Sesi', 'Session Topic')}
                          </span>
                          <span className="text-sm font-semibold text-slate-900">{speaker.topic}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSpeaker(speaker)}
                          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700"
                        >
                          {t('Lihat Profil Lengkap', 'View Full Profile')}
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                            strokeWidth={1.75}
                          />
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          )}

          {/* Page Navigation Bar */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              {t('Kembali ke Tentang CLOUDX', 'Back to About CLOUDX')}
            </Link>
            <Link
              to="/agenda"
              className="group inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              {t('Lanjut ke Agenda Konferensi', 'Continue to Conference Agenda')}
              <ArrowRight
                className="w-4 h-4 transition-transform group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Speaker Detail Modal */}
      {activeSpeaker && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveSpeaker(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="speaker-modal-title"
          >
            <div className="p-6 border-b border-slate-200 flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                  <SafeImage
                    src={activeSpeaker.photo_url}
                    alt={activeSpeaker.full_name}
                    fallbackTitle={activeSpeaker.full_name}
                    variant="portrait"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-cyan-700">{activeSpeaker.category}</p>
                  <h3
                    id="speaker-modal-title"
                    className="font-display text-xl font-bold text-slate-900 mt-0.5"
                  >
                    {activeSpeaker.full_name}
                  </h3>
                  <p className="text-sm font-medium text-slate-700">{activeSpeaker.title}</p>
                  <p className="text-xs text-slate-500">{activeSpeaker.organization}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSpeaker(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label={t('Tutup detail pembicara', 'Close speaker detail')}
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-4">
                <p className="text-xs font-semibold text-sky-700">
                  {t('Topik Sesi CLOUDX 2026', 'CLOUDX 2026 Session Topic')}
                </p>
                <p className="mt-1 font-display text-base font-bold text-slate-900">
                  {activeSpeaker.topic}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  {t('Biografi Profesional', 'Executive Biography')}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {lang === 'id' ? activeSpeaker.bio_id : activeSpeaker.bio_en}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setActiveSpeaker(null);
                  navigate('/register');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors"
              >
                {t('Daftar Hadir di Sesi Ini', 'Register for This Session')}
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => setActiveSpeaker(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-sky-400 rounded-lg transition-colors"
              >
                {t('Tutup', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
