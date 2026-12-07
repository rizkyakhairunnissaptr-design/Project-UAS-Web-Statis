import Database from 'better-sqlite3';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { MongoStore } from './mongoStore.ts';
import type {
  AdminOverview,
  AgendaItem,
  AgendaPerformer,
  EventSettings,
  Exhibitor,
  NewsItem,
  ParticipantCategory,
  Registration,
  RegistrationType,
  Speaker,
  Sponsor,
} from '../src/types/cloudx.ts';

export const PARTICIPANT_CATEGORIES: ParticipantCategory[] = [
  'Student',
  'Academic',
  'Professional',
  'Business Owner',
  'Government Representative',
  'General Public',
];

export const REGISTRATION_TYPES: RegistrationType[] = [
  'Conference Only',
  'Conference + Exhibition',
];

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    date_id: '12 November 2026',
    date_en: 'November 12, 2026',
    category_id: 'Pengumuman Resmi',
    category_en: 'Official Announcement',
    title_id: 'CLOUDX 2026 Umumkan Rangkaian Pembicara Kunci dan 20 Slot Pameran Industri',
    title_en: 'CLOUDX 2026 Announces Keynote Lineup and 20 Industry Exhibition Pavilions',
    summary_id:
      'Konferensi nasional cloud dan data center di Jakarta International Convention Center membuka registrasi gelombang utama untuk 500 peserta dari sektor publik dan swasta.',
    summary_en:
      'The national cloud and data center conference at Jakarta International Convention Center opens primary delegate registration for 500 participants across public and private sectors.',
    content_id:
      'CLOUDX Event Committee secara resmi membuka registrasi delegasi untuk CLOUDX 2026 yang akan diselenggarakan pada 19 Desember 2026 di Jakarta International Convention Center (JICC). Dengan tema "Accelerating Digital Infrastructure, Cloud Innovation, and Sustainable Data Center Development in Indonesia", forum ini mempertemukan regulator, operator data center hyperscale, penyedia cloud, investor infrastruktur, dan akademisi dalam satu hari diskusi strategis serta pameran teknologi berkapasitas 20 perusahaan exhibitor.',
    content_en:
      'The CLOUDX Event Committee has officially opened delegate registration for CLOUDX 2026, taking place on December 19, 2026 at the Jakarta International Convention Center (JICC). Under the theme "Accelerating Digital Infrastructure, Cloud Innovation, and Sustainable Data Center Development in Indonesia", the forum convenes regulators, hyperscale data center operators, cloud providers, infrastructure investors, and academics for a full day of strategic sessions and a 20-exhibitor technology showcase.',
  },
  {
    id: 'news-2',
    date_id: '24 November 2026',
    date_en: 'November 24, 2026',
    category_id: 'Infrastruktur Hijau',
    category_en: 'Green Infrastructure',
    title_id: 'Fokus Khusus Green Data Center: Efisiensi PUE dan Energi Terbarukan di Koridor Jabodetabek',
    title_en: 'Spotlight on Green Data Centers: PUE Efficiency and Renewable Energy Across Greater Jakarta',
    summary_id:
      'Sesi khusus keberlanjutan di CLOUDX 2026 akan membedah arsitektur liquid cooling, sertifikasi bangunan hijau, dan skema pasokan energi bersih bagi fasilitas Tier-3 & Tier-4.',
    summary_en:
      'The dedicated sustainability track at CLOUDX 2026 examines liquid cooling architectures, green facility certification, and clean power sourcing for Tier-3 and Tier-4 sites.',
    content_id:
      'Seiring meningkatnya kapasitas beban kerja AI dan komputasi awan di Indonesia, efisiensi energi menjadi agenda prioritas operator fasilitas. Pada Sesi 4 CLOUDX 2026, para spesialis infrastruktur digital akan memaparkan studi implementasi pendinginan presisi, pemanfaatan energi surya dan panas bumi, serta standar pelaporan jejak karbon bagi operator data center nasional.',
    content_en:
      'As AI and enterprise cloud workloads scale rapidly across Indonesia, energy efficiency has become a board-level mandate for facility operators. During Session 4 of CLOUDX 2026, digital infrastructure specialists will present engineering benchmarks on precision liquid cooling, geothermal and solar power procurement, and carbon transparency standards for national data center operators.',
  },
  {
    id: 'news-3',
    date_id: '28 November 2026',
    date_en: 'November 28, 2026',
    category_id: 'Keamanan Siber',
    category_en: 'Cybersecurity',
    title_id: 'Kesiapan Kepatuhan Perlindungan Data Pribadi dan Arsitektur Zero Trust di Era Multi-Cloud',
    title_en: 'Personal Data Protection Readiness and Zero-Trust Architecture in Multi-Cloud Environments',
    summary_id:
      'Diskusi teknis Sesi 3 menyoroti tata kelola residensi data nasional, enkripsi lintas cloud, dan ketahanan operasional sektor perbankan serta layanan publik.',
    summary_en:
      'Session 3 technical briefing highlights national data residency governance, cross-cloud encryption, and operational resilience across banking and public services.',
    content_id:
      'Implementasi UU Perlindungan Data Pribadi menuntut organisasi di Indonesia memperkuat tata kelola data dan keamanan infrastruktur cloud secara menyeluruh. CLOUDX 2026 menghadirkan sesi khusus Cybersecurity & Data Protection untuk membahas kerangka kerja Zero Trust, audit keamanan berkala, dan kolaborasi respons insiden antara operator cloud dan institusi nasional.',
    content_en:
      'Indonesia’s Personal Data Protection framework requires enterprises and public agencies to elevate cloud security governance and resilience. CLOUDX 2026 features a dedicated Cybersecurity & Data Protection session exploring Zero-Trust deployment blueprints, continuous compliance auditing, and incident-response coordination across cloud operators and national institutions.',
  },
];

const DEFAULT_SETTINGS: EventSettings = {
  id: 1,
  event_name: 'CLOUDX 2026',
  tagline: "Powering Indonesia's Digital Future",
  subtitle: 'National Conference & Industry Exhibition',
  theme:
    'Accelerating Digital Infrastructure, Cloud Innovation, and Sustainable Data Center Development in Indonesia',
  event_date: '2026-12-19',
  event_date_display_id: '19 Desember 2026',
  event_date_display_en: 'December 19, 2026',
  event_time: '08.00–17.00 WIB',
  venue_name: 'Jakarta International Convention Center (JICC)',
  venue_address:
    'Jl. Gatot Subroto, Gelora, Tanah Abang, Jakarta Pusat 10270, Indonesia',
  event_format: 'Offline',
  max_capacity: 500,
  target_exhibitors: 20,
  organizer: 'CLOUDX Event Committee',
  category: 'National Conference & Industry Exhibition',
  description_id:
    'CLOUDX 2026 adalah konferensi nasional dan pameran industri terkemuka yang mempertemukan pemerintah, investor, penyedia layanan cloud, pengelola data center, akademisi, dan profesional teknologi untuk mengakselerasi masa depan infrastruktur digital Indonesia.',
  description_en:
    'CLOUDX 2026 is a flagship national conference and industry exhibition uniting government leaders, institutional investors, cloud providers, data center operators, academics, and engineering leaders to accelerate Indonesia’s digital infrastructure.',
  contact_email: 'secretariat@cloudx2026.id',
  contact_phone: '+62 21 5088 2026',
};

const SEED_SPEAKERS: Omit<Speaker, 'id'>[] = [
  {
    full_name: 'Dr. Ir. Hendra Wijaya, M.Sc.',
    title: 'Direktur Jenderal Strategi Infrastruktur Digital (Profil Fiktif)',
    organization: 'Direktorat Infrastruktur Digital Nusantara (Institusi Simulasi)',
    category: 'Government Representative',
    topic: "Keynote Speech: Indonesia's Digital Infrastructure Outlook",
    bio_id:
      'Profil pembicara simulasi. Berpengalaman lebih dari 22 tahun dalam perumusan kebijakan konektivitas nasional, tata kelola pusat data pemerintah, serta percepatan regulasi investasi infrastruktur digital di kawasan Asia Tenggara.',
    bio_en:
      'Simulated speaker profile. Brings over 22 years of experience in national connectivity policy, sovereign data center governance, and regulatory acceleration for digital infrastructure investment across Southeast Asia.',
    photo_url: '/src/assets/images/speaker_govt_exec_1796016270689.jpg',
    is_keynote: true,
    sort_order: 1,
  },
  {
    full_name: 'Ratna Kusumawardhani, MBA',
    title: 'Chief Executive Officer (Profil Fiktif)',
    organization: 'Nusantara Hyperscale Data Centers (Perusahaan Simulasi)',
    category: 'Data Center Industry Executive',
    topic: 'Session 1: Data Center Investment & Development',
    bio_id:
      'Profil pembicara simulasi. Memimpin ekspansi fasilitas data center berkapasitas lebih dari 180 MW di koridor Jakarta, Cikarang, dan Batam dengan fokus pada kemitraan modal global dan standar keandalan Tier-4.',
    bio_en:
      'Simulated speaker profile. Leads over 180 MW of hyperscale data center expansion across Jakarta, Cikarang, and Batam with a focus on institutional capital partnerships and Tier-4 reliability standards.',
    photo_url: '/src/assets/images/speaker_dc_exec_1796016272076.jpg',
    is_keynote: true,
    sort_order: 2,
  },
  {
    full_name: 'Budi Santoso Pratama',
    title: 'VP of Cloud & AI Infrastructure (Profil Fiktif)',
    organization: 'Garuda Sovereign Cloud Technologies (Perusahaan Simulasi)',
    category: 'Cloud Technology Expert',
    topic: 'Session 2: Cloud Computing & AI Infrastructure',
    bio_id:
      'Profil pembicara simulasi. Arsitek sistem cloud berskala enterprise yang merancang klaster komputasi GPU berdensitas tinggi, platform hybrid cloud nasional, serta migrasi sistem misi kritis sektor keuangan dan manufaktur.',
    bio_en:
      'Simulated speaker profile. Enterprise cloud systems architect specializing in high-density GPU clusters, national hybrid cloud fabrics, and mission-critical migrations for banking and industrial enterprises.',
    photo_url: '/src/assets/images/speaker_cloud_expert_1796016272942.jpg',
    is_keynote: true,
    sort_order: 3,
  },
  {
    full_name: 'Nadia Larasati, Ph.D.',
    title: 'Principal Director of Sustainable Infrastructure (Profil Fiktif)',
    organization: 'Archipelago Green Grid Institute (Institusi Simulasi)',
    category: 'Digital Infrastructure Specialist',
    topic: 'Session 4: Green Data Center & Sustainability',
    bio_id:
      'Profil pembicara simulasi. Peneliti dan praktisi rekayasa energi bersih untuk fasilitas data center tropis, dengan keahlian pada optimasi PUE, direct-to-chip liquid cooling, dan integrasi energi panas bumi.',
    bio_en:
      'Simulated speaker profile. Clean-energy engineering specialist for tropical data center campuses, specializing in PUE optimization, direct-to-chip liquid cooling, and geothermal renewable power integration.',
    photo_url: '/src/assets/images/speaker_infra_specialist_1796016273674.jpg',
    is_keynote: true,
    sort_order: 4,
  },
  {
    full_name: 'Arif Rachman Hakim, CISSP',
    title: 'Chief Information Security Officer (Profil Fiktif)',
    organization: 'Sentra Siber Nusantara (Perusahaan Simulasi)',
    category: 'Cloud Technology Expert',
    topic: 'Session 3: Cybersecurity & Data Protection',
    bio_id:
      'Profil pembicara simulasi. Spesialis keamanan cloud dan kepatuhan Perlindungan Data Pribadi (PDP) yang mendampingi lebih dari 40 institusi finansial dan operator infrastruktur vital dalam penerapan arsitektur Zero Trust.',
    bio_en:
      'Simulated speaker profile. Cloud security and Personal Data Protection compliance executive advising over 40 financial institutions and critical infrastructure operators on Zero-Trust enterprise architectures.',
    photo_url: '',
    is_keynote: false,
    sort_order: 5,
  },
  {
    full_name: 'Dimas Prakoso, M.Eng.',
    title: 'Head of National Interconnection (Profil Fiktif)',
    organization: 'Jakarta Exchange & Fiber Consortium (Institusi Simulasi)',
    category: 'Digital Infrastructure Specialist',
    topic: 'Panel Discussion: The Future of Data Center Industry in Indonesia',
    bio_id:
      'Profil pembicara simulasi. Memimpin pengembangan jaringan kabel serat optik lintas pulau, titik pertukaran trafik internet (IXP), dan konektivitas sub-milidetik untuk ekosistem cloud regional Indonesia.',
    bio_en:
      'Simulated speaker profile. Oversees inter-island fiber backbone development, internet exchange points (IXP), and sub-millisecond regional interconnection across Indonesia’s cloud ecosystem.',
    photo_url: '',
    is_keynote: false,
    sort_order: 6,
  },
];

const SEED_SPONSORS: Omit<Sponsor, 'id'>[] = [
  {
    name: 'Nusantara Hyperscale (Simulated)',
    tier: 'Main Sponsor',
    description: 'Tier-4 Hyperscale Data Center Campus Operator — Jakarta & Batam',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 1,
  },
  {
    name: 'Garuda Sovereign Cloud (Simulated)',
    tier: 'Main Sponsor',
    description: 'Enterprise Multi-Zone Cloud & AI Compute Platform',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 2,
  },
  {
    name: 'Archipelago Grid Energy (Simulated)',
    tier: 'Main Sponsor',
    description: 'Clean Power & Sustainable Thermal Cooling Systems',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 3,
  },
  {
    name: 'Sentra Siber Nusantara (Simulated)',
    tier: 'Supporting Sponsor',
    description: 'Zero-Trust Cloud Security & Data Protection Suite',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 4,
  },
  {
    name: 'Jakarta IX Fiber (Simulated)',
    tier: 'Supporting Sponsor',
    description: 'High-Capacity Subsea & Metro Optical Interconnect',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 5,
  },
  {
    name: 'Merdeka Server Systems (Simulated)',
    tier: 'Supporting Sponsor',
    description: 'AI Rack Infrastructure & Modular Edge Hardware',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 6,
  },
  {
    name: 'InfraTech Indonesia Journal (Simulated)',
    tier: 'Media Partner',
    description: 'National Digital Infrastructure & Enterprise Tech Publication',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 7,
  },
  {
    name: 'Jakarta Cloud Review (Simulated)',
    tier: 'Media Partner',
    description: 'Cloud Computing, DevOps & Cybersecurity Media Network',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 8,
  },
  {
    name: 'ASEAN Data Center Chronicle (Simulated)',
    tier: 'Media Partner',
    description: 'Regional Data Center Investment & Sustainability Media',
    logo_url: '',
    website_url: 'https://example.com',
    sort_order: 9,
  },
];

const SEED_EXHIBITORS: Omit<Exhibitor, 'id'>[] = [
  { company_name: 'Nusantara Hyperscale DC (Simulasi)', category: 'Data Center Provider', booth_number: 'A01', description: 'Kampus data center Tier-4 berkapasitas 120 MW di koridor Bekasi–Karawang.', logo_url: '', website_url: '', sort_order: 1 },
  { company_name: 'Batam Digital Vault (Simulasi)', category: 'Data Center Provider', booth_number: 'A02', description: 'Fasilitas kolokasi lintas batas berlatensi rendah untuk regional ASEAN.', logo_url: '', website_url: '', sort_order: 2 },
  { company_name: 'Java Edge Facilities (Simulasi)', category: 'Data Center Provider', booth_number: 'A03', description: 'Jaringan edge data center modular di Jakarta, Surabaya, dan Bandung.', logo_url: '', website_url: '', sort_order: 3 },
  { company_name: 'Sovereign Core Data Center (Simulasi)', category: 'Data Center Provider', booth_number: 'A04', description: 'Pusat data terverifikasi kepatuhan sektor keuangan dan layanan publik.', logo_url: '', website_url: '', sort_order: 4 },
  { company_name: 'Garuda Sovereign Cloud (Simulasi)', category: 'Cloud Service Provider', booth_number: 'B01', description: 'Platform IaaS, Kubernetes terkelola, dan klaster akselerator AI lokal.', logo_url: '', website_url: '', sort_order: 5 },
  { company_name: 'Awan Nusantara Enterprise (Simulasi)', category: 'Cloud Service Provider', booth_number: 'B02', description: 'Solusi hybrid cloud dan pemulihan bencana otomatis lintas zona.', logo_url: '', website_url: '', sort_order: 6 },
  { company_name: 'Khatulistiwa Cloud Fabric (Simulasi)', category: 'Cloud Service Provider', booth_number: 'B03', description: 'Platform komputasi awan terdistribusi untuk manufaktur dan logistik.', logo_url: '', website_url: '', sort_order: 7 },
  { company_name: 'Meridian AI Compute (Simulasi)', category: 'Cloud Service Provider', booth_number: 'B04', description: 'Layanan GPU-as-a-Service untuk pelatihan model AI skala industri.', logo_url: '', website_url: '', sort_order: 8 },
  { company_name: 'Sentra Siber Nusantara (Simulasi)', category: 'Cybersecurity Company', booth_number: 'C01', description: 'Managed SOC 24/7, proteksi DDoS terabit, dan arsitektur Zero Trust.', logo_url: '', website_url: '', sort_order: 9 },
  { company_name: 'Perisai Data Compliance (Simulasi)', category: 'Cybersecurity Company', booth_number: 'C02', description: 'Automasi audit kepatuhan UU PDP, ISO 27001, dan enkripsi kunci mandiri.', logo_url: '', website_url: '', sort_order: 10 },
  { company_name: 'Kripta Cloud Defense (Simulasi)', category: 'Cybersecurity Company', booth_number: 'C03', description: 'Keamanan workload container, posture management, dan deteksi ancaman cloud.', logo_url: '', website_url: '', sort_order: 11 },
  { company_name: 'Arka Identity Systems (Simulasi)', category: 'Cybersecurity Company', booth_number: 'C04', description: 'Manajemen identitas istimewa (PAM) dan autentikasi berbasis hardware.', logo_url: '', website_url: '', sort_order: 12 },
  { company_name: 'Jakarta IX Fiber Consortium (Simulasi)', category: 'Network Infrastructure', booth_number: 'D01', description: 'Interkoneksi metro 400G dan titik pertukaran trafik internet nasional.', logo_url: '', website_url: '', sort_order: 13 },
  { company_name: 'Samudra Subsea Cable Corp (Simulasi)', category: 'Network Infrastructure', booth_number: 'D02', description: 'Kabel komunikasi bawah laut menghubungkan Jakarta, Singapura, dan Makassar.', logo_url: '', website_url: '', sort_order: 14 },
  { company_name: 'Optika Backbone Indonesia (Simulasi)', category: 'Network Infrastructure', booth_number: 'D03', description: 'Sistem DWDM dan konektivitas langsung (Direct Connect) ke multi-cloud.', logo_url: '', website_url: '', sort_order: 15 },
  { company_name: 'Bintang Telco Interconnect (Simulasi)', category: 'Network Infrastructure', booth_number: 'D04', description: 'SD-WAN enterprise dan jaringan privat 5G untuk kawasan industri.', logo_url: '', website_url: '', sort_order: 16 },
  { company_name: 'Archipelago Thermal Cooling (Simulasi)', category: 'Technology Solutions', booth_number: 'E01', description: 'Teknologi direct-to-chip liquid cooling dan chiller efisiensi tinggi.', logo_url: '', website_url: '', sort_order: 17 },
  { company_name: 'Merdeka Server & Rack Co. (Simulasi)', category: 'Technology Solutions', booth_number: 'E02', description: 'Rak server densitas tinggi, smart PDU, dan sistem DCIM real-time.', logo_url: '', website_url: '', sort_order: 18 },
  { company_name: 'Surya Power Continuity (Simulasi)', category: 'Technology Solutions', booth_number: 'E03', description: 'UPS modular berbasis baterai litium dan integrasi energi terbarukan.', logo_url: '', website_url: '', sort_order: 19 },
  { company_name: 'Cakrawala Digital Twin (Simulasi)', category: 'Technology Solutions', booth_number: 'E04', description: 'Simulasi aliran udara CFD dan pemantauan karbon fasilitas data center.', logo_url: '', website_url: '', sort_order: 20 },
];

const SEED_REGISTRATIONS: Omit<Registration, 'id' | 'created_at'>[] = [
  { registration_code: 'CLX26-1001-IDN', full_name: 'Rizky Pratama Putra', email: 'rizky.pratama@example.id', whatsapp: '+6281290112201', institution: 'Institut Teknologi Bandung', job_position: 'Mahasiswa Teknik Informatika', participant_category: 'Student', country: 'Indonesia', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
  { registration_code: 'CLX26-1002-IDN', full_name: 'Siti Aisyah Rahmawati', email: 'siti.aisyah@example.id', whatsapp: '+6281388224402', institution: 'Universitas Indonesia', job_position: 'Dosen Sistem Terdistribusi', participant_category: 'Academic', country: 'Indonesia', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
  { registration_code: 'CLX26-1003-IDN', full_name: 'Andi Kurniawan', email: 'andi.kurniawan@example.id', whatsapp: '+6281199335503', institution: 'PT Bank Digital Nusantara', job_position: 'Head of Cloud Infrastructure', participant_category: 'Professional', country: 'Indonesia', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
  { registration_code: 'CLX26-1004-IDN', full_name: 'Dewi Anggraini', email: 'dewi.anggraini@example.id', whatsapp: '+6281577446604', institution: 'PT Infrastruktur Mandiri', job_position: 'Managing Director', participant_category: 'Business Owner', country: 'Indonesia', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
  { registration_code: 'CLX26-1005-IDN', full_name: 'Fajar Nugroho', email: 'fajar.nugroho@example.id', whatsapp: '+6281666557705', institution: 'Badan Pengembangan Infrastruktur Digital', job_position: 'Analis Kebijakan Utama', participant_category: 'Government Representative', country: 'Indonesia', registration_type: 'Conference Only', status: 'Confirmed' },
  { registration_code: 'CLX26-1006-IDN', full_name: 'Kevin Wijaya', email: 'kevin.wijaya@example.id', whatsapp: '+6281755668806', institution: 'Universitas Gadjah Mada', job_position: 'Mahasiswa Ilmu Komputer', participant_category: 'Student', country: 'Indonesia', registration_type: 'Conference Only', status: 'Confirmed' },
  { registration_code: 'CLX26-1007-IDN', full_name: 'Putri Maharani', email: 'putri.maharani@example.id', whatsapp: '+6281844779907', institution: 'PT Telekomunikasi Korporat', job_position: 'Senior Network Engineer', participant_category: 'Professional', country: 'Indonesia', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
  { registration_code: 'CLX26-1008-SGP', full_name: 'Daniel Tan Wei Ming', email: 'daniel.tan@example.sg', whatsapp: '+6591234508', institution: 'AsiaPac Infrastructure Partners', job_position: 'VP Digital Investments', participant_category: 'Business Owner', country: 'Singapore', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
  { registration_code: 'CLX26-1009-IDN', full_name: 'Bagus Setiawan', email: 'bagus.setiawan@example.id', whatsapp: '+6281933881109', institution: 'PT FinTech Solusi Cepat', job_position: 'Principal DevOps Architect', participant_category: 'Professional', country: 'Indonesia', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
  { registration_code: 'CLX26-1010-IDN', full_name: 'Nabila Khairunnisa', email: 'nabila.khairunnisa@example.id', whatsapp: '+6281222992210', institution: 'Institut Teknologi Sepuluh Nopember', job_position: 'Mahasiswa Sistem Informasi', participant_category: 'Student', country: 'Indonesia', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
  { registration_code: 'CLX26-1011-IDN', full_name: 'Yusuf Maulana', email: 'yusuf.maulana@example.id', whatsapp: '+6281311003311', institution: 'Komunitas Cloud Jakarta', job_position: 'Independent Systems Consultant', participant_category: 'General Public', country: 'Indonesia', registration_type: 'Conference Only', status: 'Confirmed' },
  { registration_code: 'CLX26-1012-IDN', full_name: 'Hana Permata Sari', email: 'hana.permata@example.id', whatsapp: '+6281299004412', institution: 'PT Energi Hijau Sentosa', job_position: 'Sustainability Lead', participant_category: 'Professional', country: 'Indonesia', registration_type: 'Conference + Exhibition', status: 'Confirmed' },
];

export interface AdminUserRecord {
  id: string;
  email: string;
  full_name: string;
  password_hash: string;
  role: string;
  created_at: string;
}

export interface SeedSpeakerRef {
  id: string;
  full_name: string;
  title: string;
  organization: string;
  photo_url: string;
  bio_id: string;
}

function makePerformerFromSpeaker(
  speaker: SeedSpeakerRef | null,
  role: string,
  fallback: {
    name: string;
    title: string;
    organization: string;
    bio?: string;
    photo_url?: string;
  }
): AgendaPerformer {
  if (speaker) {
    return {
      id: crypto.randomUUID(),
      speaker_id: speaker.id,
      name: speaker.full_name,
      role,
      title: speaker.title,
      organization: speaker.organization,
      photo_url: speaker.photo_url || '',
      bio: speaker.bio_id || '',
    };
  }
  return {
    id: crypto.randomUUID(),
    speaker_id: null,
    name: fallback.name,
    role,
    title: fallback.title,
    organization: fallback.organization,
    photo_url: fallback.photo_url || '',
    bio: fallback.bio || '',
  };
}

function parsePerformersJson(raw: unknown): AgendaPerformer[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => {
      const p = (item || {}) as Partial<AgendaPerformer>;
      return {
        id: String(p.id || crypto.randomUUID()),
        speaker_id: p.speaker_id ? String(p.speaker_id) : null,
        name: String(p.name || '').trim(),
        role: String(p.role || 'Pembicara').trim(),
        title: String(p.title || '').trim(),
        organization: String(p.organization || '').trim(),
        photo_url: String(p.photo_url || '').trim(),
        bio: String(p.bio || '').trim(),
      };
    }).filter((p) => p.name.length > 0);
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return parsePerformersJson(parsed);
    } catch {
      return [];
    }
  }
  return [];
}

interface RawAgendaRow {
  id: string;
  time_slot: string;
  title: string;
  description_id: string;
  description_en: string;
  session_detail_id?: string | null;
  session_detail_en?: string | null;
  location_room?: string | null;
  speaker_id: string | null;
  speaker_name: string;
  performers_json?: string | null;
  performers?: AgendaPerformer[] | null;
  category: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

function mapAgendaRow(row: RawAgendaRow): AgendaItem {
  const performers = parsePerformersJson(
    row.performers !== undefined && row.performers !== null
      ? row.performers
      : row.performers_json
  );
  const derivedSpeakerName =
    row.speaker_name?.trim() ||
    (performers.length > 0 ? performers.map((p) => p.name).join(', ') : '');

  return {
    id: row.id,
    time_slot: row.time_slot,
    title: row.title,
    description_id: row.description_id,
    description_en: row.description_en,
    session_detail_id: row.session_detail_id || '',
    session_detail_en: row.session_detail_en || '',
    location_room: row.location_room || 'Plenary Hall · JICC',
    speaker_id: row.speaker_id ?? null,
    speaker_name: derivedSpeakerName,
    performers,
    category: row.category,
    sort_order: Number(row.sort_order ?? 0),
  };
}

function buildSeedAgendas(existingSpeakers: SeedSpeakerRef[]): Omit<AgendaItem, 'id'>[] {
  const sp = (index: number) => existingSpeakers[index] ?? null;
  return [
    {
      time_slot: '08.00–09.00',
      title: 'Registration & Welcome Coffee',
      description_id:
        'Verifikasi kode registrasi peserta, pengambilan badge delegasi, serta sesi jejaring pagi di area foyer JICC.',
      description_en:
        'Delegate badge verification, check-in desk reception, and morning networking over coffee at the JICC main foyer.',
      session_detail_id:
        'Peserta dapat melakukan pemindaian kode registrasi (CLX26-XXXX) di meja check-in sesuai kategori delegasi, mengambil starter kit konferensi, serta menikmati kopi pagi sebelum pembukaan di Plenary Hall.',
      session_detail_en:
        'Delegates check in with their CLX26 registration code at dedicated category desks, collect conference badges and materials, and network over morning coffee prior to plenary opening.',
      location_room: 'Main Foyer & Registration Desk · JICC',
      speaker_id: null,
      speaker_name: 'CLOUDX Event Committee',
      performers: [
        makePerformerFromSpeaker(null, 'Panitia Penyelenggara', {
          name: 'Tim Registrasi & Sekretariat CLOUDX 2026',
          title: 'Delegate Operations & Hospitality Desk',
          organization: 'CLOUDX Event Committee',
          bio: 'Tim operasional pendaftaran delegasi, verifikasi badge QR, dan layanan informasi peserta CLOUDX 2026.',
        }),
      ],
      category: 'Registration',
      sort_order: 1,
    },
    {
      time_slot: '09.00–09.15',
      title: 'Opening Ceremony',
      description_id:
        'Pembukaan resmi CLOUDX 2026: Lagu Kebangsaan Indonesia Raya, tayangan profil infrastruktur digital nasional, dan seremoni peresmian.',
      description_en:
        'Official opening of CLOUDX 2026 featuring the National Anthem, digital infrastructure showcase film, and ceremonial launch.',
      session_detail_id:
        'Seremoni pembukaan nasional mencakup menyanyikan Indonesia Raya, pemutaran video dokumenter singkat peta pertumbuhan data center Indonesia, serta prosesi pembukaan resmi konferensi dan pameran industri.',
      session_detail_en:
        'The official national opening features the National Anthem, a short documentary highlighting Indonesia’s cloud and data center growth, and the ceremonial launch of the conference and exhibition.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: null,
      speaker_name: 'Master of Ceremony · CLOUDX Event Committee',
      performers: [
        makePerformerFromSpeaker(null, 'MC / Host', {
          name: 'Clara Widyastuti (Profil Simulasi)',
          title: 'Official Conference Master of Ceremony',
          organization: 'CLOUDX Event Committee',
          bio: 'Memandu jalannya rangkaian pembukaan resmi, transisi sesi utama, dan tata acara konferensi nasional CLOUDX 2026.',
        }),
      ],
      category: 'Ceremony',
      sort_order: 2,
    },
    {
      time_slot: '09.15–09.30',
      title: 'Welcome Remarks',
      description_id:
        'Sambutan Ketua Panitia CLOUDX 2026 mengenai visi kolaborasi lintas sektor dalam membangun ekosistem cloud dan data center nasional.',
      description_en:
        'Opening address by the CLOUDX 2026 Chair outlining cross-sector collaboration to strengthen Indonesia’s cloud and data center ecosystem.',
      session_detail_id:
        'Memaparkan latar belakang penyelenggaraan CLOUDX 2026, keterlibatan 20 perusahaan exhibitor industri, serta agenda prioritas kolaborasi antara pemerintah, investor, operator fasilitas, dan akademisi.',
      session_detail_en:
        'Presents the mission behind CLOUDX 2026, highlights the 20 participating industry exhibitors, and frames strategic collaboration goals uniting regulators, investors, operators, and academia.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: null,
      speaker_name: 'Ir. Gunawan Saputra (Ketua Panitia CLOUDX 2026)',
      performers: [
        makePerformerFromSpeaker(null, 'Sambutan Pembuka', {
          name: 'Ir. Gunawan Saputra (Profil Simulasi)',
          title: 'Ketua Panitia Penyelenggara (Conference Chair)',
          organization: 'CLOUDX Event Committee',
          bio: 'Memimpin komite penyelenggara CLOUDX 2026 dalam menyelaraskan program konferensi, pameran teknologi, dan kemitraan ekosistem industri.',
        }),
      ],
      category: 'Ceremony',
      sort_order: 3,
    },
    {
      time_slot: '09.30–10.15',
      title: "Keynote Speech: Indonesia's Digital Infrastructure Outlook",
      description_id:
        'Paparan strategis arah kebijakan infrastruktur digital nasional 2026–2030, insentif investasi data center, dan peta jalan kedaulatan cloud.',
      description_en:
        'Strategic keynote on Indonesia’s 2026–2030 digital infrastructure roadmap, data center investment incentives, and sovereign cloud readiness.',
      session_detail_id:
        'Membahas target kapasitas komputasi nasional 2026–2030, sinkronisasi regulasi izin kawasan data center, konektivitas tulang punggung serat optik antarpulau, serta peluang kemitraan pemerintah-swasta.',
      session_detail_en:
        'Covers Indonesia’s 2026–2030 compute capacity targets, streamlined data center zoning regulations, inter-island optical fiber backbone expansion, and public-private infrastructure partnerships.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: sp(0)?.id ?? null,
      speaker_name: sp(0)?.full_name ?? 'Dr. Ir. Hendra Wijaya, M.Sc.',
      performers: [
        makePerformerFromSpeaker(sp(0), 'Keynote Speaker', {
          name: 'Dr. Ir. Hendra Wijaya, M.Sc.',
          title: 'Direktur Jenderal Strategi Infrastruktur Digital (Profil Fiktif)',
          organization: 'Direktorat Infrastruktur Digital Nusantara (Institusi Simulasi)',
          photo_url: '/src/assets/images/speaker_govt_exec_1796016270689.jpg',
        }),
      ],
      category: 'Keynote',
      sort_order: 4,
    },
    {
      time_slot: '10.15–11.00',
      title: 'Session 1: Data Center Investment & Development',
      description_id:
        'Analisis peluang investasi fasilitas hyperscale & edge di koridor Jabodetabek, Batam, dan kota tier-2 serta strategi pendanaan proyek.',
      description_en:
        'Analysis of hyperscale and edge facility investment across Greater Jakarta, Batam, and emerging corridors alongside project financing models.',
      session_detail_id:
        'Mengulas tren permintaan kapasitas megawatt (MW), kesiapan lahan dan pasokan listrik industri, struktur pembiayaan infrastruktur jangka panjang, serta percepatan waktu bangun fasilitas Tier-3 dan Tier-4.',
      session_detail_en:
        'Examines megawatt (MW) capacity demand trajectories, industrial land and power readiness, long-term infrastructure financing models, and accelerated Tier-3/Tier-4 campus delivery.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: sp(1)?.id ?? null,
      speaker_name: sp(1)?.full_name ?? 'Ratna Kusumawardhani, MBA',
      performers: [
        makePerformerFromSpeaker(sp(1), 'Pembicara Utama', {
          name: 'Ratna Kusumawardhani, MBA',
          title: 'Chief Executive Officer (Profil Fiktif)',
          organization: 'Nusantara Hyperscale Data Centers (Perusahaan Simulasi)',
          photo_url: '/src/assets/images/speaker_dc_exec_1796016272076.jpg',
        }),
      ],
      category: 'Conference Session',
      sort_order: 5,
    },
    {
      time_slot: '11.00–11.15',
      title: 'Coffee Break',
      description_id:
        'Rehat kopi sekaligus kunjungan awal ke 20 booth pameran industri CLOUDX Exhibition Hall.',
      description_en:
        'Mid-morning refreshments and guided early visit to the 20 industry pavilions at the CLOUDX Exhibition Hall.',
      session_detail_id:
        'Kesempatan bagi seluruh delegasi untuk berdiskusi santai, bertukar kartu nama, serta meninjau demonstrasi solusi perangkat keras dan cloud dari 20 perusahaan exhibitor (Booth A01–E04).',
      session_detail_en:
        'Delegates enjoy refreshments while exploring live hardware, cooling, network, and cloud showcases across 20 exhibitor pavilions (Booths A01–E04).',
      location_room: 'Exhibition Hall A & B · JICC',
      speaker_id: null,
      speaker_name: '20 Exhibitor Pavilions · CLOUDX Exhibition',
      performers: [
        makePerformerFromSpeaker(null, 'Host Pameran', {
          name: 'CLOUDX Industry Exhibitors (Booth A01–E04)',
          title: '20 Perusahaan Teknologi Cloud & Data Center',
          organization: 'CLOUDX Exhibition Floor',
          bio: 'Sesi kunjungan terbuka ke 5 zona pameran: Data Center Provider, Cloud Service, Cybersecurity, Network Infrastructure, dan Technology Solutions.',
        }),
      ],
      category: 'Networking',
      sort_order: 6,
    },
    {
      time_slot: '11.15–12.00',
      title: 'Session 2: Cloud Computing & AI Infrastructure',
      description_id:
        'Arsitektur klaster GPU berdensitas tinggi, transformasi hybrid cloud enterprise, dan optimasi latensi untuk beban kerja AI generasi baru.',
      description_en:
        'High-density GPU cluster design, enterprise hybrid cloud modernization, and low-latency architectures for next-generation AI workloads.',
      session_detail_id:
        'Bedah arsitektur komputasi AI skala enterprise: desain rak berdensitas daya tinggi (>40 kW/rack), jaringan InfiniBand/Ethernet berlatensi mikrodetik, dan strategi orkestrasi multi-cloud bagi korporasi Indonesia.',
      session_detail_en:
        'Deep dive into enterprise AI compute architectures: high-density rack power design (>40 kW/rack), ultra-low-latency optical fabrics, and sovereign hybrid-cloud orchestration.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: sp(2)?.id ?? null,
      speaker_name: sp(2)?.full_name ?? 'Budi Santoso Pratama',
      performers: [
        makePerformerFromSpeaker(sp(2), 'Pembicara Utama', {
          name: 'Budi Santoso Pratama',
          title: 'VP of Cloud & AI Infrastructure (Profil Fiktif)',
          organization: 'Garuda Sovereign Cloud Technologies (Perusahaan Simulasi)',
          photo_url: '/src/assets/images/speaker_cloud_expert_1796016272942.jpg',
        }),
      ],
      category: 'Conference Session',
      sort_order: 7,
    },
    {
      time_slot: '12.00–13.00',
      title: 'Lunch & Networking',
      description_id:
        'Jamuan makan siang delegasi, sesi temu bisnis (business matching), dan tur interaktif area pameran teknologi.',
      description_en:
        'Executive networking lunch, curated business-matching tables, and interactive showcase across the technology exhibition floor.',
      session_detail_id:
        'Makan siang bersama seluruh delegasi konferensi, pembicara, sponsor, dan exhibitor disertai meja business matching terkurasi bagi investor dan penyedia solusi infrastruktur digital.',
      session_detail_en:
        'Full delegate lunch bringing together speakers, sponsors, investors, and enterprise buyers with curated business-matching tables adjacent to the exhibition floor.',
      location_room: 'Plenary Dining & Exhibition Hall · JICC',
      speaker_id: null,
      speaker_name: 'Executive Business Matching Desk',
      performers: [
        makePerformerFromSpeaker(null, 'Fasilitator Jejaring', {
          name: 'Tim Kemitraan & Business Matching CLOUDX',
          title: 'Investor & Enterprise Networking Lounge',
          organization: 'CLOUDX Event Committee',
          bio: 'Memfasilitasi pertemuan terkurasi antara investor infrastruktur, operator data center, penyedia layanan cloud, dan calon klien enterprise.',
        }),
      ],
      category: 'Networking',
      sort_order: 8,
    },
    {
      time_slot: '13.00–14.00',
      title: 'Session 3: Cybersecurity & Data Protection',
      description_id:
        'Strategi kepatuhan UU Perlindungan Data Pribadi, penerapan Zero Trust di lingkungan multi-cloud, dan ketahanan siber sektor kritikal.',
      description_en:
        'Personal Data Protection compliance frameworks, Zero-Trust controls across multi-cloud topologies, and cyber resilience for critical sectors.',
      session_detail_id:
        'Fokus pada kesiapan audit kepatuhan UU PDP, manajemen enkripsi kunci mandiri (BYOK/HYOK), segmentasi jaringan Zero Trust untuk workload cloud, serta simulasi respons insiden siber pada infrastruktur vital.',
      session_detail_en:
        'Focuses on Indonesia’s PDP Law compliance audits, customer-managed key encryption (BYOK/HYOK), Zero-Trust cloud micro-segmentation, and cyber incident readiness for critical infrastructure.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: sp(4)?.id ?? null,
      speaker_name: sp(4)?.full_name ?? 'Arif Rachman Hakim, CISSP',
      performers: [
        makePerformerFromSpeaker(sp(4), 'Pembicara Utama', {
          name: 'Arif Rachman Hakim, CISSP',
          title: 'Chief Information Security Officer (Profil Fiktif)',
          organization: 'Sentra Siber Nusantara (Perusahaan Simulasi)',
        }),
      ],
      category: 'Conference Session',
      sort_order: 9,
    },
    {
      time_slot: '14.00–15.00',
      title: 'Panel Discussion: The Future of Data Center Industry in Indonesia',
      description_id:
        'Diskusi panel lintas pemangku kepentingan membahas interkoneksi nasional, kesiapan talenta teknik, dan daya saing Indonesia sebagai hub digital ASEAN.',
      description_en:
        'Cross-stakeholder panel examining national interconnection, engineering talent pipelines, and Indonesia’s competitiveness as ASEAN’s digital hub.',
      session_detail_id:
        'Diskusi panel interaktif menghadirkan tiga perspektif kunci — operator hyperscale, arsitek cloud & AI, dan konsorsium interkoneksi serat optik — membahas tantangan pasokan daya, efisiensi regulasi, dan posisi strategis Indonesia di ASEAN.',
      session_detail_en:
        'Interactive multi-stakeholder panel uniting hyperscale operators, AI cloud architects, and fiber interconnection leaders to debate power readiness, talent pipelines, and Indonesia’s ASEAN hub positioning.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: sp(5)?.id ?? null,
      speaker_name: 'Ratna Kusumawardhani, Budi Santoso Pratama & Dimas Prakoso',
      performers: [
        makePerformerFromSpeaker(sp(1), 'Panelis', {
          name: 'Ratna Kusumawardhani, MBA',
          title: 'Chief Executive Officer (Profil Fiktif)',
          organization: 'Nusantara Hyperscale Data Centers (Perusahaan Simulasi)',
          photo_url: '/src/assets/images/speaker_dc_exec_1796016272076.jpg',
        }),
        makePerformerFromSpeaker(sp(2), 'Panelis', {
          name: 'Budi Santoso Pratama',
          title: 'VP of Cloud & AI Infrastructure (Profil Fiktif)',
          organization: 'Garuda Sovereign Cloud Technologies (Perusahaan Simulasi)',
          photo_url: '/src/assets/images/speaker_cloud_expert_1796016272942.jpg',
        }),
        makePerformerFromSpeaker(sp(5), 'Panelis', {
          name: 'Dimas Prakoso, M.Eng.',
          title: 'Head of National Interconnection (Profil Fiktif)',
          organization: 'Jakarta Exchange & Fiber Consortium (Institusi Simulasi)',
        }),
        makePerformerFromSpeaker(null, 'Moderator', {
          name: 'dr. Eng. Maya Paramitha (Profil Simulasi)',
          title: 'Senior Digital Infrastructure Analyst',
          organization: 'InfraTech Indonesia Journal (Media Partner Simulasi)',
          bio: 'Memoderasi diskusi panel eksekutif dan merangkum rekomendasi kebijakan serta kebutuhan teknis industri.',
        }),
      ],
      category: 'Panel Discussion',
      sort_order: 10,
    },
    {
      time_slot: '15.00–15.15',
      title: 'Coffee Break',
      description_id:
        'Rehat sore dan kesempatan demo solusi langsung bersama para exhibitor penyedia teknologi cloud dan keamanan siber.',
      description_en:
        'Afternoon coffee break with live technical demonstrations hosted by cloud, network, and cybersecurity exhibitors.',
      session_detail_id:
        'Sesi rehat sore sekaligus kesempatan terakhir menjelajahi demo langsung pendinginan cair (liquid cooling), sistem pemantauan DCIM, serta konsultasi arsitektur keamanan cloud di area pameran.',
      session_detail_en:
        'Afternoon refreshments paired with final live floor demos covering liquid cooling hardware, real-time DCIM telemetry, and cloud security architecture clinics.',
      location_room: 'Exhibition Hall A & B · JICC',
      speaker_id: null,
      speaker_name: 'Exhibition Hall A & B · Live Tech Demos',
      performers: [
        makePerformerFromSpeaker(null, 'Demo Solusi', {
          name: 'Exhibitor Engineering Teams (Zona C, D & E)',
          title: 'Cybersecurity, Network & Green Cooling Live Showcase',
          organization: 'CLOUDX Exhibition Floor',
          bio: 'Demonstrasi teknis langsung oleh tim engineer exhibitor untuk delegasi dan profesional IT.',
        }),
      ],
      category: 'Networking',
      sort_order: 11,
    },
    {
      time_slot: '15.15–16.00',
      title: 'Session 4: Green Data Center & Sustainability',
      description_id:
        'Inovasi efisiensi energi (PUE), teknologi pendinginan cair (liquid cooling), serta integrasi pasokan energi terbarukan untuk pusat data berkelanjutan.',
      description_en:
        'PUE optimization breakthroughs, liquid cooling deployments, and renewable energy sourcing for sustainable tropical data centers.',
      session_detail_id:
        'Menyajikan studi kasus pencapaian PUE < 1.35 di iklim tropis Indonesia, perbandingan air cooling vs direct-to-chip liquid cooling, skema sertifikat energi terbarukan (REC), dan pelaporan emisi karbon.',
      session_detail_en:
        'Presents engineering case studies achieving PUE < 1.35 in tropical climates, air vs. direct-to-chip liquid cooling trade-offs, renewable energy certificates (RECs), and carbon reporting standards.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: sp(3)?.id ?? null,
      speaker_name: sp(3)?.full_name ?? 'Nadia Larasati, Ph.D.',
      performers: [
        makePerformerFromSpeaker(sp(3), 'Pembicara Utama', {
          name: 'Nadia Larasati, Ph.D.',
          title: 'Principal Director of Sustainable Infrastructure (Profil Fiktif)',
          organization: 'Archipelago Green Grid Institute (Institusi Simulasi)',
          photo_url: '/src/assets/images/speaker_infra_specialist_1796016273674.jpg',
        }),
      ],
      category: 'Conference Session',
      sort_order: 12,
    },
    {
      time_slot: '16.00–16.30',
      title: 'Interactive Q&A',
      description_id:
        'Forum tanya jawab terbuka bersama para pembicara dan panelis terkait peluang investasi, standar teknis, serta kolaborasi riset kampus-industri.',
      description_en:
        'Open floor Q&A with keynote speakers and panelists covering investment pathways, engineering standards, and university-industry collaboration.',
      session_detail_id:
        'Peserta dari kalangan profesional, investor, regulator, hingga mahasiswa dapat mengajukan pertanyaan langsung kepada seluruh narasumber mengenai peta jalan infrastruktur digital dan implementasi teknis di lapangan.',
      session_detail_en:
        'Open dialogue allowing professionals, investors, policymakers, and students to engage speakers directly on deployment challenges, investment models, and academic-industry research.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: null,
      speaker_name: 'Seluruh Pembicara & Moderator',
      performers: [
        makePerformerFromSpeaker(sp(0), 'Narasumber Q&A', {
          name: 'Dr. Ir. Hendra Wijaya, M.Sc.',
          title: 'Direktur Jenderal Strategi Infrastruktur Digital (Profil Fiktif)',
          organization: 'Direktorat Infrastruktur Digital Nusantara (Institusi Simulasi)',
          photo_url: '/src/assets/images/speaker_govt_exec_1796016270689.jpg',
        }),
        makePerformerFromSpeaker(sp(3), 'Narasumber Q&A', {
          name: 'Nadia Larasati, Ph.D.',
          title: 'Principal Director of Sustainable Infrastructure (Profil Fiktif)',
          organization: 'Archipelago Green Grid Institute (Institusi Simulasi)',
          photo_url: '/src/assets/images/speaker_infra_specialist_1796016273674.jpg',
        }),
        makePerformerFromSpeaker(sp(4), 'Narasumber Q&A', {
          name: 'Arif Rachman Hakim, CISSP',
          title: 'Chief Information Security Officer (Profil Fiktif)',
          organization: 'Sentra Siber Nusantara (Perusahaan Simulasi)',
        }),
      ],
      category: 'Interactive Session',
      sort_order: 13,
    },
    {
      time_slot: '16.30–17.00',
      title: 'Closing Ceremony',
      description_id:
        'Pembacaan rekomendasi strategis CLOUDX 2026, penyerahan apresiasi mitra & exhibitor, sesi foto bersama, dan penutupan resmi.',
      description_en:
        'Presentation of CLOUDX 2026 strategic communique, sponsor and exhibitor appreciation, official group photography, and closing remarks.',
      session_detail_id:
        'Merangkum poin-poin utama hasil konferensi ke dalam dokumen rekomendasi CLOUDX 2026, penyerahan plakat apresiasi kepada Main Sponsor dan 20 Exhibitor, serta foto bersama seluruh pembicara dan delegasi.',
      session_detail_en:
        'Summarizes key takeaways into the CLOUDX 2026 Industry Communique, presents appreciation plaques to Main Sponsors and 20 Exhibitors, and concludes with official delegate photography.',
      location_room: 'Plenary Hall · JICC',
      speaker_id: null,
      speaker_name: 'CLOUDX Event Committee',
      performers: [
        makePerformerFromSpeaker(null, 'Penutupan Resmi', {
          name: 'Ir. Gunawan Saputra & CLOUDX Event Committee',
          title: 'Conference Chair & Organizing Committee',
          organization: 'CLOUDX Event Committee',
          bio: 'Penyampaian rangkuman hasil forum dan apresiasi resmi kepada seluruh pembicara, sponsor, exhibitor, dan 500 delegasi CLOUDX 2026.',
        }),
      ],
      category: 'Ceremony',
      sort_order: 14,
    },
  ];
}

function stripEnvQuotes(value?: string): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizeSupabaseUrl(raw?: string): string {
  const cleaned = stripEnvQuotes(raw);
  if (!cleaned) return '';
  try {
    const parsed = new URL(cleaned);
    // If user accidentally pasted Supabase Dashboard URL: https://supabase.com/dashboard/project/<ref>
    if (
      (parsed.hostname === 'supabase.com' || parsed.hostname === 'app.supabase.com') &&
      parsed.pathname.includes('/project/')
    ) {
      const match = parsed.pathname.match(/\/project\/([a-z0-9]+)/i);
      if (match?.[1]) {
        return `https://${match[1]}.supabase.co`;
      }
    }
    // Always use origin only (strips accidental /rest/v1, /auth/v1, trailing slashes, etc.)
    return parsed.origin;
  } catch {
    return cleaned.replace(/\/+$/, '');
  }
}

class CloudxDatabase {
  private mongo: MongoStore | null = null;
  private sqlite: Database.Database | null = null;
  private supabase: SupabaseClient | null = null;
  private supabaseSeedPromise: Promise<void> | null = null;
  private mode: 'mongodb' | 'supabase' | 'sqlite' = 'sqlite';

  constructor() {
    const provider = stripEnvQuotes(process.env.DB_PROVIDER).toLowerCase();
    const mongoUri = stripEnvQuotes(process.env.MONGODB_URI);
    const mongoDbName = stripEnvQuotes(process.env.MONGODB_DB_NAME) || 'cloudx2026';
    const supabaseUrl = normalizeSupabaseUrl(process.env.SUPABASE_URL);
    const supabaseKey = stripEnvQuotes(process.env.SUPABASE_SERVICE_ROLE_KEY);

    const useSupabase =
      Boolean(supabaseUrl && supabaseKey) &&
      (provider === 'supabase' || provider === '' || provider !== 'mongodb');
    const useMongo =
      Boolean(mongoUri) &&
      (provider === 'mongodb' || (!useSupabase && provider !== 'sqlite'));

    if (useSupabase && supabaseUrl && supabaseKey) {
      this.supabase = createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      this.mode = 'supabase';
    } else if (useMongo && mongoUri) {
      this.mongo = new MongoStore(mongoUri, mongoDbName, {
        defaultSettings: DEFAULT_SETTINGS,
        speakers: SEED_SPEAKERS,
        buildAgendas: buildSeedAgendas,
        sponsors: SEED_SPONSORS,
        exhibitors: SEED_EXHIBITORS,
        registrations: SEED_REGISTRATIONS,
      });
      this.mode = 'mongodb';
    } else {
      const dataDir = path.resolve(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const dbPath = path.join(dataDir, 'cloudx2026.db');
      this.sqlite = new Database(dbPath);
      this.sqlite.pragma('journal_mode = WAL');
      this.sqlite.pragma('foreign_keys = ON');
      this.initSqliteSchema();
      this.seedSqliteIfEmpty();
      this.mode = 'sqlite';
    }
  }

  public getMode() {
    return this.mode;
  }

  public getSupabaseClient() {
    return this.supabase;
  }

  private async ensureSupabaseSeeded(): Promise<void> {
    if (!this.supabase) return;
    if (!this.supabaseSeedPromise) {
      this.supabaseSeedPromise = this.seedSupabaseIfEmpty().catch((err) => {
        this.supabaseSeedPromise = null;
        console.error('Supabase initial seed check failed:', err);
      });
    }
    await this.supabaseSeedPromise;
  }

  private async seedSupabaseIfEmpty(): Promise<void> {
    if (!this.supabase) return;

    const { data: settingsRow, error: sErr } = await this.supabase
      .from('event_settings')
      .select('id')
      .eq('id', 1)
      .maybeSingle();
    if (sErr) throw new Error(`event_settings check: ${sErr.message}`);

    if (!settingsRow) {
      const { error } = await this.supabase
        .from('event_settings')
        .upsert({ ...DEFAULT_SETTINGS, id: 1, updated_at: new Date().toISOString() });
      if (error) throw new Error(`event_settings seed: ${error.message}`);
    }

    const { count: speakerCount, error: spCountErr } = await this.supabase
      .from('speakers')
      .select('*', { count: 'exact', head: true });
    if (spCountErr) throw new Error(`speakers count: ${spCountErr.message}`);

    if ((speakerCount ?? 0) === 0) {
      const { error } = await this.supabase
        .from('speakers')
        .insert(SEED_SPEAKERS.map((s) => ({ ...s, id: crypto.randomUUID() })));
      if (error) throw new Error(`speakers seed: ${error.message}`);
    }

    const { count: agendaCount, error: agCountErr } = await this.supabase
      .from('agendas')
      .select('*', { count: 'exact', head: true });
    if (agCountErr) throw new Error(`agendas count: ${agCountErr.message}`);

    if ((agendaCount ?? 0) === 0) {
      const { data: spRows } = await this.supabase
        .from('speakers')
        .select('id, full_name, title, organization, photo_url, bio_id')
        .order('sort_order', { ascending: true });

      const seedAgendas = buildSeedAgendas((spRows || []) as SeedSpeakerRef[]);
      const { error } = await this.supabase
        .from('agendas')
        .insert(seedAgendas.map((a) => ({ ...a, id: crypto.randomUUID() })));
      if (error) throw new Error(`agendas seed: ${error.message}`);
    }

    const { count: sponsorCount, error: sponCountErr } = await this.supabase
      .from('sponsors')
      .select('*', { count: 'exact', head: true });
    if (sponCountErr) throw new Error(`sponsors count: ${sponCountErr.message}`);

    if ((sponsorCount ?? 0) === 0) {
      const { error } = await this.supabase
        .from('sponsors')
        .insert(SEED_SPONSORS.map((sp) => ({ ...sp, id: crypto.randomUUID() })));
      if (error) throw new Error(`sponsors seed: ${error.message}`);
    }

    const { count: exhibitorCount, error: exCountErr } = await this.supabase
      .from('exhibitors')
      .select('*', { count: 'exact', head: true });
    if (exCountErr) throw new Error(`exhibitors count: ${exCountErr.message}`);

    if ((exhibitorCount ?? 0) === 0) {
      const { error } = await this.supabase
        .from('exhibitors')
        .insert(SEED_EXHIBITORS.map((ex) => ({ ...ex, id: crypto.randomUUID() })));
      if (error) throw new Error(`exhibitors seed: ${error.message}`);
    }
  }

  private initSqliteSchema() {
    if (!this.sqlite) return;
    this.sqlite.exec(`
      CREATE TABLE IF NOT EXISTS event_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        event_name TEXT NOT NULL,
        tagline TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        theme TEXT NOT NULL,
        event_date TEXT NOT NULL,
        event_date_display_id TEXT NOT NULL,
        event_date_display_en TEXT NOT NULL,
        event_time TEXT NOT NULL,
        venue_name TEXT NOT NULL,
        venue_address TEXT NOT NULL,
        event_format TEXT NOT NULL,
        max_capacity INTEGER NOT NULL DEFAULT 500,
        target_exhibitors INTEGER NOT NULL DEFAULT 20,
        organizer TEXT NOT NULL,
        category TEXT NOT NULL,
        description_id TEXT NOT NULL,
        description_en TEXT NOT NULL,
        contact_email TEXT NOT NULL,
        contact_phone TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS speakers (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        title TEXT NOT NULL,
        organization TEXT NOT NULL,
        category TEXT NOT NULL,
        topic TEXT NOT NULL,
        bio_id TEXT NOT NULL,
        bio_en TEXT NOT NULL,
        photo_url TEXT NOT NULL DEFAULT '',
        is_keynote INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS agendas (
        id TEXT PRIMARY KEY,
        time_slot TEXT NOT NULL,
        title TEXT NOT NULL,
        description_id TEXT NOT NULL,
        description_en TEXT NOT NULL,
        session_detail_id TEXT NOT NULL DEFAULT '',
        session_detail_en TEXT NOT NULL DEFAULT '',
        location_room TEXT NOT NULL DEFAULT 'Plenary Hall · JICC',
        speaker_id TEXT REFERENCES speakers(id) ON DELETE SET NULL,
        speaker_name TEXT NOT NULL DEFAULT '',
        performers_json TEXT NOT NULL DEFAULT '[]',
        category TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS sponsors (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        tier TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        logo_url TEXT NOT NULL DEFAULT '',
        website_url TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS exhibitors (
        id TEXT PRIMARY KEY,
        company_name TEXT NOT NULL,
        category TEXT NOT NULL,
        booth_number TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        logo_url TEXT NOT NULL DEFAULT '',
        website_url TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS registrations (
        id TEXT PRIMARY KEY,
        registration_code TEXT NOT NULL UNIQUE,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        whatsapp TEXT NOT NULL,
        institution TEXT NOT NULL,
        job_position TEXT NOT NULL,
        participant_category TEXT NOT NULL,
        country TEXT NOT NULL,
        registration_type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Confirmed',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS admin_users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        full_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Safe additive schema migrations for existing SQLite databases
    const agendaCols = (
      this.sqlite.prepare('PRAGMA table_info(agendas)').all() as Array<{ name: string }>
    ).map((c) => c.name);

    if (!agendaCols.includes('session_detail_id')) {
      this.sqlite.exec("ALTER TABLE agendas ADD COLUMN session_detail_id TEXT NOT NULL DEFAULT ''");
    }
    if (!agendaCols.includes('session_detail_en')) {
      this.sqlite.exec("ALTER TABLE agendas ADD COLUMN session_detail_en TEXT NOT NULL DEFAULT ''");
    }
    if (!agendaCols.includes('location_room')) {
      this.sqlite.exec(
        "ALTER TABLE agendas ADD COLUMN location_room TEXT NOT NULL DEFAULT 'Plenary Hall · JICC'"
      );
    }
    if (!agendaCols.includes('performers_json')) {
      this.sqlite.exec("ALTER TABLE agendas ADD COLUMN performers_json TEXT NOT NULL DEFAULT '[]'");
    }
  }

  private seedSqliteIfEmpty() {
    if (!this.sqlite) return;
    const settingsRow = this.sqlite
      .prepare('SELECT id FROM event_settings WHERE id = 1')
      .get();

    if (!settingsRow) {
      this.sqlite
        .prepare(
          `INSERT INTO event_settings (
            id, event_name, tagline, subtitle, theme, event_date,
            event_date_display_id, event_date_display_en, event_time,
            venue_name, venue_address, event_format, max_capacity,
            target_exhibitors, organizer, category, description_id,
            description_en, contact_email, contact_phone
          ) VALUES (
            @id, @event_name, @tagline, @subtitle, @theme, @event_date,
            @event_date_display_id, @event_date_display_en, @event_time,
            @venue_name, @venue_address, @event_format, @max_capacity,
            @target_exhibitors, @organizer, @category, @description_id,
            @description_en, @contact_email, @contact_phone
          )`
        )
        .run(DEFAULT_SETTINGS);
    }

    const speakerCount = (
      this.sqlite.prepare('SELECT COUNT(*) as c FROM speakers').get() as { c: number }
    ).c;

    const seededSpeakerIds: string[] = [];
    if (speakerCount === 0) {
      const insertSpeaker = this.sqlite.prepare(
        `INSERT INTO speakers (
          id, full_name, title, organization, category, topic,
          bio_id, bio_en, photo_url, is_keynote, sort_order
        ) VALUES (
          @id, @full_name, @title, @organization, @category, @topic,
          @bio_id, @bio_en, @photo_url, @is_keynote, @sort_order
        )`
      );
      for (const s of SEED_SPEAKERS) {
        const id = crypto.randomUUID();
        seededSpeakerIds.push(id);
        insertSpeaker.run({
          ...s,
          id,
          is_keynote: s.is_keynote ? 1 : 0,
        });
      }
    }

    const agendaCount = (
      this.sqlite.prepare('SELECT COUNT(*) as c FROM agendas').get() as { c: number }
    ).c;

    const existingSpeakers = this.sqlite
      .prepare('SELECT id, full_name, title, organization, photo_url, bio_id FROM speakers ORDER BY sort_order ASC')
      .all() as SeedSpeakerRef[];

    const seedAgendas = buildSeedAgendas(existingSpeakers);

    if (agendaCount === 0) {
      const insertAgenda = this.sqlite.prepare(
        `INSERT INTO agendas (
          id, time_slot, title, description_id, description_en,
          session_detail_id, session_detail_en, location_room,
          speaker_id, speaker_name, performers_json, category, sort_order
        ) VALUES (
          @id, @time_slot, @title, @description_id, @description_en,
          @session_detail_id, @session_detail_en, @location_room,
          @speaker_id, @speaker_name, @performers_json, @category, @sort_order
        )`
      );
      for (const a of seedAgendas) {
        insertAgenda.run({
          ...a,
          id: crypto.randomUUID(),
          performers_json: JSON.stringify(a.performers),
        });
      }
    } else {
      // Backfill dynamic performers & session details for pre-existing agendas upgraded from older schema
      const existingAgendas = this.sqlite
        .prepare('SELECT id, sort_order, title, performers_json, session_detail_id, location_room FROM agendas')
        .all() as Array<{
          id: string;
          sort_order: number;
          title: string;
          performers_json: string;
          session_detail_id: string;
          location_room: string;
        }>;

      const updateStmt = this.sqlite.prepare(
        `UPDATE agendas SET
          session_detail_id = @session_detail_id,
          session_detail_en = @session_detail_en,
          location_room = @location_room,
          performers_json = @performers_json
        WHERE id = @id`
      );

      for (const row of existingAgendas) {
        const currentPerformers = parsePerformersJson(row.performers_json);
        if (currentPerformers.length === 0) {
          const match =
            seedAgendas.find((s) => s.title === row.title) ||
            seedAgendas.find((s) => s.sort_order === row.sort_order);
          if (match) {
            updateStmt.run({
              id: row.id,
              session_detail_id: row.session_detail_id || match.session_detail_id,
              session_detail_en: match.session_detail_en,
              location_room: match.location_room,
              performers_json: JSON.stringify(match.performers),
            });
          }
        }
      }
    }

    const sponsorCount = (
      this.sqlite.prepare('SELECT COUNT(*) as c FROM sponsors').get() as { c: number }
    ).c;
    if (sponsorCount === 0) {
      const stmt = this.sqlite.prepare(
        `INSERT INTO sponsors (id, name, tier, description, logo_url, website_url, sort_order)
         VALUES (@id, @name, @tier, @description, @logo_url, @website_url, @sort_order)`
      );
      for (const sp of SEED_SPONSORS) {
        stmt.run({ ...sp, id: crypto.randomUUID() });
      }
    }

    const exhibitorCount = (
      this.sqlite.prepare('SELECT COUNT(*) as c FROM exhibitors').get() as { c: number }
    ).c;
    if (exhibitorCount === 0) {
      const stmt = this.sqlite.prepare(
        `INSERT INTO exhibitors (id, company_name, category, booth_number, description, logo_url, website_url, sort_order)
         VALUES (@id, @company_name, @category, @booth_number, @description, @logo_url, @website_url, @sort_order)`
      );
      for (const ex of SEED_EXHIBITORS) {
        stmt.run({ ...ex, id: crypto.randomUUID() });
      }
    }

    const regCount = (
      this.sqlite.prepare('SELECT COUNT(*) as c FROM registrations').get() as { c: number }
    ).c;
    if (regCount === 0) {
      const stmt = this.sqlite.prepare(
        `INSERT INTO registrations (
          id, registration_code, full_name, email, whatsapp, institution,
          job_position, participant_category, country, registration_type, status
        ) VALUES (
          @id, @registration_code, @full_name, @email, @whatsapp, @institution,
          @job_position, @participant_category, @country, @registration_type, @status
        )`
      );
      for (const r of SEED_REGISTRATIONS) {
        stmt.run({ ...r, id: crypto.randomUUID() });
      }
    }
  }

  // ---- Event Settings ----
  async getEventSettings(): Promise<EventSettings> {
    if (this.mongo) return this.mongo.getEventSettings();
    if (this.supabase) {
      await this.ensureSupabaseSeeded();
      const { data, error } = await this.supabase
        .from('event_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
      if (error) throw new Error(`Failed to load event settings: ${error.message}`);
      return (data as EventSettings) || DEFAULT_SETTINGS;
    }
    const row = this.sqlite!.prepare('SELECT * FROM event_settings WHERE id = 1').get() as EventSettings | undefined;
    return row || DEFAULT_SETTINGS;
  }

  async updateEventSettings(patch: Partial<EventSettings>): Promise<EventSettings> {
    const current = await this.getEventSettings();
    const updated: EventSettings = {
      ...current,
      event_name: patch.event_name ?? current.event_name,
      tagline: patch.tagline ?? current.tagline,
      subtitle: patch.subtitle ?? current.subtitle,
      theme: patch.theme ?? current.theme,
      event_date: patch.event_date ?? current.event_date,
      event_date_display_id: patch.event_date_display_id ?? current.event_date_display_id,
      event_date_display_en: patch.event_date_display_en ?? current.event_date_display_en,
      event_time: patch.event_time ?? current.event_time,
      venue_name: patch.venue_name ?? current.venue_name,
      venue_address: patch.venue_address ?? current.venue_address,
      event_format: patch.event_format ?? current.event_format,
      max_capacity: patch.max_capacity ?? current.max_capacity,
      target_exhibitors: patch.target_exhibitors ?? current.target_exhibitors,
      organizer: patch.organizer ?? current.organizer,
      category: patch.category ?? current.category,
      description_id: patch.description_id ?? current.description_id,
      description_en: patch.description_en ?? current.description_en,
      contact_email: patch.contact_email ?? current.contact_email,
      contact_phone: patch.contact_phone ?? current.contact_phone,
    };

    if (this.mongo) return this.mongo.updateEventSettings(updated);
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('event_settings')
        .upsert({ ...updated, id: 1, updated_at: new Date().toISOString() })
        .select()
        .single();
      if (error) throw new Error('Failed to update event settings');
      return data as EventSettings;
    }

    this.sqlite!
      .prepare(
        `UPDATE event_settings SET
          event_name = @event_name,
          tagline = @tagline,
          subtitle = @subtitle,
          theme = @theme,
          event_date = @event_date,
          event_date_display_id = @event_date_display_id,
          event_date_display_en = @event_date_display_en,
          event_time = @event_time,
          venue_name = @venue_name,
          venue_address = @venue_address,
          event_format = @event_format,
          max_capacity = @max_capacity,
          target_exhibitors = @target_exhibitors,
          organizer = @organizer,
          category = @category,
          description_id = @description_id,
          description_en = @description_en,
          contact_email = @contact_email,
          contact_phone = @contact_phone,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = 1`
      )
      .run(updated);
    return this.getEventSettings();
  }

  // ---- Speakers ----
  async listSpeakers(): Promise<Speaker[]> {
    if (this.mongo) return this.mongo.listSpeakers();
    if (this.supabase) {
      await this.ensureSupabaseSeeded();
      const { data, error } = await this.supabase
        .from('speakers')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw new Error(`Failed to fetch speakers: ${error.message}`);
      return (data || []) as Speaker[];
    }
    const rows = this.sqlite!
      .prepare('SELECT * FROM speakers ORDER BY sort_order ASC, created_at ASC')
      .all() as Array<Omit<Speaker, 'is_keynote'> & { is_keynote: number }>;
    return rows.map((r) => ({ ...r, is_keynote: Boolean(r.is_keynote) }));
  }

  async createSpeaker(input: Omit<Speaker, 'id'>): Promise<Speaker> {
    if (this.mongo) return this.mongo.createSpeaker(input);
    const id = crypto.randomUUID();
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('speakers')
        .insert({ ...input, id })
        .select()
        .single();
      if (error) throw new Error('Failed to create speaker');
      return data as Speaker;
    }
    this.sqlite!
      .prepare(
        `INSERT INTO speakers (
          id, full_name, title, organization, category, topic,
          bio_id, bio_en, photo_url, is_keynote, sort_order
        ) VALUES (
          @id, @full_name, @title, @organization, @category, @topic,
          @bio_id, @bio_en, @photo_url, @is_keynote, @sort_order
        )`
      )
      .run({ ...input, id, is_keynote: input.is_keynote ? 1 : 0 });
    return { ...input, id };
  }

  async updateSpeaker(id: string, input: Partial<Omit<Speaker, 'id'>>): Promise<Speaker | null> {
    if (this.mongo) return this.mongo.updateSpeaker(id, input);
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('speakers')
        .update({ ...input, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error('Failed to update speaker');
      if (!data) return null;
      const updatedSpeaker = data as Speaker;
      if (input.full_name) {
        await this.supabase
          .from('agendas')
          .update({ speaker_name: updatedSpeaker.full_name })
          .eq('speaker_id', id);
      }
      const { data: agendaRows } = await this.supabase
        .from('agendas')
        .select('id, performers');
      for (const row of (agendaRows || []) as Array<{ id: string; performers: unknown }>) {
        const perfs = parsePerformersJson(row.performers);
        let changed = false;
        const next = perfs.map((p) => {
          if (p.speaker_id === id) {
            changed = true;
            return {
              ...p,
              name: updatedSpeaker.full_name,
              title: updatedSpeaker.title,
              organization: updatedSpeaker.organization,
              photo_url: updatedSpeaker.photo_url,
            };
          }
          return p;
        });
        if (changed) {
          await this.supabase
            .from('agendas')
            .update({ performers: next })
            .eq('id', row.id);
        }
      }
      return updatedSpeaker;
    }
    const existing = this.sqlite!
      .prepare('SELECT * FROM speakers WHERE id = ?')
      .get(id) as (Omit<Speaker, 'is_keynote'> & { is_keynote: number }) | undefined;
    if (!existing) return null;

    const merged = {
      id,
      full_name: input.full_name ?? existing.full_name,
      title: input.title ?? existing.title,
      organization: input.organization ?? existing.organization,
      category: input.category ?? existing.category,
      topic: input.topic ?? existing.topic,
      bio_id: input.bio_id ?? existing.bio_id,
      bio_en: input.bio_en ?? existing.bio_en,
      photo_url: input.photo_url ?? existing.photo_url,
      is_keynote: input.is_keynote !== undefined ? (input.is_keynote ? 1 : 0) : existing.is_keynote,
      sort_order: input.sort_order ?? existing.sort_order,
    };
    this.sqlite!
      .prepare(
        `UPDATE speakers SET
          full_name = @full_name,
          title = @title,
          organization = @organization,
          category = @category,
          topic = @topic,
          bio_id = @bio_id,
          bio_en = @bio_en,
          photo_url = @photo_url,
          is_keynote = @is_keynote,
          sort_order = @sort_order
        WHERE id = @id`
      )
      .run(merged);

    // Keep linked agenda speaker_name & embedded performers synced when speaker details change
    if (input.full_name) {
      this.sqlite!
        .prepare('UPDATE agendas SET speaker_name = ? WHERE speaker_id = ?')
        .run(input.full_name, id);
    }
    const allAgendas = this.sqlite!
      .prepare('SELECT id, performers_json FROM agendas')
      .all() as Array<{ id: string; performers_json: string }>;
    const updatePerfs = this.sqlite!.prepare('UPDATE agendas SET performers_json = ? WHERE id = ?');
    for (const row of allAgendas) {
      const perfs = parsePerformersJson(row.performers_json);
      let changed = false;
      const next = perfs.map((p) => {
        if (p.speaker_id === id) {
          changed = true;
          return {
            ...p,
            name: merged.full_name,
            title: merged.title,
            organization: merged.organization,
            photo_url: merged.photo_url,
          };
        }
        return p;
      });
      if (changed) {
        updatePerfs.run(JSON.stringify(next), row.id);
      }
    }

    return { ...merged, is_keynote: Boolean(merged.is_keynote) };
  }

  async deleteSpeaker(id: string): Promise<boolean> {
    if (this.mongo) return this.mongo.deleteSpeaker(id);
    if (this.supabase) {
      const { error } = await this.supabase.from('speakers').delete().eq('id', id);
      if (error) throw new Error('Failed to delete speaker');
      return true;
    }
    const res = this.sqlite!.prepare('DELETE FROM speakers WHERE id = ?').run(id);
    return res.changes > 0;
  }

  // ---- Agendas ----
  async listAgendas(): Promise<AgendaItem[]> {
    if (this.mongo) return this.mongo.listAgendas();
    if (this.supabase) {
      await this.ensureSupabaseSeeded();
      const { data, error } = await this.supabase
        .from('agendas')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw new Error(`Failed to fetch agendas: ${error.message}`);
      return ((data || []) as RawAgendaRow[]).map(mapAgendaRow);
    }
    const rows = this.sqlite!
      .prepare('SELECT * FROM agendas ORDER BY sort_order ASC, time_slot ASC')
      .all() as RawAgendaRow[];
    return rows.map(mapAgendaRow);
  }

  async createAgenda(input: Omit<AgendaItem, 'id'>): Promise<AgendaItem> {
    if (this.mongo) return this.mongo.createAgenda(input);
    const id = crypto.randomUUID();
    const performers = parsePerformersJson(input.performers);
    const location_room = input.location_room || 'Plenary Hall · JICC';
    const session_detail_id = input.session_detail_id || '';
    const session_detail_en = input.session_detail_en || '';
    const speaker_name =
      input.speaker_name?.trim() ||
      (performers.length > 0 ? performers.map((p) => p.name).join(', ') : '');

    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('agendas')
        .insert({
          ...input,
          id,
          speaker_name,
          location_room,
          session_detail_id,
          session_detail_en,
          performers,
        })
        .select()
        .single();
      if (error) throw new Error('Failed to create agenda item');
      return mapAgendaRow(data as RawAgendaRow);
    }
    this.sqlite!
      .prepare(
        `INSERT INTO agendas (
          id, time_slot, title, description_id, description_en,
          session_detail_id, session_detail_en, location_room,
          speaker_id, speaker_name, performers_json, category, sort_order
        ) VALUES (
          @id, @time_slot, @title, @description_id, @description_en,
          @session_detail_id, @session_detail_en, @location_room,
          @speaker_id, @speaker_name, @performers_json, @category, @sort_order
        )`
      )
      .run({
        id,
        time_slot: input.time_slot,
        title: input.title,
        description_id: input.description_id,
        description_en: input.description_en,
        session_detail_id,
        session_detail_en,
        location_room,
        speaker_id: input.speaker_id ?? null,
        speaker_name,
        performers_json: JSON.stringify(performers),
        category: input.category,
        sort_order: input.sort_order,
      });
    return {
      ...input,
      id,
      speaker_name,
      location_room,
      session_detail_id,
      session_detail_en,
      performers,
    };
  }

  async updateAgenda(id: string, input: Partial<Omit<AgendaItem, 'id'>>): Promise<AgendaItem | null> {
    if (this.mongo) return this.mongo.updateAgenda(id, input);
    if (this.supabase) {
      const patch: Record<string, unknown> = { ...input, updated_at: new Date().toISOString() };
      if (input.performers !== undefined) {
        patch.performers = parsePerformersJson(input.performers);
      }
      const { data, error } = await this.supabase
        .from('agendas')
        .update(patch)
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error('Failed to update agenda item');
      return data ? mapAgendaRow(data as RawAgendaRow) : null;
    }
    const existingRow = this.sqlite!
      .prepare('SELECT * FROM agendas WHERE id = ?')
      .get(id) as RawAgendaRow | undefined;
    if (!existingRow) return null;
    const existing = mapAgendaRow(existingRow);

    const performers =
      input.performers !== undefined ? parsePerformersJson(input.performers) : existing.performers;
    const speaker_name =
      input.speaker_name !== undefined
        ? input.speaker_name
        : performers.length > 0
          ? performers.map((p) => p.name).join(', ')
          : existing.speaker_name;

    const merged: AgendaItem = {
      id,
      time_slot: input.time_slot ?? existing.time_slot,
      title: input.title ?? existing.title,
      description_id: input.description_id ?? existing.description_id,
      description_en: input.description_en ?? existing.description_en,
      session_detail_id: input.session_detail_id ?? existing.session_detail_id,
      session_detail_en: input.session_detail_en ?? existing.session_detail_en,
      location_room: input.location_room ?? existing.location_room,
      speaker_id: input.speaker_id !== undefined ? input.speaker_id : existing.speaker_id,
      speaker_name,
      performers,
      category: input.category ?? existing.category,
      sort_order: input.sort_order ?? existing.sort_order,
    };

    this.sqlite!
      .prepare(
        `UPDATE agendas SET
          time_slot = @time_slot,
          title = @title,
          description_id = @description_id,
          description_en = @description_en,
          session_detail_id = @session_detail_id,
          session_detail_en = @session_detail_en,
          location_room = @location_room,
          speaker_id = @speaker_id,
          speaker_name = @speaker_name,
          performers_json = @performers_json,
          category = @category,
          sort_order = @sort_order
        WHERE id = @id`
      )
      .run({
        ...merged,
        performers_json: JSON.stringify(merged.performers),
      });
    return merged;
  }

  async deleteAgenda(id: string): Promise<boolean> {
    if (this.mongo) return this.mongo.deleteAgenda(id);
    if (this.supabase) {
      const { error } = await this.supabase.from('agendas').delete().eq('id', id);
      if (error) throw new Error('Failed to delete agenda item');
      return true;
    }
    const res = this.sqlite!.prepare('DELETE FROM agendas WHERE id = ?').run(id);
    return res.changes > 0;
  }

  // ---- Sponsors ----
  async listSponsors(): Promise<Sponsor[]> {
    if (this.mongo) return this.mongo.listSponsors();
    if (this.supabase) {
      await this.ensureSupabaseSeeded();
      const { data, error } = await this.supabase
        .from('sponsors')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw new Error(`Failed to fetch sponsors: ${error.message}`);
      return (data || []) as Sponsor[];
    }
    return this.sqlite!
      .prepare('SELECT * FROM sponsors ORDER BY sort_order ASC, created_at ASC')
      .all() as Sponsor[];
  }

  async createSponsor(input: Omit<Sponsor, 'id'>): Promise<Sponsor> {
    if (this.mongo) return this.mongo.createSponsor(input);
    const id = crypto.randomUUID();
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('sponsors')
        .insert({ ...input, id })
        .select()
        .single();
      if (error) throw new Error('Failed to create sponsor');
      return data as Sponsor;
    }
    this.sqlite!
      .prepare(
        `INSERT INTO sponsors (id, name, tier, description, logo_url, website_url, sort_order)
         VALUES (@id, @name, @tier, @description, @logo_url, @website_url, @sort_order)`
      )
      .run({ ...input, id });
    return { ...input, id };
  }

  async updateSponsor(id: string, input: Partial<Omit<Sponsor, 'id'>>): Promise<Sponsor | null> {
    if (this.mongo) return this.mongo.updateSponsor(id, input);
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('sponsors')
        .update(input)
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error('Failed to update sponsor');
      return (data as Sponsor) || null;
    }
    const existing = this.sqlite!
      .prepare('SELECT * FROM sponsors WHERE id = ?')
      .get(id) as Sponsor | undefined;
    if (!existing) return null;

    const merged: Sponsor = {
      id,
      name: input.name ?? existing.name,
      tier: input.tier ?? existing.tier,
      description: input.description ?? existing.description,
      logo_url: input.logo_url ?? existing.logo_url,
      website_url: input.website_url ?? existing.website_url,
      sort_order: input.sort_order ?? existing.sort_order,
    };
    this.sqlite!
      .prepare(
        `UPDATE sponsors SET
          name = @name, tier = @tier, description = @description,
          logo_url = @logo_url, website_url = @website_url, sort_order = @sort_order
        WHERE id = @id`
      )
      .run(merged);
    return merged;
  }

  async deleteSponsor(id: string): Promise<boolean> {
    if (this.mongo) return this.mongo.deleteSponsor(id);
    if (this.supabase) {
      const { error } = await this.supabase.from('sponsors').delete().eq('id', id);
      if (error) throw new Error('Failed to delete sponsor');
      return true;
    }
    const res = this.sqlite!.prepare('DELETE FROM sponsors WHERE id = ?').run(id);
    return res.changes > 0;
  }

  // ---- Exhibitors ----
  async listExhibitors(): Promise<Exhibitor[]> {
    if (this.mongo) return this.mongo.listExhibitors();
    if (this.supabase) {
      await this.ensureSupabaseSeeded();
      const { data, error } = await this.supabase
        .from('exhibitors')
        .select('*')
        .order('booth_number', { ascending: true });
      if (error) throw new Error(`Failed to fetch exhibitors: ${error.message}`);
      return (data || []) as Exhibitor[];
    }
    return this.sqlite!
      .prepare('SELECT * FROM exhibitors ORDER BY booth_number ASC, sort_order ASC')
      .all() as Exhibitor[];
  }

  async createExhibitor(input: Omit<Exhibitor, 'id'>): Promise<Exhibitor> {
    if (this.mongo) return this.mongo.createExhibitor(input);
    const id = crypto.randomUUID();
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('exhibitors')
        .insert({ ...input, id })
        .select()
        .single();
      if (error) throw new Error('Failed to create exhibitor');
      return data as Exhibitor;
    }
    this.sqlite!
      .prepare(
        `INSERT INTO exhibitors (id, company_name, category, booth_number, description, logo_url, website_url, sort_order)
         VALUES (@id, @company_name, @category, @booth_number, @description, @logo_url, @website_url, @sort_order)`
      )
      .run({ ...input, id });
    return { ...input, id };
  }

  async updateExhibitor(id: string, input: Partial<Omit<Exhibitor, 'id'>>): Promise<Exhibitor | null> {
    if (this.mongo) return this.mongo.updateExhibitor(id, input);
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('exhibitors')
        .update(input)
        .eq('id', id)
        .select()
        .maybeSingle();
      if (error) throw new Error('Failed to update exhibitor');
      return (data as Exhibitor) || null;
    }
    const existing = this.sqlite!
      .prepare('SELECT * FROM exhibitors WHERE id = ?')
      .get(id) as Exhibitor | undefined;
    if (!existing) return null;

    const merged: Exhibitor = {
      id,
      company_name: input.company_name ?? existing.company_name,
      category: input.category ?? existing.category,
      booth_number: input.booth_number ?? existing.booth_number,
      description: input.description ?? existing.description,
      logo_url: input.logo_url ?? existing.logo_url,
      website_url: input.website_url ?? existing.website_url,
      sort_order: input.sort_order ?? existing.sort_order,
    };
    this.sqlite!
      .prepare(
        `UPDATE exhibitors SET
          company_name = @company_name, category = @category, booth_number = @booth_number,
          description = @description, logo_url = @logo_url, website_url = @website_url, sort_order = @sort_order
        WHERE id = @id`
      )
      .run(merged);
    return merged;
  }

  async deleteExhibitor(id: string): Promise<boolean> {
    if (this.mongo) return this.mongo.deleteExhibitor(id);
    if (this.supabase) {
      const { error } = await this.supabase.from('exhibitors').delete().eq('id', id);
      if (error) throw new Error('Failed to delete exhibitor');
      return true;
    }
    const res = this.sqlite!.prepare('DELETE FROM exhibitors WHERE id = ?').run(id);
    return res.changes > 0;
  }

  // ---- Registrations ----
  async countRegistrations(): Promise<number> {
    if (this.mongo) return this.mongo.countRegistrations();
    if (this.supabase) {
      const { count, error } = await this.supabase
        .from('registrations')
        .select('*', { count: 'exact', head: true });
      if (error) throw new Error('Failed to count registrations');
      return count || 0;
    }
    const row = this.sqlite!.prepare('SELECT COUNT(*) as c FROM registrations').get() as { c: number };
    return row.c;
  }

  async listRegistrations(search?: string, category?: string): Promise<Registration[]> {
    if (this.mongo) return this.mongo.listRegistrations(search, category);
    if (this.supabase) {
      let query = this.supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false });
      if (category && category !== 'All') {
        query = query.eq('participant_category', category);
      }
      const { data, error } = await query;
      if (error) throw new Error('Failed to load registrations');
      let list = (data || []) as Registration[];
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        list = list.filter(
          (r) =>
            r.full_name.toLowerCase().includes(q) ||
            r.email.toLowerCase().includes(q) ||
            r.institution.toLowerCase().includes(q) ||
            r.registration_code.toLowerCase().includes(q)
        );
      }
      return list;
    }

    const conditions: string[] = [];
    const params: Record<string, string> = {};
    if (category && category !== 'All') {
      conditions.push('participant_category = @category');
      params.category = category;
    }
    if (search && search.trim()) {
      conditions.push(
        '(LOWER(full_name) LIKE @q OR LOWER(email) LIKE @q OR LOWER(institution) LIKE @q OR LOWER(registration_code) LIKE @q)'
      );
      params.q = `%${search.trim().toLowerCase()}%`;
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return this.sqlite!
      .prepare(`SELECT * FROM registrations ${whereClause} ORDER BY created_at DESC`)
      .all(params) as Registration[];
  }

  async findRegistrationByCodeAndEmail(code: string, email: string): Promise<Registration | null> {
    if (this.mongo) return this.mongo.findRegistrationByCodeAndEmail(code, email);
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedCode = code.trim().toUpperCase();
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('registrations')
        .select('*')
        .eq('registration_code', normalizedCode)
        .ilike('email', normalizedEmail)
        .maybeSingle();
      if (error) throw new Error('Failed to verify registration');
      return (data as Registration) || null;
    }
    const row = this.sqlite!
      .prepare('SELECT * FROM registrations WHERE UPPER(registration_code) = ? AND LOWER(email) = ?')
      .get(normalizedCode, normalizedEmail) as Registration | undefined;
    return row || null;
  }

  async createRegistration(input: {
    full_name: string;
    email: string;
    whatsapp: string;
    institution: string;
    job_position: string;
    participant_category: ParticipantCategory;
    country: string;
    registration_type: RegistrationType;
  }): Promise<{ ok: true; registration: Registration } | { ok: false; code: 'DUPLICATE_EMAIL' | 'CAPACITY_FULL'; message: string }> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const settings = await this.getEventSettings();
    const maxCapacity = settings.max_capacity || 500;

    const generateUniqueCode = () => {
      const num = crypto.randomInt(1000, 9999);
      const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
      return `CLX26-${num}-${suffix}`;
    };

    if (this.mongo) {
      return this.mongo.createRegistration(input, maxCapacity, generateUniqueCode());
    }

    if (this.supabase) {
      const { data: existing } = await this.supabase
        .from('registrations')
        .select('id')
        .ilike('email', normalizedEmail)
        .maybeSingle();
      if (existing) {
        return {
          ok: false,
          code: 'DUPLICATE_EMAIL',
          message: 'Email address is already registered for CLOUDX 2026.',
        };
      }
      const total = await this.countRegistrations();
      if (total >= maxCapacity) {
        return {
          ok: false,
          code: 'CAPACITY_FULL',
          message: `Registration capacity of ${maxCapacity} participants has been reached.`,
        };
      }

      const id = crypto.randomUUID();
      const registration_code = generateUniqueCode();
      const { data, error } = await this.supabase
        .from('registrations')
        .insert({
          id,
          registration_code,
          full_name: input.full_name.trim(),
          email: normalizedEmail,
          whatsapp: input.whatsapp.trim(),
          institution: input.institution.trim(),
          job_position: input.job_position.trim(),
          participant_category: input.participant_category,
          country: input.country.trim(),
          registration_type: input.registration_type,
          status: 'Confirmed',
        })
        .select()
        .single();
      if (error) {
        if (error.code === '23505') {
          return {
            ok: false,
            code: 'DUPLICATE_EMAIL',
            message: 'Email address is already registered for CLOUDX 2026.',
          };
        }
        throw new Error('Failed to save registration');
      }
      return { ok: true, registration: data as Registration };
    }

    // Atomic SQLite transaction enforcing duplicate check + 500-seat limit
    const runTx = this.sqlite!.transaction(() => {
      const duplicate = this.sqlite!
        .prepare('SELECT id FROM registrations WHERE LOWER(email) = ?')
        .get(normalizedEmail);
      if (duplicate) {
        return {
          ok: false as const,
          code: 'DUPLICATE_EMAIL' as const,
          message: 'Email address is already registered for CLOUDX 2026.',
        };
      }

      const countRow = this.sqlite!
        .prepare('SELECT COUNT(*) as c FROM registrations')
        .get() as { c: number };
      if (countRow.c >= maxCapacity) {
        return {
          ok: false as const,
          code: 'CAPACITY_FULL' as const,
          message: `Registration capacity of ${maxCapacity} participants has been reached.`,
        };
      }

      const id = crypto.randomUUID();
      const registration_code = generateUniqueCode();
      const created_at = new Date().toISOString();

      this.sqlite!
        .prepare(
          `INSERT INTO registrations (
            id, registration_code, full_name, email, whatsapp, institution,
            job_position, participant_category, country, registration_type, status, created_at
          ) VALUES (
            @id, @registration_code, @full_name, @email, @whatsapp, @institution,
            @job_position, @participant_category, @country, @registration_type, @status, @created_at
          )`
        )
        .run({
          id,
          registration_code,
          full_name: input.full_name.trim(),
          email: normalizedEmail,
          whatsapp: input.whatsapp.trim(),
          institution: input.institution.trim(),
          job_position: input.job_position.trim(),
          participant_category: input.participant_category,
          country: input.country.trim(),
          registration_type: input.registration_type,
          status: 'Confirmed',
          created_at,
        });

      const created = this.sqlite!
        .prepare('SELECT * FROM registrations WHERE id = ?')
        .get(id) as Registration;
      return { ok: true as const, registration: created };
    });

    return runTx();
  }

  async deleteRegistration(id: string): Promise<boolean> {
    if (this.mongo) return this.mongo.deleteRegistration(id);
    if (this.supabase) {
      const { error } = await this.supabase.from('registrations').delete().eq('id', id);
      if (error) throw new Error('Failed to delete registration');
      return true;
    }
    const res = this.sqlite!.prepare('DELETE FROM registrations WHERE id = ?').run(id);
    return res.changes > 0;
  }

  // ---- Admin Users ----
  async countAdmins(): Promise<number> {
    if (this.mongo) return this.mongo.countAdmins();
    if (this.supabase) {
      const { count, error } = await this.supabase
        .from('admin_users')
        .select('*', { count: 'exact', head: true });
      if (error) throw new Error('Failed to check admin setup status');
      return count || 0;
    }
    const row = this.sqlite!.prepare('SELECT COUNT(*) as c FROM admin_users').get() as { c: number };
    return row.c;
  }

  async findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
    if (this.mongo) return this.mongo.findAdminByEmail(email);
    const normalized = email.trim().toLowerCase();
    if (this.supabase) {
      const { data, error } = await this.supabase
        .from('admin_users')
        .select('*')
        .ilike('email', normalized)
        .maybeSingle();
      if (error) throw new Error('Failed to lookup admin account');
      return (data as AdminUserRecord) || null;
    }
    const row = this.sqlite!
      .prepare('SELECT * FROM admin_users WHERE LOWER(email) = ?')
      .get(normalized) as AdminUserRecord | undefined;
    return row || null;
  }

  async createInitialAdmin(email: string, fullName: string, passwordHash: string): Promise<AdminUserRecord | null> {
    if (this.mongo) return this.mongo.createInitialAdmin(email, fullName, passwordHash);
    const normalized = email.trim().toLowerCase();
    const id = crypto.randomUUID();
    if (this.supabase) {
      const existingCount = await this.countAdmins();
      if (existingCount > 0) return null;
      const { data, error } = await this.supabase
        .from('admin_users')
        .insert({
          id,
          email: normalized,
          full_name: fullName.trim(),
          password_hash: passwordHash,
          role: 'admin',
        })
        .select()
        .single();
      if (error) throw new Error('Failed to create admin account');
      return data as AdminUserRecord;
    }

    const createTx = this.sqlite!.transaction(() => {
      const row = this.sqlite!.prepare('SELECT COUNT(*) as c FROM admin_users').get() as { c: number };
      if (row.c > 0) return null;
      const created_at = new Date().toISOString();
      this.sqlite!
        .prepare(
          `INSERT INTO admin_users (id, email, full_name, password_hash, role, created_at)
           VALUES (?, ?, ?, ?, 'admin', ?)`
        )
        .run(id, normalized, fullName.trim(), passwordHash, created_at);
      return this.sqlite!
        .prepare('SELECT * FROM admin_users WHERE id = ?')
        .get(id) as AdminUserRecord;
    });
    return createTx();
  }

  // ---- Admin Overview ----
  async getAdminOverview(): Promise<AdminOverview> {
    const [settings, registrations, speakers, agendas, exhibitors, sponsors] = await Promise.all([
      this.getEventSettings(),
      this.listRegistrations(),
      this.listSpeakers(),
      this.listAgendas(),
      this.listExhibitors(),
      this.listSponsors(),
    ]);

    const categoryBreakdown: Record<string, number> = {};
    for (const cat of PARTICIPANT_CATEGORIES) {
      categoryBreakdown[cat] = 0;
    }
    const registrationTypeBreakdown: Record<string, number> = {
      'Conference Only': 0,
      'Conference + Exhibition': 0,
    };

    for (const reg of registrations) {
      categoryBreakdown[reg.participant_category] =
        (categoryBreakdown[reg.participant_category] || 0) + 1;
      registrationTypeBreakdown[reg.registration_type] =
        (registrationTypeBreakdown[reg.registration_type] || 0) + 1;
    }

    const totalRegistrations = registrations.length;
    const maxCapacity = settings.max_capacity || 500;

    return {
      totalRegistrations,
      studentCount: categoryBreakdown['Student'] || 0,
      professionalCount: categoryBreakdown['Professional'] || 0,
      maxCapacity,
      remainingCapacity: Math.max(0, maxCapacity - totalRegistrations),
      categoryBreakdown,
      registrationTypeBreakdown,
      speakerCount: speakers.length,
      agendaCount: agendas.length,
      exhibitorCount: exhibitors.length,
      sponsorCount: sponsors.length,
      recentRegistrations: registrations.slice(0, 6),
    };
  }
}

export const db = new CloudxDatabase();
