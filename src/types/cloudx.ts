export type Language = 'id' | 'en';

export type ParticipantCategory =
  | 'Student'
  | 'Academic'
  | 'Professional'
  | 'Business Owner'
  | 'Government Representative'
  | 'General Public';

export type RegistrationType = 'Conference Only' | 'Conference + Exhibition';

export type SpeakerCategory =
  | 'Government Representative'
  | 'Data Center Industry Executive'
  | 'Cloud Technology Expert'
  | 'Digital Infrastructure Specialist';

export type AgendaCategory =
  | 'Registration'
  | 'Ceremony'
  | 'Keynote'
  | 'Conference Session'
  | 'Panel Discussion'
  | 'Networking'
  | 'Interactive Session';

export type SponsorTier = 'Main Sponsor' | 'Supporting Sponsor' | 'Media Partner';

export type ExhibitorCategory =
  | 'Data Center Provider'
  | 'Cloud Service Provider'
  | 'Cybersecurity Company'
  | 'Network Infrastructure'
  | 'Technology Solutions';

export interface EventSettings {
  id: number;
  event_name: string;
  tagline: string;
  subtitle: string;
  theme: string;
  event_date: string;
  event_date_display_id: string;
  event_date_display_en: string;
  event_time: string;
  venue_name: string;
  venue_address: string;
  event_format: string;
  max_capacity: number;
  target_exhibitors: number;
  organizer: string;
  category: string;
  description_id: string;
  description_en: string;
  contact_email: string;
  contact_phone: string;
  updated_at?: string;
}

export interface Speaker {
  id: string;
  full_name: string;
  title: string;
  organization: string;
  category: SpeakerCategory | string;
  topic: string;
  bio_id: string;
  bio_en: string;
  photo_url: string;
  is_keynote: boolean;
  sort_order: number;
}

export interface AgendaPerformer {
  id: string;
  speaker_id?: string | null;
  name: string;
  role: string;
  title: string;
  organization: string;
  photo_url: string;
  bio?: string;
}

export interface AgendaItem {
  id: string;
  time_slot: string;
  title: string;
  description_id: string;
  description_en: string;
  session_detail_id: string;
  session_detail_en: string;
  location_room: string;
  speaker_id: string | null;
  speaker_name: string;
  performers: AgendaPerformer[];
  category: AgendaCategory | string;
  sort_order: number;
}

export interface Sponsor {
  id: string;
  name: string;
  tier: SponsorTier;
  description: string;
  logo_url: string;
  website_url: string;
  sort_order: number;
}

export interface Exhibitor {
  id: string;
  company_name: string;
  category: ExhibitorCategory | string;
  booth_number: string;
  description: string;
  logo_url: string;
  website_url: string;
  sort_order: number;
}

export interface Registration {
  id: string;
  registration_code: string;
  full_name: string;
  email: string;
  whatsapp: string;
  institution: string;
  job_position: string;
  participant_category: ParticipantCategory;
  country: string;
  registration_type: RegistrationType;
  status: string;
  created_at: string;
}

export interface NewsItem {
  id: string;
  date_id: string;
  date_en: string;
  category_id: string;
  category_en: string;
  title_id: string;
  title_en: string;
  summary_id: string;
  summary_en: string;
  content_id: string;
  content_en: string;
}

export interface PublicEventPayload {
  settings: EventSettings;
  speakers: Speaker[];
  agendas: AgendaItem[];
  sponsors: Sponsor[];
  exhibitors: Exhibitor[];
  news: NewsItem[];
  capacity: {
    registeredCount: number;
    maxCapacity: number;
    remainingCapacity: number;
  };
}

export interface AdminOverview {
  totalRegistrations: number;
  studentCount: number;
  professionalCount: number;
  maxCapacity: number;
  remainingCapacity: number;
  categoryBreakdown: Record<string, number>;
  registrationTypeBreakdown: Record<string, number>;
  speakerCount: number;
  agendaCount: number;
  exhibitorCount: number;
  sponsorCount: number;
  recentRegistrations: Registration[];
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
}
