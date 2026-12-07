import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  Printer,
  Search,
  Users,
  X,
} from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { AgendaPerformerList } from '../components/AgendaPerformerList';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import type { AgendaItem } from '../types/cloudx';

export function AgendaPage() {
  const { data, loading } = useEventData();
  const { lang, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [activeSession, setActiveSession] = useState<AgendaItem | null>(null);

  const agendas = data?.agendas || [];
  const settings = data?.settings;

  const categories = useMemo(() => {
    const unique = Array.from(new Set(agendas.map((a) => a.category)));
    return ['All', ...unique];
  }, [agendas]);

  const filtered = useMemo(() => {
    return agendas.filter((item) => {
      const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const matchPerformers = (item.performers || []).some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.organization.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q)
      );
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.speaker_name.toLowerCase().includes(q) ||
        item.location_room.toLowerCase().includes(q) ||
        item.description_id.toLowerCase().includes(q) ||
        item.description_en.toLowerCase().includes(q) ||
        item.session_detail_id.toLowerCase().includes(q) ||
        item.session_detail_en.toLowerCase().includes(q) ||
        matchPerformers;
      return matchCat && matchQuery;
    });
  }, [agendas, selectedCategory, search]);

  return (
    <div className="bg-[#F2F5F9]">
      <PageBanner
        kicker={t('Agenda Konferensi · 19 Desember 2026', 'Conference Agenda · December 19, 2026')}
        title={t('Jadwal Lengkap & Pengisi Acara CLOUDX 2026', 'Full Conference Program & Session Performers')}
        description={t(
          'Rangkaian sesi keynote, diskusi panel strategis, presentasi teknis, dan daftar pengisi acara mulai pukul 08.00 hingga 17.00 WIB di Jakarta International Convention Center.',
          'Full-day program of strategic keynotes, executive panels, technical sessions, and dynamic session speakers from 08:00 to 17:00 WIB at Jakarta International Convention Center.'
        )}
      />

      <section className="py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Date & Venue Info Strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 text-sm text-[#092B55]">
              <span className="inline-flex items-center gap-2 font-semibold">
                <Calendar className="w-4 h-4 text-[#075E9E]" />
                {lang === 'id'
                  ? settings?.event_date_display_id || '19 Desember 2026'
                  : settings?.event_date_display_en || 'December 19, 2026'}
              </span>
              <span className="inline-flex items-center gap-2 font-mono tabular-nums font-medium text-slate-700">
                <Clock className="w-4 h-4 text-[#087FAF]" />
                {settings?.event_time || '08.00–17.00 WIB'}
              </span>
              <span className="inline-flex items-center gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-[#087FAF]" />
                {settings?.venue_name || 'Jakarta International Convention Center (JICC)'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#092B55] border border-slate-300 hover:border-[#092B55] rounded-md transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              {t('Cetak Agenda', 'Print Schedule')}
            </button>
          </div>

          {/* Filter & Search Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#092B55] text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-[#25B5C9]'
                  }`}
                >
                  {cat === 'All' ? t('Semua Sesi', 'All Sessions') : cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('Cari sesi, ruang, atau pengisi acara...', 'Search session, room, or performer...')}
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-md text-[#092B55] placeholder:text-slate-400 focus:outline-none focus:border-[#075E9E]"
              />
            </div>
          </div>

          {/* Schedule Table / Timeline */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-28 bg-white rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-600">
              {t(
                'Tidak ditemukan sesi yang cocok dengan filter Anda.',
                'No agenda sessions match your current filter.'
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="hidden lg:grid grid-cols-12 gap-6 px-6 py-3.5 bg-[#092B55] text-xs font-semibold text-slate-200">
                <div className="col-span-2">{t('Waktu & Ruang', 'Time & Room')}</div>
                <div className="col-span-5">{t('Sesi & Deskripsi', 'Session & Overview')}</div>
                <div className="col-span-4">{t('Pengisi Acara', 'Performers & Speakers')}</div>
                <div className="col-span-1 text-right">{t('Detail', 'Detail')}</div>
              </div>

              <div className="divide-y divide-slate-200">
                {filtered.map((item) => {
                  const isHighlight =
                    item.category === 'Keynote' || item.category === 'Panel Discussion';
                  return (
                    <div
                      key={item.id}
                      className={`p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start transition-colors ${
                        isHighlight ? 'bg-[#F2F5F9]/75' : 'bg-white hover:bg-[#F2F5F9]/45'
                      }`}
                    >
                      {/* Time & Room */}
                      <div className="lg:col-span-2 space-y-1">
                        <div className="font-mono text-sm font-bold text-[#075E9E] tabular-nums">
                          {item.time_slot}
                        </div>
                        <p className="text-xs font-semibold text-[#087FAF]">
                          {item.category}
                        </p>
                        {item.location_room && (
                          <p className="text-xs text-slate-500 inline-flex items-start gap-1 pt-0.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                            <span>{item.location_room}</span>
                          </p>
                        )}
                      </div>

                      {/* Title & Description */}
                      <div className="lg:col-span-5">
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#092B55] leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                          {lang === 'id' ? item.description_id : item.description_en}
                        </p>
                      </div>

                      {/* Dedicated Performers Component */}
                      <div className="lg:col-span-4">
                        <p className="lg:hidden text-xs font-semibold text-slate-500 mb-2 inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#087FAF]" />
                          {t('Pengisi Acara', 'Performers & Speakers')}
                        </p>
                        <AgendaPerformerList
                          performers={item.performers}
                          fallbackLabel={item.speaker_name || 'CLOUDX Event Committee'}
                          mode="compact"
                          maxCompact={3}
                        />
                      </div>

                      {/* Detail Trigger */}
                      <div className="lg:col-span-1 flex lg:justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveSession(item)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#075E9E] hover:text-[#092B55] transition-colors whitespace-nowrap"
                        >
                          {t('Detail', 'Details')}
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom Action */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4">
            <p className="text-xs text-slate-500">
              {t(
                'Seluruh jadwal, detail sesi, dan daftar pengisi acara dikelola secara dinamis oleh CLOUDX Event Committee.',
                'All session times, details, and performers are dynamically maintained by the CLOUDX Event Committee.'
              )}
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md transition-colors whitespace-nowrap"
            >
              {t('Daftar Mengikuti Konferensi', 'Register for Conference')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Session Detail & Performers Modal */}
      {activeSession && (
        <div
          className="fixed inset-0 z-50 bg-[#092B55]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveSession(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 my-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#092B55] text-white px-6 py-5 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-mono font-semibold text-[#E5B936] tabular-nums">
                    {activeSession.time_slot} WIB
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#25B5C9]">
                    {activeSession.category}
                  </span>
                  {activeSession.location_room && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{activeSession.location_room}</span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                  {activeSession.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="p-1.5 rounded-md text-slate-300 hover:bg-white/10 hover:text-white shrink-0"
                aria-label="Close session detail"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-xs font-semibold text-[#075E9E] uppercase tracking-wider">
                  {t('Ringkasan Sesi', 'Session Overview')}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {lang === 'id' ? activeSession.description_id : activeSession.description_en}
                </p>
              </div>

              {(activeSession.session_detail_id || activeSession.session_detail_en) && (
                <div className="bg-[#F2F5F9] border border-slate-200 rounded-xl p-5">
                  <h3 className="text-xs font-semibold text-[#075E9E] uppercase tracking-wider">
                    {t('Detail Materi & Pokok Bahasan', 'Detailed Agenda & Key Topics')}
                  </h3>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {lang === 'id'
                      ? activeSession.session_detail_id || activeSession.session_detail_en
                      : activeSession.session_detail_en || activeSession.session_detail_id}
                  </p>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-[#075E9E] uppercase tracking-wider">
                    {t(
                      `Pengisi Acara (${activeSession.performers?.length || 0})`,
                      `Session Performers (${activeSession.performers?.length || 0})`
                    )}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {activeSession.location_room}
                  </span>
                </div>
                <AgendaPerformerList
                  performers={activeSession.performers}
                  fallbackLabel={activeSession.speaker_name || 'CLOUDX Event Committee'}
                  mode="detailed"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#092B55] bg-[#E5B936] hover:bg-[#d7aa27] rounded-md transition-colors"
                >
                  {t('Daftar Ikuti Sesi Ini', 'Register to Attend')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveSession(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md"
                >
                  {t('Tutup', 'Close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

