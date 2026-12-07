import { MongoClient, type Db } from 'mongodb';
import crypto from 'crypto';
import type {
  AgendaItem,
  AgendaPerformer,
  EventSettings,
  Exhibitor,
  ParticipantCategory,
  Registration,
  RegistrationType,
  Speaker,
  Sponsor,
} from '../src/types/cloudx.ts';
import type { AdminUserRecord, SeedSpeakerRef } from './db.ts';

export interface MongoSeedPayload {
  defaultSettings: EventSettings;
  speakers: Omit<Speaker, 'id'>[];
  buildAgendas: (speakers: SeedSpeakerRef[]) => Omit<AgendaItem, 'id'>[];
  sponsors: Omit<Sponsor, 'id'>[];
  exhibitors: Omit<Exhibitor, 'id'>[];
  registrations: Omit<Registration, 'id' | 'created_at'>[];
}

function normalizeMongoAgenda(raw: Record<string, unknown>): AgendaItem {
  const clean = stripMongoFields(raw) as unknown as Partial<AgendaItem>;
  const performers: AgendaPerformer[] = Array.isArray(clean.performers)
    ? clean.performers
    : [];
  return {
    id: String(clean.id || ''),
    time_slot: String(clean.time_slot || ''),
    title: String(clean.title || ''),
    description_id: String(clean.description_id || ''),
    description_en: String(clean.description_en || ''),
    session_detail_id: String(clean.session_detail_id || ''),
    session_detail_en: String(clean.session_detail_en || ''),
    location_room: String(clean.location_room || 'Plenary Hall · JICC'),
    speaker_id: clean.speaker_id ? String(clean.speaker_id) : null,
    speaker_name:
      String(clean.speaker_name || '').trim() ||
      performers.map((p) => p.name).join(', '),
    performers,
    category: String(clean.category || 'Conference Session'),
    sort_order: Number(clean.sort_order ?? 0),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripMongoFields<T extends Record<string, unknown>>(doc: T): Omit<T, '_id' | 'email_lower'> {
  const { _id: _omitId, email_lower: _omitEmailLower, ...rest } = doc;
  return rest;
}

export class MongoStore {
  private uri: string;
  private dbName: string;
  private seed: MongoSeedPayload;
  private client: MongoClient | null = null;
  private initPromise: Promise<Db> | null = null;

  constructor(uri: string, dbName: string, seed: MongoSeedPayload) {
    this.uri = uri;
    this.dbName = dbName;
    this.seed = seed;
  }

  private async getDb(): Promise<Db> {
    if (!this.initPromise) {
      this.initPromise = this.connectAndInitialize().catch((err) => {
        this.initPromise = null;
        throw err;
      });
    }
    return this.initPromise;
  }

  private async connectAndInitialize(): Promise<Db> {
    const client = new MongoClient(this.uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
    await client.connect();
    this.client = client;
    const database = client.db(this.dbName);

    // Ensure indexes
    await Promise.all([
      database.collection('event_settings').createIndex({ id: 1 }, { unique: true }),
      database.collection('speakers').createIndex({ id: 1 }, { unique: true }),
      database.collection('agendas').createIndex({ id: 1 }, { unique: true }),
      database.collection('sponsors').createIndex({ id: 1 }, { unique: true }),
      database.collection('exhibitors').createIndex({ id: 1 }, { unique: true }),
      database.collection('registrations').createIndex({ id: 1 }, { unique: true }),
      database.collection('registrations').createIndex({ email_lower: 1 }, { unique: true }),
      database.collection('registrations').createIndex({ registration_code: 1 }, { unique: true }),
      database.collection('admin_users').createIndex({ email_lower: 1 }, { unique: true }),
    ]);

    // Seed collections if empty
    const settingsCount = await database.collection('event_settings').countDocuments({ id: 1 });
    if (settingsCount === 0) {
      await database.collection('event_settings').insertOne({
        ...this.seed.defaultSettings,
        id: 1,
        updated_at: new Date().toISOString(),
      });
    }

    const speakerCount = await database.collection('speakers').countDocuments();
    if (speakerCount === 0 && this.seed.speakers.length > 0) {
      const now = new Date().toISOString();
      const speakerDocs = this.seed.speakers.map((s) => ({
        ...s,
        id: crypto.randomUUID(),
        created_at: now,
      }));
      await database.collection('speakers').insertMany(speakerDocs);
    }

    const agendaCount = await database.collection('agendas').countDocuments();
    if (agendaCount === 0) {
      const existingSpeakers = (await database
        .collection('speakers')
        .find(
          {},
          {
            projection: {
              _id: 0,
              id: 1,
              full_name: 1,
              title: 1,
              organization: 1,
              photo_url: 1,
              bio_id: 1,
            },
          }
        )
        .sort({ sort_order: 1 })
        .toArray()) as unknown as SeedSpeakerRef[];

      const agendaDocs = this.seed.buildAgendas(existingSpeakers).map((a) => ({
        ...a,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      }));
      if (agendaDocs.length > 0) {
        await database.collection('agendas').insertMany(agendaDocs);
      }
    }

    const sponsorCount = await database.collection('sponsors').countDocuments();
    if (sponsorCount === 0 && this.seed.sponsors.length > 0) {
      const now = new Date().toISOString();
      await database.collection('sponsors').insertMany(
        this.seed.sponsors.map((sp) => ({ ...sp, id: crypto.randomUUID(), created_at: now }))
      );
    }

    const exhibitorCount = await database.collection('exhibitors').countDocuments();
    if (exhibitorCount === 0 && this.seed.exhibitors.length > 0) {
      const now = new Date().toISOString();
      await database.collection('exhibitors').insertMany(
        this.seed.exhibitors.map((ex) => ({ ...ex, id: crypto.randomUUID(), created_at: now }))
      );
    }

    const regCount = await database.collection('registrations').countDocuments();
    if (regCount === 0 && this.seed.registrations.length > 0) {
      const now = new Date().toISOString();
      await database.collection('registrations').insertMany(
        this.seed.registrations.map((r) => ({
          ...r,
          id: crypto.randomUUID(),
          email_lower: r.email.trim().toLowerCase(),
          created_at: now,
        }))
      );
    }

    return database;
  }

  // ---- Event Settings ----
  async getEventSettings(): Promise<EventSettings> {
    const db = await this.getDb();
    const doc = await db.collection('event_settings').findOne({ id: 1 });
    if (!doc) return this.seed.defaultSettings;
    return stripMongoFields(doc) as unknown as EventSettings;
  }

  async updateEventSettings(updated: EventSettings): Promise<EventSettings> {
    const db = await this.getDb();
    const payload = { ...updated, id: 1, updated_at: new Date().toISOString() };
    await db
      .collection('event_settings')
      .updateOne({ id: 1 }, { $set: payload }, { upsert: true });
    return payload;
  }

  // ---- Speakers ----
  async listSpeakers(): Promise<Speaker[]> {
    const db = await this.getDb();
    const docs = await db
      .collection('speakers')
      .find({})
      .sort({ sort_order: 1, created_at: 1 })
      .toArray();
    return docs.map((d) => stripMongoFields(d) as unknown as Speaker);
  }

  async createSpeaker(input: Omit<Speaker, 'id'>): Promise<Speaker> {
    const db = await this.getDb();
    const doc = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() };
    await db.collection('speakers').insertOne(doc);
    return stripMongoFields(doc) as unknown as Speaker;
  }

  async updateSpeaker(id: string, input: Partial<Omit<Speaker, 'id'>>): Promise<Speaker | null> {
    const db = await this.getDb();
    const safeId = String(id);
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const [k, v] of Object.entries(input)) {
      if (v !== undefined) patch[k] = v;
    }
    const res = await db
      .collection('speakers')
      .findOneAndUpdate({ id: safeId }, { $set: patch }, { returnDocument: 'after' });
    if (!res) return null;
    const updatedSpeaker = stripMongoFields(res) as unknown as Speaker;
    if (input.full_name) {
      await db
        .collection('agendas')
        .updateMany({ speaker_id: safeId }, { $set: { speaker_name: String(input.full_name) } });
    }
    await db.collection('agendas').updateMany(
      { 'performers.speaker_id': safeId },
      {
        $set: {
          'performers.$[elem].name': updatedSpeaker.full_name,
          'performers.$[elem].title': updatedSpeaker.title,
          'performers.$[elem].organization': updatedSpeaker.organization,
          'performers.$[elem].photo_url': updatedSpeaker.photo_url,
        },
      },
      { arrayFilters: [{ 'elem.speaker_id': safeId }] }
    );
    return updatedSpeaker;
  }

  async deleteSpeaker(id: string): Promise<boolean> {
    const db = await this.getDb();
    const safeId = String(id);
    const res = await db.collection('speakers').deleteOne({ id: safeId });
    if (res.deletedCount > 0) {
      await db
        .collection('agendas')
        .updateMany({ speaker_id: safeId }, { $set: { speaker_id: null } });
    }
    return res.deletedCount > 0;
  }

  // ---- Agendas ----
  async listAgendas(): Promise<AgendaItem[]> {
    const db = await this.getDb();
    const docs = await db
      .collection('agendas')
      .find({})
      .sort({ sort_order: 1, time_slot: 1 })
      .toArray();
    return docs.map((d) => normalizeMongoAgenda(d as Record<string, unknown>));
  }

  async createAgenda(input: Omit<AgendaItem, 'id'>): Promise<AgendaItem> {
    const db = await this.getDb();
    const doc = {
      ...input,
      performers: Array.isArray(input.performers) ? input.performers : [],
      location_room: input.location_room || 'Plenary Hall · JICC',
      session_detail_id: input.session_detail_id || '',
      session_detail_en: input.session_detail_en || '',
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    await db.collection('agendas').insertOne(doc);
    return normalizeMongoAgenda(doc as unknown as Record<string, unknown>);
  }

  async updateAgenda(id: string, input: Partial<Omit<AgendaItem, 'id'>>): Promise<AgendaItem | null> {
    const db = await this.getDb();
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const [k, v] of Object.entries(input)) {
      if (v !== undefined) patch[k] = v;
    }
    const res = await db
      .collection('agendas')
      .findOneAndUpdate({ id: String(id) }, { $set: patch }, { returnDocument: 'after' });
    return res ? normalizeMongoAgenda(res as Record<string, unknown>) : null;
  }

  async deleteAgenda(id: string): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.collection('agendas').deleteOne({ id: String(id) });
    return res.deletedCount > 0;
  }

  // ---- Sponsors ----
  async listSponsors(): Promise<Sponsor[]> {
    const db = await this.getDb();
    const docs = await db
      .collection('sponsors')
      .find({})
      .sort({ sort_order: 1, created_at: 1 })
      .toArray();
    return docs.map((d) => stripMongoFields(d) as unknown as Sponsor);
  }

  async createSponsor(input: Omit<Sponsor, 'id'>): Promise<Sponsor> {
    const db = await this.getDb();
    const doc = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() };
    await db.collection('sponsors').insertOne(doc);
    return stripMongoFields(doc) as unknown as Sponsor;
  }

  async updateSponsor(id: string, input: Partial<Omit<Sponsor, 'id'>>): Promise<Sponsor | null> {
    const db = await this.getDb();
    const patch: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input)) {
      if (v !== undefined) patch[k] = v;
    }
    const res = await db
      .collection('sponsors')
      .findOneAndUpdate({ id: String(id) }, { $set: patch }, { returnDocument: 'after' });
    return res ? (stripMongoFields(res) as unknown as Sponsor) : null;
  }

  async deleteSponsor(id: string): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.collection('sponsors').deleteOne({ id: String(id) });
    return res.deletedCount > 0;
  }

  // ---- Exhibitors ----
  async listExhibitors(): Promise<Exhibitor[]> {
    const db = await this.getDb();
    const docs = await db
      .collection('exhibitors')
      .find({})
      .sort({ booth_number: 1, sort_order: 1 })
      .toArray();
    return docs.map((d) => stripMongoFields(d) as unknown as Exhibitor);
  }

  async createExhibitor(input: Omit<Exhibitor, 'id'>): Promise<Exhibitor> {
    const db = await this.getDb();
    const doc = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() };
    await db.collection('exhibitors').insertOne(doc);
    return stripMongoFields(doc) as unknown as Exhibitor;
  }

  async updateExhibitor(id: string, input: Partial<Omit<Exhibitor, 'id'>>): Promise<Exhibitor | null> {
    const db = await this.getDb();
    const patch: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input)) {
      if (v !== undefined) patch[k] = v;
    }
    const res = await db
      .collection('exhibitors')
      .findOneAndUpdate({ id: String(id) }, { $set: patch }, { returnDocument: 'after' });
    return res ? (stripMongoFields(res) as unknown as Exhibitor) : null;
  }

  async deleteExhibitor(id: string): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.collection('exhibitors').deleteOne({ id: String(id) });
    return res.deletedCount > 0;
  }

  // ---- Registrations ----
  async countRegistrations(): Promise<number> {
    const db = await this.getDb();
    return db.collection('registrations').countDocuments();
  }

  async listRegistrations(search?: string, category?: string): Promise<Registration[]> {
    const db = await this.getDb();
    const filter: Record<string, unknown> = {};
    if (category && category !== 'All') {
      filter.participant_category = String(category);
    }
    if (search && search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { full_name: pattern },
        { email: pattern },
        { institution: pattern },
        { registration_code: pattern },
      ];
    }
    const docs = await db
      .collection('registrations')
      .find(filter)
      .sort({ created_at: -1 })
      .toArray();
    return docs.map((d) => stripMongoFields(d) as unknown as Registration);
  }

  async findRegistrationByCodeAndEmail(code: string, email: string): Promise<Registration | null> {
    const db = await this.getDb();
    const doc = await db.collection('registrations').findOne({
      registration_code: String(code).trim().toUpperCase(),
      email_lower: String(email).trim().toLowerCase(),
    });
    return doc ? (stripMongoFields(doc) as unknown as Registration) : null;
  }

  async createRegistration(
    input: {
      full_name: string;
      email: string;
      whatsapp: string;
      institution: string;
      job_position: string;
      participant_category: ParticipantCategory;
      country: string;
      registration_type: RegistrationType;
    },
    maxCapacity: number,
    registrationCode: string
  ): Promise<
    | { ok: true; registration: Registration }
    | { ok: false; code: 'DUPLICATE_EMAIL' | 'CAPACITY_FULL'; message: string }
  > {
    const db = await this.getDb();
    const normalizedEmail = String(input.email).trim().toLowerCase();

    const existing = await db
      .collection('registrations')
      .findOne({ email_lower: normalizedEmail }, { projection: { _id: 1 } });
    if (existing) {
      return {
        ok: false,
        code: 'DUPLICATE_EMAIL',
        message: 'Email address is already registered for CLOUDX 2026.',
      };
    }

    const total = await db.collection('registrations').countDocuments();
    if (total >= maxCapacity) {
      return {
        ok: false,
        code: 'CAPACITY_FULL',
        message: `Registration capacity of ${maxCapacity} participants has been reached.`,
      };
    }

    const record: Registration & { email_lower: string } = {
      id: crypto.randomUUID(),
      registration_code: registrationCode,
      full_name: String(input.full_name).trim(),
      email: normalizedEmail,
      email_lower: normalizedEmail,
      whatsapp: String(input.whatsapp).trim(),
      institution: String(input.institution).trim(),
      job_position: String(input.job_position).trim(),
      participant_category: input.participant_category,
      country: String(input.country).trim(),
      registration_type: input.registration_type,
      status: 'Confirmed',
      created_at: new Date().toISOString(),
    };

    try {
      await db.collection('registrations').insertOne(record);
    } catch (err: unknown) {
      const code = (err as { code?: number })?.code;
      if (code === 11000) {
        return {
          ok: false,
          code: 'DUPLICATE_EMAIL',
          message: 'Email address is already registered for CLOUDX 2026.',
        };
      }
      throw new Error('Failed to save registration');
    }

    return {
      ok: true,
      registration: stripMongoFields(record as unknown as Record<string, unknown>) as unknown as Registration,
    };
  }

  async deleteRegistration(id: string): Promise<boolean> {
    const db = await this.getDb();
    const res = await db.collection('registrations').deleteOne({ id: String(id) });
    return res.deletedCount > 0;
  }

  // ---- Admin Users ----
  async countAdmins(): Promise<number> {
    const db = await this.getDb();
    return db.collection('admin_users').countDocuments();
  }

  async findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection('admin_users')
      .findOne({ email_lower: String(email).trim().toLowerCase() });
    return doc ? (stripMongoFields(doc) as unknown as AdminUserRecord) : null;
  }

  async createInitialAdmin(
    email: string,
    fullName: string,
    passwordHash: string
  ): Promise<AdminUserRecord | null> {
    const db = await this.getDb();
    const count = await db.collection('admin_users').countDocuments();
    if (count > 0) return null;

    const normalized = String(email).trim().toLowerCase();
    const doc = {
      id: crypto.randomUUID(),
      email: normalized,
      email_lower: normalized,
      full_name: String(fullName).trim(),
      password_hash: passwordHash,
      role: 'admin',
      created_at: new Date().toISOString(),
    };
    try {
      await db.collection('admin_users').insertOne(doc);
    } catch (err: unknown) {
      if ((err as { code?: number })?.code === 11000) return null;
      throw err;
    }
    return stripMongoFields(doc) as unknown as AdminUserRecord;
  }
}
