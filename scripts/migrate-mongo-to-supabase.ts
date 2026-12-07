import 'dotenv/config';
import crypto from 'crypto';
import { MongoClient } from 'mongodb';
import { createClient } from '@supabase/supabase-js';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function ensureUuid(value: unknown, idMap: Map<string, string>): string {
  const raw = value ? String(value).trim() : '';
  if (UUID_REGEX.test(raw)) {
    return raw;
  }
  if (raw && idMap.has(raw)) {
    return idMap.get(raw)!;
  }
  const generated = crypto.randomUUID();
  if (raw) {
    idMap.set(raw, generated);
  }
  return generated;
}

function toIsoDate(value: unknown): string {
  if (!value) return new Date().toISOString();
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

async function migrate() {
  const mongoUri = process.env.MONGODB_URI?.trim();
  const mongoDbName = process.env.MONGODB_DB_NAME?.trim() || 'cloudx2026';
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!mongoUri) {
    console.error('Error: MONGODB_URI belum diisi di .env atau Secrets.');
    process.exit(1);
  }
  if (!supabaseUrl || !supabaseKey) {
    console.error(
      'Error: SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY harus diisi di .env atau Secrets.'
    );
    process.exit(1);
  }

  const mongoClient = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 10000 });
  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    console.log('Menghubungkan ke MongoDB...');
    await mongoClient.connect();
    const mongoDb = mongoClient.db(mongoDbName);
    const idMap = new Map<string, string>();

    // 1. event_settings
    const settingsDoc = await mongoDb.collection('event_settings').findOne({ id: 1 });
    if (settingsDoc) {
      const { error } = await supabase.from('event_settings').upsert(
        {
          id: 1,
          event_name: String(settingsDoc.event_name || 'CLOUDX 2026'),
          tagline: String(settingsDoc.tagline || "Powering Indonesia's Digital Future"),
          subtitle: String(settingsDoc.subtitle || 'National Conference & Industry Exhibition'),
          theme: String(settingsDoc.theme || ''),
          event_date: String(settingsDoc.event_date || '2026-12-19'),
          event_date_display_id: String(settingsDoc.event_date_display_id || '19 Desember 2026'),
          event_date_display_en: String(settingsDoc.event_date_display_en || 'December 19, 2026'),
          event_time: String(settingsDoc.event_time || '08.00–17.00 WIB'),
          venue_name: String(settingsDoc.venue_name || 'Jakarta International Convention Center (JICC)'),
          venue_address: String(settingsDoc.venue_address || ''),
          event_format: String(settingsDoc.event_format || 'Offline'),
          max_capacity: Number(settingsDoc.max_capacity) || 500,
          target_exhibitors: Number(settingsDoc.target_exhibitors) || 20,
          organizer: String(settingsDoc.organizer || 'CLOUDX Event Committee'),
          category: String(settingsDoc.category || 'National Conference & Industry Exhibition'),
          description_id: String(settingsDoc.description_id || ''),
          description_en: String(settingsDoc.description_en || ''),
          contact_email: String(settingsDoc.contact_email || 'secretariat@cloudx2026.id'),
          contact_phone: String(settingsDoc.contact_phone || '+62 21 5088 2026'),
          updated_at: toIsoDate(settingsDoc.updated_at),
        },
        { onConflict: 'id' }
      );
      if (error) throw new Error(`event_settings: ${error.message}`);
      console.log('✓ event_settings dimigrasi (1 baris)');
    }

    // 2. speakers (harus sebelum agendas karena foreign key speaker_id)
    const speakerDocs = await mongoDb.collection('speakers').find({}).toArray();
    const validSpeakerIds = new Set<string>();
    if (speakerDocs.length > 0) {
      const rows = speakerDocs.map((s) => {
        const id = ensureUuid(s.id || s._id?.toString(), idMap);
        validSpeakerIds.add(id);
        return {
          id,
          full_name: String(s.full_name || ''),
          title: String(s.title || ''),
          organization: String(s.organization || ''),
          category: String(s.category || 'Cloud Technology Expert'),
          topic: String(s.topic || ''),
          bio_id: String(s.bio_id || ''),
          bio_en: String(s.bio_en || ''),
          photo_url: String(s.photo_url || ''),
          is_keynote: Boolean(s.is_keynote),
          sort_order: Number(s.sort_order ?? 0),
          created_at: toIsoDate(s.created_at),
          updated_at: toIsoDate(s.updated_at || s.created_at),
        };
      });
      const { error } = await supabase.from('speakers').upsert(rows, { onConflict: 'id' });
      if (error) throw new Error(`speakers: ${error.message}`);
      console.log(`✓ speakers dimigrasi (${rows.length} baris)`);
    }

    // 3. agendas
    const agendaDocs = await mongoDb.collection('agendas').find({}).toArray();
    if (agendaDocs.length > 0) {
      const rows = agendaDocs.map((a) => {
        const id = ensureUuid(a.id || a._id?.toString(), idMap);
        const mappedSpeakerId = a.speaker_id
          ? ensureUuid(a.speaker_id, idMap)
          : null;
        const safeSpeakerId =
          mappedSpeakerId && validSpeakerIds.has(mappedSpeakerId)
            ? mappedSpeakerId
            : null;
        const rawPerformers = Array.isArray(a.performers) ? a.performers : [];
        const performers = rawPerformers.map((p: Record<string, unknown>) => {
          const pSpeakerId = p.speaker_id ? ensureUuid(p.speaker_id, idMap) : null;
          return {
            id: String(p.id || crypto.randomUUID()),
            speaker_id: pSpeakerId && validSpeakerIds.has(pSpeakerId) ? pSpeakerId : null,
            name: String(p.name || '').trim(),
            role: String(p.role || 'Pembicara').trim(),
            title: String(p.title || '').trim(),
            organization: String(p.organization || '').trim(),
            photo_url: String(p.photo_url || '').trim(),
            bio: String(p.bio || '').trim(),
          };
        });

        return {
          id,
          time_slot: String(a.time_slot || ''),
          title: String(a.title || ''),
          description_id: String(a.description_id || ''),
          description_en: String(a.description_en || ''),
          session_detail_id: String(a.session_detail_id || ''),
          session_detail_en: String(a.session_detail_en || ''),
          location_room: String(a.location_room || 'Plenary Hall · JICC'),
          speaker_id: safeSpeakerId,
          speaker_name: String(a.speaker_name || ''),
          performers,
          category: String(a.category || 'Conference Session'),
          sort_order: Number(a.sort_order ?? 0),
          created_at: toIsoDate(a.created_at),
          updated_at: toIsoDate(a.updated_at || a.created_at),
        };
      });
      const { error } = await supabase.from('agendas').upsert(rows, { onConflict: 'id' });
      if (error) throw new Error(`agendas: ${error.message}`);
      console.log(`✓ agendas dimigrasi (${rows.length} baris)`);
    }

    // 4. sponsors
    const sponsorDocs = await mongoDb.collection('sponsors').find({}).toArray();
    if (sponsorDocs.length > 0) {
      const rows = sponsorDocs.map((sp) => ({
        id: ensureUuid(sp.id || sp._id?.toString(), idMap),
        name: String(sp.name || ''),
        tier: String(sp.tier || 'Supporting Sponsor'),
        description: String(sp.description || ''),
        logo_url: String(sp.logo_url || ''),
        website_url: String(sp.website_url || ''),
        sort_order: Number(sp.sort_order ?? 0),
        created_at: toIsoDate(sp.created_at),
      }));
      const { error } = await supabase.from('sponsors').upsert(rows, { onConflict: 'id' });
      if (error) throw new Error(`sponsors: ${error.message}`);
      console.log(`✓ sponsors dimigrasi (${rows.length} baris)`);
    }

    // 5. exhibitors
    const exhibitorDocs = await mongoDb.collection('exhibitors').find({}).toArray();
    if (exhibitorDocs.length > 0) {
      const rows = exhibitorDocs.map((ex) => ({
        id: ensureUuid(ex.id || ex._id?.toString(), idMap),
        company_name: String(ex.company_name || ''),
        category: String(ex.category || 'Technology Solutions'),
        booth_number: String(ex.booth_number || ''),
        description: String(ex.description || ''),
        logo_url: String(ex.logo_url || ''),
        website_url: String(ex.website_url || ''),
        sort_order: Number(ex.sort_order ?? 0),
        created_at: toIsoDate(ex.created_at),
      }));
      const { error } = await supabase.from('exhibitors').upsert(rows, { onConflict: 'id' });
      if (error) throw new Error(`exhibitors: ${error.message}`);
      console.log(`✓ exhibitors dimigrasi (${rows.length} baris)`);
    }

    // 6. registrations
    const regDocs = await mongoDb.collection('registrations').find({}).toArray();
    if (regDocs.length > 0) {
      const rows = regDocs.map((r) => ({
        id: ensureUuid(r.id || r._id?.toString(), idMap),
        registration_code: String(r.registration_code || '').trim().toUpperCase(),
        full_name: String(r.full_name || '').trim(),
        email: String(r.email || '').trim().toLowerCase(),
        whatsapp: String(r.whatsapp || '').trim(),
        institution: String(r.institution || '').trim(),
        job_position: String(r.job_position || '').trim(),
        participant_category: String(r.participant_category || 'General Public'),
        country: String(r.country || 'Indonesia').trim(),
        registration_type: String(r.registration_type || 'Conference Only'),
        status: String(r.status || 'Confirmed'),
        created_at: toIsoDate(r.created_at),
      }));
      const { error } = await supabase
        .from('registrations')
        .upsert(rows, { onConflict: 'email' });
      if (error) throw new Error(`registrations: ${error.message}`);
      console.log(`✓ registrations dimigrasi (${rows.length} baris)`);
    }

    // 7. admin_users
    const adminDocs = await mongoDb.collection('admin_users').find({}).toArray();
    if (adminDocs.length > 0) {
      const rows = adminDocs.map((u) => ({
        id: ensureUuid(u.id || u._id?.toString(), idMap),
        email: String(u.email || '').trim().toLowerCase(),
        full_name: String(u.full_name || 'Administrator').trim(),
        password_hash: String(u.password_hash || ''),
        role: String(u.role || 'admin'),
        created_at: toIsoDate(u.created_at),
      }));
      const { error } = await supabase
        .from('admin_users')
        .upsert(rows, { onConflict: 'email' });
      if (error) throw new Error(`admin_users: ${error.message}`);
      console.log(`✓ admin_users dimigrasi (${rows.length} baris)`);
    }

    console.log('\nMigrasi MongoDB -> Supabase selesai dengan sukses!');
  } finally {
    await mongoClient.close();
  }
}

migrate().catch((err) => {
  console.error('Migrasi gagal:', err);
  process.exit(1);
});
