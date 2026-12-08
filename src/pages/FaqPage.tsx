import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Mail,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { useEventData } from '../context/EventDataContext';
import { useLanguage } from '../context/LanguageContext';
import { ScrollReveal } from '../components/ScrollReveal';

type FaqCategory = 'all' | 'registration' | 'venue' | 'exhibition' | 'certificate';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  question_id: string;
  question_en: string;
  answer_id: string;
  answer_en: string;
}

export function FaqPage() {
  const { data } = useEventData();
  const { lang, t } = useLanguage();
  const settings = data?.settings;

  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<string[]>(['faq-1']);

  const eventDateId = settings?.event_date_display_id || '19 Desember 2026';
  const eventDateEn = settings?.event_date_display_en || 'December 19, 2026';
  const eventTime = settings?.event_time || '08.00–17.00 WIB';
  const venueName = settings?.venue_name || 'Jakarta International Convention Center (JICC)';
  const venueAddress = settings?.venue_address || 'Jl. Gatot Subroto, Senayan, Jakarta Pusat';
  const maxCapacity = settings?.max_capacity || 500;
  const targetExhibitors = settings?.target_exhibitors || 20;
  const contactEmail = settings?.contact_email || 'secretariat@cloudx2026.id';
  const contactPhone = settings?.contact_phone || '+62 21 5088 2026';

  const faqItems: FaqItem[] = useMemo(
    () => [
      {
        id: 'faq-1',
        category: 'registration',
        question_id: 'Bagaimana cara mendaftar sebagai delegasi CLOUDX 2026?',
        question_en: 'How do I register as a CLOUDX 2026 delegate?',
        answer_id: `Pendaftaran dilakukan secara daring melalui halaman Registrasi dengan memilih kategori peserta (Professional, Government, Academic, atau Student) serta jenis akses (Conference Only, Exhibition Only, atau Conference + Exhibition). Setelah formulir dikirim, Anda langsung menerima Kode Registrasi resmi untuk check-in di lokasi. Kuota acara dibatasi untuk ${maxCapacity} delegasi.`,
        answer_en: `Registration is completed online on the Registration page by selecting your participant category (Professional, Government, Academic, or Student) and pass type (Conference Only, Exhibition Only, or Conference + Exhibition). Upon submission, you immediately receive an official Registration Code for on-site check-in. Attendance is capped at ${maxCapacity} delegates.`,
      },
      {
        id: 'faq-2',
        category: 'registration',
        question_id: 'Apakah satu alamat email dapat digunakan untuk beberapa peserta?',
        question_en: 'Can one email address be used to register multiple attendees?',
        answer_id:
          'Tidak. Setiap alamat email hanya dapat digunakan untuk satu pendaftaran delegasi resmi agar Kode Registrasi, verifikasi identitas di gerbang check-in, dan penerbitan e-sertifikat tetap akurat.',
        answer_en:
          'No. Each email address may only be used for one official delegate registration to ensure accurate Registration Code issuance, on-site check-in verification, and personal e-certificate delivery.',
      },
      {
        id: 'faq-3',
        category: 'registration',
        question_id: 'Bagaimana cara memverifikasi status atau mengunduh ulang bukti pendaftaran?',
        question_en: 'How can I verify my registration status or re-download my confirmation pass?',
        answer_id:
          'Buka halaman Registrasi lalu pilih tab "Verifikasi & Unduh Ulang Bukti". Masukkan alamat email terdaftar dan Kode Registrasi Anda untuk menampilkan kartu delegasi serta mengunduh atau mencetak ulang bukti pendaftaran.',
        answer_en:
          'Open the Registration page and switch to the "Verify & Re-download Pass" tab. Enter your registered email address and Registration Code to view your delegate card and re-download or print your confirmation pass.',
      },
      {
        id: 'faq-4',
        category: 'venue',
        question_id: 'Kapan dan di mana CLOUDX 2026 diselenggarakan?',
        question_en: 'When and where will CLOUDX 2026 take place?',
        answer_id: `CLOUDX 2026 diselenggarakan secara tatap muka (offline) pada ${eventDateId} pukul ${eventTime} bertempat di ${venueName}, ${venueAddress}. Meja registrasi ulang dibuka mulai pukul 07.30 WIB.`,
        answer_en: `CLOUDX 2026 takes place in person on ${eventDateEn} from ${eventTime} at ${venueName}, ${venueAddress}. On-site badge check-in opens at 07:30 WIB.`,
      },
      {
        id: 'faq-5',
        category: 'venue',
        question_id: 'Apakah tersedia akses daring (live streaming) untuk sesi konferensi?',
        question_en: 'Is an online live stream available for the conference sessions?',
        answer_id:
          'Seluruh rangkaian pleno, diskusi panel, showcase teknologi, dan pameran booth dirancang dalam format tatap muka penuh di JICC untuk memaksimalkan interaksi langsung antardelegasi, pembicara, dan exhibitor.',
        answer_en:
          'All plenary keynotes, panel discussions, technology showcases, and booth exhibitions are hosted exclusively in person at JICC to foster direct interaction among delegates, speakers, and exhibitors.',
      },
      {
        id: 'faq-6',
        category: 'venue',
        question_id: 'Apakah peserta dapat mencetak jadwal sesi yang sudah difilter?',
        question_en: 'Can attendees print a filtered copy of the conference schedule?',
        answer_id:
          'Ya. Pada halaman Agenda tersedia tombol "Cetak Agenda" yang otomatis memformat jadwal konferensi—termasuk filter berdasarkan track atau jam—ke dalam tata letak cetak yang rapi.',
        answer_en:
          'Yes. The Agenda page includes a "Print Agenda" button that formats the conference schedule—reflecting any active track or session filters—into a clean print-ready layout.',
      },
      {
        id: 'faq-7',
        category: 'exhibition',
        question_id: 'Sektor industri apa saja yang hadir di area pameran CLOUDX 2026?',
        question_en: 'Which industry sectors are represented in the CLOUDX 2026 exhibition hall?',
        answer_id: `Area pameran menghadirkan ${targetExhibitors} paviliun exhibitor dari penyedia layanan Cloud Computing, Data Center Operator, Keamanan Siber (Cybersecurity), Infrastruktur Jaringan Optik, serta Solusi Pendinginan dan Teknologi Enterprise.`,
        answer_en: `The exhibition floor features ${targetExhibitors} exhibitor pavilions across Cloud Service Providers, Data Center Operators, Cybersecurity Vendors, Optical Network Infrastructure, and Enterprise Cooling & Technology Solutions.`,
      },
      {
        id: 'faq-8',
        category: 'exhibition',
        question_id: 'Bagaimana prosedur pengajuan booth pameran atau kemitraan sponsor?',
        question_en: 'How can companies apply for an exhibition booth or sponsorship partnership?',
        answer_id: `Perusahaan yang ingin berpartisipasi sebagai Main Sponsor, Supporting Sponsor, Media Partner, atau Exhibitor dapat menghubungi Sekretariat Resmi CLOUDX 2026 melalui email ${contactEmail} atau telepon ${contactPhone} untuk memperoleh proposal sponsorship dan denah booth terbaru.`,
        answer_en: `Organizations interested in becoming a Main Sponsor, Supporting Sponsor, Media Partner, or Exhibitor can contact the Official CLOUDX 2026 Secretariat at ${contactEmail} or ${contactPhone} to request the sponsorship prospectus and latest floorplan availability.`,
      },
      {
        id: 'faq-9',
        category: 'certificate',
        question_id: 'Apakah delegasi mendapatkan e-sertifikat kehadiran?',
        question_en: 'Do registered delegates receive an attendance e-certificate?',
        answer_id:
          'Ya. Delegasi yang telah menyelesaikan pendaftaran resmi dan melakukan check-in kehadiran di JICC berhak menerima e-sertifikat partisipasi resmi CLOUDX 2026 yang dikirimkan melalui email terdaftar setelah acara berakhir.',
        answer_en:
          'Yes. Delegates who complete official registration and check in on-site at JICC will receive an official CLOUDX 2026 e-certificate sent to their registered email address following the convention.',
      },
      {
        id: 'faq-10',
        category: 'certificate',
        question_id: 'Apakah mahasiswa dan akademisi dapat mengikuti sesi pleno maupun pameran?',
        question_en: 'Are university students and faculty eligible to attend both sessions and the exhibition?',
        answer_id:
          'Tentu. CLOUDX 2026 membuka kategori khusus Academic dan Student agar dosen, peneliti, dan mahasiswa informatika/teknik dapat mengakses sesi wawasan industri serta berinteraksi langsung dengan pelaku ekosistem cloud dan data center nasional.',
        answer_en:
          'Yes. CLOUDX 2026 provides dedicated Academic and Student participant categories so faculty members, researchers, and engineering students can attend industry keynotes and engage directly with national cloud and data center leaders.',
      },
    ],
    [
      contactEmail,
      contactPhone,
      eventDateEn,
      eventDateId,
      eventTime,
      maxCapacity,
      targetExhibitors,
      venueAddress,
      venueName,
    ]
  );

  const categoryLabels: Record<FaqCategory, { id: string; en: string }> = {
    all: { id: 'Semua Topik', en: 'All Topics' },
    registration: { id: 'Registrasi & Tiket', en: 'Registration & Pass' },
    venue: { id: 'Jadwal & Lokasi', en: 'Schedule & Venue' },
    exhibition: { id: 'Pameran & Sponsor', en: 'Exhibition & Sponsors' },
    certificate: { id: 'Sertifikat & Akademik', en: 'Certificates & Academic' },
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<FaqCategory, number> = {
      all: faqItems.length,
      registration: 0,
      venue: 0,
      exhibition: 0,
      certificate: 0,
    };
    faqItems.forEach((item) => {
      counts[item.category] += 1;
    });
    return counts;
  }, [faqItems]);

  const filteredFaqs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return faqItems.filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      const haystack = `${item.question_id} ${item.question_en} ${item.answer_id} ${item.answer_en}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [faqItems, searchQuery, selectedCategory]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const allFilteredOpen =
    filteredFaqs.length > 0 && filteredFaqs.every((item) => openIds.includes(item.id));

  const toggleExpandAll = () => {
    if (allFilteredOpen) {
      setOpenIds([]);
    } else {
      setOpenIds(filteredFaqs.map((item) => item.id));
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900">
      <section className="min-h-screen pt-8 pb-14 lg:pt-10 lg:pb-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Page Header */}
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
              {t('Pertanyaan Umum Seputar ', 'Frequently Asked Questions About ')}
              <span className="text-sky-600">CLOUDX 2026</span>
            </h1>
            <p className="mt-3 text-[15px] sm:text-base text-slate-600 leading-relaxed">
              {t(
                'Panduan lengkap mengenai pendaftaran delegasi, verifikasi kode registrasi, lokasi JICC, pameran booth, serta sertifikat kehadiran.',
                'Essential information covering delegate registration, pass verification, JICC venue logistics, exhibition booths, and attendance e-certificates.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Sticky Controls & Secretariat Card */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
              {/* Search Box */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3">
                <label
                  htmlFor="faq-search-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {t('Cari Topik atau Kata Kunci', 'Search Topic or Keyword')}
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <input
                    id="faq-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label={t('Cari pertanyaan FAQ', 'Search FAQ questions')}
                    className="w-full pl-10 pr-9 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-sky-600 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label={t('Hapus pencarian', 'Clear search')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filter */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  {t('Kategori Pertanyaan', 'Question Categories')}
                </p>
                <div className="space-y-1.5" role="group" aria-label={t('Filter kategori FAQ', 'Filter FAQ category')}>
                  {(Object.keys(categoryLabels) as FaqCategory[]).map((cat) => {
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                          isSelected
                            ? 'bg-sky-600 text-white font-semibold'
                            : 'bg-slate-50/70 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <span className="truncate">{t(categoryLabels[cat].id, categoryLabels[cat].en)}</span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isSelected ? 'text-sky-100' : 'text-slate-500'
                          }`}
                        >
                          {categoryCounts[cat]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Secretariat Help Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {t('Butuh Bantuan Lebih Lanjut?', 'Need Direct Assistance?')}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {t(
                      'Hubungi tim Sekretariat CLOUDX 2026 untuk pertanyaan registrasi grup korporasi atau kemitraan exhibitor.',
                      'Contact the CLOUDX 2026 Secretariat for corporate group delegations or exhibitor inquiries.'
                    )}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
                  <a
                    href={`mailto:${contactEmail}`}
                    className="flex items-center gap-2.5 text-slate-700 hover:text-sky-600 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-sky-600 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">{contactEmail}</span>
                  </a>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Phone className="w-4 h-4 text-sky-600 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="font-mono tabular-nums">{contactPhone}</span>
                  </div>
                </div>

                <Link
                  to="/register"
                  className="group w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 active:scale-[0.98] rounded-lg transition-all duration-200"
                >
                  {t('Menuju Halaman Registrasi', 'Go to Registration')}
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    strokeWidth={1.75}
                  />
                </Link>
              </div>
            </aside>

            {/* Right Accordion List */}
            <div className="lg:col-span-8 space-y-4">
              {/* Utility Bar */}
              <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <p className="text-xs sm:text-sm text-slate-600">
                  {t('Menampilkan ', 'Showing ')}
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {filteredFaqs.length}
                  </span>
                  {t(' pertanyaan', ' questions')}
                </p>
                {filteredFaqs.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleExpandAll}
                    className="text-xs font-semibold text-sky-600 hover:text-sky-700 transition-colors whitespace-nowrap"
                  >
                    {allFilteredOpen
                      ? t('Tutup Semua Jawaban', 'Collapse All')
                      : t('Buka Semua Jawaban', 'Expand All')}
                  </button>
                )}
              </div>

              {filteredFaqs.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                  <p className="font-display text-lg font-bold text-slate-900">
                    {t('Pertanyaan Tidak Ditemukan', 'No Matching Questions Found')}
                  </p>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {t(
                      'Tidak ada topik FAQ yang cocok dengan kata kunci atau kategori yang dipilih.',
                      'No FAQ topics matched your current search keyword or selected category.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors"
                  >
                    {t('Reset Filter', 'Reset Filters')}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredFaqs.map((item, idx) => {
                    const isOpen = openIds.includes(item.id);
                    const indexLabel = String(idx + 1).padStart(2, '0');
                    const catLabel = t(
                      categoryLabels[item.category].id,
                      categoryLabels[item.category].en
                    );
                    const question = lang === 'id' ? item.question_id : item.question_en;
                    const answer = lang === 'id' ? item.answer_id : item.answer_en;

                    return (
                      <ScrollReveal key={item.id} delayMs={Math.min(idx * 35, 210)}>
                        <article
                          className={`bg-white border rounded-xl transition-colors duration-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${
                            isOpen ? 'border-sky-300' : 'border-slate-200 hover:border-sky-300'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            aria-expanded={isOpen}
                            aria-controls={`faq-panel-${item.id}`}
                            className="w-full text-left px-5 sm:px-6 py-5 flex items-start justify-between gap-4 cursor-pointer active:bg-slate-50/70 rounded-xl transition-colors"
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-mono font-semibold text-cyan-700 tabular-nums">
                                  {indexLabel}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{catLabel}</span>
                              </div>
                              <h2 className="font-display text-base sm:text-[17px] font-semibold text-slate-900 leading-snug">
                                {question}
                              </h2>
                            </div>
                            <span
                              className={`mt-1 w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                                isOpen
                                  ? 'bg-sky-50 border-sky-200 text-sky-600'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'
                              }`}
                              aria-hidden="true"
                            >
                              <ChevronDown
                                className={`w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                  isOpen ? 'rotate-180' : 'rotate-0'
                                }`}
                                strokeWidth={1.75}
                              />
                            </span>
                          </button>

                          <div
                            id={`faq-panel-${item.id}`}
                            className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                            }`}
                          >
                            <div className="overflow-hidden">
                              <div className="px-5 sm:px-6 pb-5 pt-1 border-t border-slate-100">
                                <p className="pt-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                                  {answer}
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                      </ScrollReveal>
                    );
                  })}
                </div>
              )}

              {/* Page Navigation Bar */}
              <div className="pt-2">
                <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                  <Link
                    to="/exhibition"
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                    {t('Kembali ke Pameran & Sponsor', 'Back to Exhibition & Sponsors')}
                  </Link>
                  <Link
                    to="/register"
                    className="group inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
                  >
                    {t('Daftar Sebagai Delegasi', 'Register as a Delegate')}
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      strokeWidth={1.75}
                    />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
