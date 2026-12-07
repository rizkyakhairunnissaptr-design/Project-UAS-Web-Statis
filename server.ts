import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import multer from 'multer';
import {
  db,
  INITIAL_NEWS,
  PARTICIPANT_CATEGORIES,
  REGISTRATION_TYPES,
} from './server/db.ts';
import type {
  ParticipantCategory,
  RegistrationType,
  SponsorTier,
} from './src/types/cloudx.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback signing secret if SESSION_SECRET is unset (never hardcoded)
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const UPLOADS_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'cloudx-uploads')
  : path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// ---- Security helpers ----
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

interface AdminTokenPayload {
  sub: string;
  email: string;
  full_name: string;
  role: string;
  exp: number;
}

function signAdminToken(payload: Omit<AdminTokenPayload, 'exp'>): string {
  const fullPayload: AdminTokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as AdminTokenPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('/api/uploads/')
  ) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeWebsiteUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_REGEX = /^\+?[0-9\s\-()]{8,20}$/;

function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  // Mitigate spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

interface AuthedRequest extends Request {
  admin?: AdminTokenPayload;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing admin token' });
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
  req.admin = payload;
  next();
}

const ALLOWED_MIMES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIMES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images up to 2MB are allowed.'));
    }
  },
});

export async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // ---- Safe static serving for uploaded media ----
  app.get('/api/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename)) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      return res.status(404).json({ error: 'File not found' });
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(resolved);
  });

  // ---- Health Check ----
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: db.getMode() });
  });

  // ---- Public Event Data ----
  app.get('/api/event', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const [settings, speakers, agendas, sponsors, exhibitors, registeredCount] =
        await Promise.all([
          db.getEventSettings(),
          db.listSpeakers(),
          db.listAgendas(),
          db.listSponsors(),
          db.listExhibitors(),
          db.countRegistrations(),
        ]);

      const maxCapacity = settings.max_capacity || 500;
      res.json({
        settings,
        speakers,
        agendas,
        sponsors,
        exhibitors,
        news: INITIAL_NEWS,
        capacity: {
          registeredCount,
          maxCapacity,
          remainingCapacity: Math.max(0, maxCapacity - registeredCount),
        },
      });
    } catch (error) {
      console.error('GET /api/event failed:', error);
      res.status(500).json({ error: 'Unable to load event data.' });
    }
  });

  // ---- Public Registration ----
  app.post('/api/registrations', async (req, res) => {
    try {
      const {
        full_name,
        email,
        whatsapp,
        institution,
        job_position,
        participant_category,
        country,
        registration_type,
      } = req.body ?? {};

      const errors: Record<string, string> = {};
      if (!full_name || typeof full_name !== 'string' || full_name.trim().length < 2) {
        errors.full_name = 'Full name must be at least 2 characters.';
      }
      if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        errors.email = 'Please provide a valid email address.';
      }
      if (!whatsapp || typeof whatsapp !== 'string' || !WHATSAPP_REGEX.test(whatsapp.trim())) {
        errors.whatsapp = 'Please provide a valid WhatsApp number (e.g. +6281234567890).';
      }
      if (!institution || typeof institution !== 'string' || institution.trim().length < 2) {
        errors.institution = 'Institution or company name is required.';
      }
      if (!job_position || typeof job_position !== 'string' || job_position.trim().length < 2) {
        errors.job_position = 'Job position or student major is required.';
      }
      if (!PARTICIPANT_CATEGORIES.includes(participant_category as ParticipantCategory)) {
        errors.participant_category = 'Please select a valid participant category.';
      }
      if (!country || typeof country !== 'string' || country.trim().length < 2) {
        errors.country = 'Country is required.';
      }
      if (!REGISTRATION_TYPES.includes(registration_type as RegistrationType)) {
        errors.registration_type = 'Please select a valid registration type.';
      }

      if (Object.keys(errors).length > 0) {
        return res.status(400).json({ error: 'Validation failed', fields: errors });
      }

      const result = await db.createRegistration({
        full_name,
        email,
        whatsapp,
        institution,
        job_position,
        participant_category,
        country,
        registration_type,
      });

      if (!result.ok) {
        const status = result.code === 'DUPLICATE_EMAIL' ? 409 : 400;
        return res.status(status).json({ error: result.message, code: result.code });
      }

      return res.status(201).json({ registration: result.registration });
    } catch (error) {
      console.error('POST /api/registrations failed:', error);
      return res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
  });

  app.get('/api/registrations/verify', async (req, res) => {
    try {
      const code = String(req.query.code || '').trim();
      const email = String(req.query.email || '').trim();
      if (!code || !email || !EMAIL_REGEX.test(email)) {
        return res.status(400).json({ error: 'Provide both registration code and valid email.' });
      }
      const record = await db.findRegistrationByCodeAndEmail(code, email);
      if (!record) {
        return res.status(404).json({ error: 'No matching registration found.' });
      }
      return res.json({ registration: record });
    } catch (error) {
      console.error('GET /api/registrations/verify failed:', error);
      return res.status(500).json({ error: 'Unable to verify registration.' });
    }
  });

  // ---- Admin Authentication ----
  app.get('/api/admin/auth/status', async (_req, res) => {
    try {
      const envEmail = process.env.ADMIN_EMAIL?.trim();
      const envPass = process.env.ADMIN_PASSCODE?.trim();
      const envOverrideActive = Boolean(envEmail && envPass);
      const adminCount = await db.countAdmins();
      res.json({
        needsSetup: !envOverrideActive && adminCount === 0,
        envOverrideActive,
      });
    } catch (error) {
      console.error('GET /api/admin/auth/status failed:', error);
      res.status(500).json({ error: 'Unable to check admin status.' });
    }
  });

  app.post('/api/admin/auth/setup', async (req, res) => {
    try {
      const envEmail = process.env.ADMIN_EMAIL?.trim();
      const envPass = process.env.ADMIN_PASSCODE?.trim();
      if (envEmail && envPass) {
        return res
          .status(403)
          .json({ error: 'Admin account is managed by environment configuration.' });
      }

      const { email, full_name, password } = req.body ?? {};
      if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        return res.status(400).json({ error: 'Valid admin email is required.' });
      }
      if (!full_name || typeof full_name !== 'string' || full_name.trim().length < 2) {
        return res.status(400).json({ error: 'Admin full name is required.' });
      }
      if (!password || typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters.' });
      }

      const passwordHash = hashPassword(password);
      const created = await db.createInitialAdmin(email, full_name, passwordHash);
      if (!created) {
        return res.status(409).json({ error: 'Admin account has already been configured.' });
      }

      const token = signAdminToken({
        sub: created.id,
        email: created.email,
        full_name: created.full_name,
        role: created.role,
      });

      return res.status(201).json({
        token,
        admin: {
          id: created.id,
          email: created.email,
          full_name: created.full_name,
          role: created.role,
        },
      });
    } catch (error) {
      console.error('POST /api/admin/auth/setup failed:', error);
      return res.status(500).json({ error: 'Unable to complete admin setup.' });
    }
  });

  app.post('/api/admin/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body ?? {};
      if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const envPass = process.env.ADMIN_PASSCODE?.trim();

      // Environment override takes precedence when configured
      if (envEmail && envPass) {
        const emailMatch = normalizedEmail === envEmail;
        const passBuf = Buffer.from(password);
        const envBuf = Buffer.from(envPass);
        const passMatch =
          passBuf.length === envBuf.length && crypto.timingSafeEqual(passBuf, envBuf);

        if (emailMatch && passMatch) {
          const admin = {
            id: 'env-admin',
            email: envEmail,
            full_name: 'CLOUDX Administrator',
            role: 'admin',
          };
          const token = signAdminToken({
            sub: admin.id,
            email: admin.email,
            full_name: admin.full_name,
            role: admin.role,
          });
          return res.json({ token, admin });
        }
        return res.status(401).json({ error: 'Invalid admin credentials.' });
      }

      const record = await db.findAdminByEmail(normalizedEmail);
      if (!record || !verifyPassword(password, record.password_hash)) {
        return res.status(401).json({ error: 'Invalid admin email or password.' });
      }

      const token = signAdminToken({
        sub: record.id,
        email: record.email,
        full_name: record.full_name,
        role: record.role,
      });
      return res.json({
        token,
        admin: {
          id: record.id,
          email: record.email,
          full_name: record.full_name,
          role: record.role,
        },
      });
    } catch (error) {
      console.error('POST /api/admin/auth/login failed:', error);
      return res.status(500).json({ error: 'Login failed. Please try again.' });
    }
  });

  app.get('/api/admin/auth/me', requireAdmin, (req: AuthedRequest, res) => {
    res.json({
      admin: {
        id: req.admin!.sub,
        email: req.admin!.email,
        full_name: req.admin!.full_name,
        role: req.admin!.role,
      },
    });
  });

  // ---- Protected Admin Routes ----
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    try {
      const overview = await db.getAdminOverview();
      res.json(overview);
    } catch (error) {
      console.error('GET /api/admin/overview failed:', error);
      res.status(500).json({ error: 'Failed to load dashboard overview.' });
    }
  });

  app.get('/api/admin/registrations', requireAdmin, async (req, res) => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const registrations = await db.listRegistrations(search, category);
      res.json({ registrations });
    } catch (error) {
      console.error('GET /api/admin/registrations failed:', error);
      res.status(500).json({ error: 'Failed to load registrations.' });
    }
  });

  app.get('/api/admin/registrations/export', requireAdmin, async (req, res) => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const registrations = await db.listRegistrations(search, category);

      const headers = [
        'Registration Code',
        'Full Name',
        'Email',
        'WhatsApp',
        'Institution / Company',
        'Job Position / Student',
        'Participant Category',
        'Country',
        'Registration Type',
        'Status',
        'Registered At',
      ];

      const lines = [
        headers.join(','),
        ...registrations.map((r) =>
          [
            r.registration_code,
            r.full_name,
            r.email,
            r.whatsapp,
            r.institution,
            r.job_position,
            r.participant_category,
            r.country,
            r.registration_type,
            r.status,
            r.created_at,
          ]
            .map(csvEscape)
            .join(',')
        ),
      ];

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="cloudx-2026-participants.csv"'
      );
      res.send('\uFEFF' + lines.join('\r\n'));
    } catch (error) {
      console.error('GET /api/admin/registrations/export failed:', error);
      res.status(500).json({ error: 'Failed to export CSV.' });
    }
  });

  app.delete('/api/admin/registrations/:id', requireAdmin, async (req, res) => {
    try {
      const deleted = await db.deleteRegistration(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Registration not found.' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('DELETE /api/admin/registrations/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete registration.' });
    }
  });

  // ---- Media Upload (Speaker photos / Sponsor logos) ----
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    upload.single('file')(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Upload failed.' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'No image file provided.' });
      }
      const ext = ALLOWED_MIMES[req.file.mimetype];
      if (!ext) {
        return res.status(400).json({ error: 'Unsupported image format.' });
      }

      const filename = `cloudx_${crypto.randomBytes(12).toString('hex')}${ext}`;

      try {
        const supabase = db.getSupabaseClient();
        if (supabase) {
          const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'cloudx-media';
          const { error } = await supabase.storage
            .from(bucket)
            .upload(filename, req.file.buffer, {
              contentType: req.file.mimetype,
              upsert: false,
            });
          if (error) {
            throw new Error(error.message);
          }
          const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
          return res.status(201).json({ url: data.publicUrl });
        }

        const destPath = path.resolve(UPLOADS_DIR, filename);
        if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
          return res.status(400).json({ error: 'Invalid upload destination.' });
        }
        fs.writeFileSync(destPath, req.file.buffer);
        return res.status(201).json({ url: `/api/uploads/${filename}` });
      } catch (uploadError) {
        console.error('Upload error:', uploadError);
        return res.status(500).json({ error: 'Failed to store uploaded file.' });
      }
    });
  });

  // ---- Admin Speakers CRUD ----
  app.post('/api/admin/speakers', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      if (!b.full_name || !b.title || !b.organization || !b.category || !b.topic) {
        return res.status(400).json({ error: 'All required speaker fields must be provided.' });
      }
      if (!isSafeImageUrl(b.photo_url || '')) {
        return res.status(400).json({ error: 'Invalid photo URL.' });
      }
      const speaker = await db.createSpeaker({
        full_name: String(b.full_name).trim(),
        title: String(b.title).trim(),
        organization: String(b.organization).trim(),
        category: String(b.category).trim(),
        topic: String(b.topic).trim(),
        bio_id: String(b.bio_id || b.bio_en || '').trim(),
        bio_en: String(b.bio_en || b.bio_id || '').trim(),
        photo_url: String(b.photo_url || '').trim(),
        is_keynote: Boolean(b.is_keynote),
        sort_order: Number(b.sort_order) || 10,
      });
      res.status(201).json({ speaker });
    } catch (error) {
      console.error('POST /api/admin/speakers failed:', error);
      res.status(500).json({ error: 'Failed to add speaker.' });
    }
  });

  app.put('/api/admin/speakers/:id', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      if (b.photo_url !== undefined && !isSafeImageUrl(String(b.photo_url))) {
        return res.status(400).json({ error: 'Invalid photo URL.' });
      }
      const speaker = await db.updateSpeaker(req.params.id, {
        full_name: b.full_name !== undefined ? String(b.full_name).trim() : undefined,
        title: b.title !== undefined ? String(b.title).trim() : undefined,
        organization: b.organization !== undefined ? String(b.organization).trim() : undefined,
        category: b.category !== undefined ? String(b.category).trim() : undefined,
        topic: b.topic !== undefined ? String(b.topic).trim() : undefined,
        bio_id: b.bio_id !== undefined ? String(b.bio_id).trim() : undefined,
        bio_en: b.bio_en !== undefined ? String(b.bio_en).trim() : undefined,
        photo_url: b.photo_url !== undefined ? String(b.photo_url).trim() : undefined,
        is_keynote: b.is_keynote !== undefined ? Boolean(b.is_keynote) : undefined,
        sort_order: b.sort_order !== undefined ? Number(b.sort_order) : undefined,
      });
      if (!speaker) return res.status(404).json({ error: 'Speaker not found.' });
      res.json({ speaker });
    } catch (error) {
      console.error('PUT /api/admin/speakers/:id failed:', error);
      res.status(500).json({ error: 'Failed to update speaker.' });
    }
  });

  app.delete('/api/admin/speakers/:id', requireAdmin, async (req, res) => {
    try {
      const ok = await db.deleteSpeaker(req.params.id);
      if (!ok) return res.status(404).json({ error: 'Speaker not found.' });
      res.json({ success: true });
    } catch (error) {
      console.error('DELETE /api/admin/speakers/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete speaker.' });
    }
  });

  // ---- Admin Agendas CRUD ----
  const sanitizePerformers = (raw: unknown) => {
    if (!Array.isArray(raw)) return [];
    const list = [];
    for (const item of raw.slice(0, 12)) {
      if (!item || typeof item !== 'object') continue;
      const p = item as Record<string, unknown>;
      const name = String(p.name || '').trim();
      if (!name) continue;
      const photoUrl = String(p.photo_url || '').trim();
      if (!isSafeImageUrl(photoUrl)) {
        throw new Error('Invalid performer photo URL.');
      }
      list.push({
        id: String(p.id || crypto.randomUUID()),
        speaker_id: p.speaker_id ? String(p.speaker_id) : null,
        name,
        role: String(p.role || 'Pembicara').trim(),
        title: String(p.title || '').trim(),
        organization: String(p.organization || '').trim(),
        photo_url: photoUrl,
        bio: String(p.bio || '').trim(),
      });
    }
    return list;
  };

  app.post('/api/admin/agendas', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      if (!b.time_slot || !b.title || !b.category) {
        return res.status(400).json({ error: 'Time slot, title, and category are required.' });
      }
      const performers = sanitizePerformers(b.performers);
      const derivedSpeakerName =
        String(b.speaker_name || '').trim() ||
        performers.map((p) => p.name).join(', ');
      const primarySpeakerId =
        b.speaker_id
          ? String(b.speaker_id)
          : performers.find((p) => p.speaker_id)?.speaker_id ?? null;

      const agenda = await db.createAgenda({
        time_slot: String(b.time_slot).trim(),
        title: String(b.title).trim(),
        description_id: String(b.description_id || b.description_en || '').trim(),
        description_en: String(b.description_en || b.description_id || '').trim(),
        session_detail_id: String(b.session_detail_id || '').trim(),
        session_detail_en: String(b.session_detail_en || '').trim(),
        location_room: String(b.location_room || 'Plenary Hall · JICC').trim(),
        speaker_id: primarySpeakerId,
        speaker_name: derivedSpeakerName,
        performers,
        category: String(b.category).trim(),
        sort_order: Number(b.sort_order) || 20,
      });
      res.status(201).json({ agenda });
    } catch (error) {
      console.error('POST /api/admin/agendas failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to add agenda item.';
      res.status(message.includes('URL') ? 400 : 500).json({ error: message });
    }
  });

  app.put('/api/admin/agendas/:id', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      const performers =
        b.performers !== undefined ? sanitizePerformers(b.performers) : undefined;
      const derivedSpeakerName =
        b.speaker_name !== undefined && String(b.speaker_name).trim()
          ? String(b.speaker_name).trim()
          : performers !== undefined
            ? performers.map((p) => p.name).join(', ')
            : undefined;
      const derivedSpeakerId =
        b.speaker_id !== undefined
          ? b.speaker_id || null
          : performers !== undefined
            ? performers.find((p) => p.speaker_id)?.speaker_id ?? null
            : undefined;

      const agenda = await db.updateAgenda(req.params.id, {
        time_slot: b.time_slot !== undefined ? String(b.time_slot).trim() : undefined,
        title: b.title !== undefined ? String(b.title).trim() : undefined,
        description_id:
          b.description_id !== undefined ? String(b.description_id).trim() : undefined,
        description_en:
          b.description_en !== undefined ? String(b.description_en).trim() : undefined,
        session_detail_id:
          b.session_detail_id !== undefined ? String(b.session_detail_id).trim() : undefined,
        session_detail_en:
          b.session_detail_en !== undefined ? String(b.session_detail_en).trim() : undefined,
        location_room:
          b.location_room !== undefined ? String(b.location_room).trim() : undefined,
        speaker_id: derivedSpeakerId,
        speaker_name: derivedSpeakerName,
        performers,
        category: b.category !== undefined ? String(b.category).trim() : undefined,
        sort_order: b.sort_order !== undefined ? Number(b.sort_order) : undefined,
      });
      if (!agenda) return res.status(404).json({ error: 'Agenda item not found.' });
      res.json({ agenda });
    } catch (error) {
      console.error('PUT /api/admin/agendas/:id failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to update agenda item.';
      res.status(message.includes('URL') ? 400 : 500).json({ error: message });
    }
  });

  app.delete('/api/admin/agendas/:id', requireAdmin, async (req, res) => {
    try {
      const ok = await db.deleteAgenda(req.params.id);
      if (!ok) return res.status(404).json({ error: 'Agenda item not found.' });
      res.json({ success: true });
    } catch (error) {
      console.error('DELETE /api/admin/agendas/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete agenda item.' });
    }
  });

  // ---- Admin Sponsors CRUD ----
  app.post('/api/admin/sponsors', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      const validTiers: SponsorTier[] = ['Main Sponsor', 'Supporting Sponsor', 'Media Partner'];
      if (!b.name || !validTiers.includes(b.tier)) {
        return res.status(400).json({ error: 'Sponsor name and valid tier are required.' });
      }
      if (!isSafeImageUrl(b.logo_url || '') || !isSafeWebsiteUrl(b.website_url || '')) {
        return res.status(400).json({ error: 'Invalid logo or website URL.' });
      }
      const sponsor = await db.createSponsor({
        name: String(b.name).trim(),
        tier: b.tier as SponsorTier,
        description: String(b.description || '').trim(),
        logo_url: String(b.logo_url || '').trim(),
        website_url: String(b.website_url || '').trim(),
        sort_order: Number(b.sort_order) || 10,
      });
      res.status(201).json({ sponsor });
    } catch (error) {
      console.error('POST /api/admin/sponsors failed:', error);
      res.status(500).json({ error: 'Failed to create sponsor.' });
    }
  });

  app.put('/api/admin/sponsors/:id', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      if (b.logo_url !== undefined && !isSafeImageUrl(String(b.logo_url))) {
        return res.status(400).json({ error: 'Invalid logo URL.' });
      }
      if (b.website_url !== undefined && !isSafeWebsiteUrl(String(b.website_url))) {
        return res.status(400).json({ error: 'Invalid website URL.' });
      }
      const sponsor = await db.updateSponsor(req.params.id, {
        name: b.name !== undefined ? String(b.name).trim() : undefined,
        tier: b.tier,
        description: b.description !== undefined ? String(b.description).trim() : undefined,
        logo_url: b.logo_url !== undefined ? String(b.logo_url).trim() : undefined,
        website_url: b.website_url !== undefined ? String(b.website_url).trim() : undefined,
        sort_order: b.sort_order !== undefined ? Number(b.sort_order) : undefined,
      });
      if (!sponsor) return res.status(404).json({ error: 'Sponsor not found.' });
      res.json({ sponsor });
    } catch (error) {
      console.error('PUT /api/admin/sponsors/:id failed:', error);
      res.status(500).json({ error: 'Failed to update sponsor.' });
    }
  });

  app.delete('/api/admin/sponsors/:id', requireAdmin, async (req, res) => {
    try {
      const ok = await db.deleteSponsor(req.params.id);
      if (!ok) return res.status(404).json({ error: 'Sponsor not found.' });
      res.json({ success: true });
    } catch (error) {
      console.error('DELETE /api/admin/sponsors/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete sponsor.' });
    }
  });

  // ---- Admin Exhibitors CRUD ----
  app.post('/api/admin/exhibitors', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      if (!b.company_name || !b.category || !b.booth_number) {
        return res.status(400).json({ error: 'Company name, category, and booth number are required.' });
      }
      if (!isSafeImageUrl(b.logo_url || '') || !isSafeWebsiteUrl(b.website_url || '')) {
        return res.status(400).json({ error: 'Invalid logo or website URL.' });
      }
      const exhibitor = await db.createExhibitor({
        company_name: String(b.company_name).trim(),
        category: String(b.category).trim(),
        booth_number: String(b.booth_number).trim().toUpperCase(),
        description: String(b.description || '').trim(),
        logo_url: String(b.logo_url || '').trim(),
        website_url: String(b.website_url || '').trim(),
        sort_order: Number(b.sort_order) || 25,
      });
      res.status(201).json({ exhibitor });
    } catch (error) {
      console.error('POST /api/admin/exhibitors failed:', error);
      res.status(500).json({ error: 'Failed to create exhibitor.' });
    }
  });

  app.put('/api/admin/exhibitors/:id', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      if (b.logo_url !== undefined && !isSafeImageUrl(String(b.logo_url))) {
        return res.status(400).json({ error: 'Invalid logo URL.' });
      }
      if (b.website_url !== undefined && !isSafeWebsiteUrl(String(b.website_url))) {
        return res.status(400).json({ error: 'Invalid website URL.' });
      }
      const exhibitor = await db.updateExhibitor(req.params.id, {
        company_name: b.company_name !== undefined ? String(b.company_name).trim() : undefined,
        category: b.category !== undefined ? String(b.category).trim() : undefined,
        booth_number:
          b.booth_number !== undefined ? String(b.booth_number).trim().toUpperCase() : undefined,
        description: b.description !== undefined ? String(b.description).trim() : undefined,
        logo_url: b.logo_url !== undefined ? String(b.logo_url).trim() : undefined,
        website_url: b.website_url !== undefined ? String(b.website_url).trim() : undefined,
        sort_order: b.sort_order !== undefined ? Number(b.sort_order) : undefined,
      });
      if (!exhibitor) return res.status(404).json({ error: 'Exhibitor not found.' });
      res.json({ exhibitor });
    } catch (error) {
      console.error('PUT /api/admin/exhibitors/:id failed:', error);
      res.status(500).json({ error: 'Failed to update exhibitor.' });
    }
  });

  app.delete('/api/admin/exhibitors/:id', requireAdmin, async (req, res) => {
    try {
      const ok = await db.deleteExhibitor(req.params.id);
      if (!ok) return res.status(404).json({ error: 'Exhibitor not found.' });
      res.json({ success: true });
    } catch (error) {
      console.error('DELETE /api/admin/exhibitors/:id failed:', error);
      res.status(500).json({ error: 'Failed to delete exhibitor.' });
    }
  });

  // ---- Admin Event Settings ----
  app.put('/api/admin/event-settings', requireAdmin, async (req, res) => {
    try {
      const b = req.body ?? {};
      const maxCap = b.max_capacity !== undefined ? Number(b.max_capacity) : undefined;
      if (maxCap !== undefined && (!Number.isInteger(maxCap) || maxCap < 10 || maxCap > 10000)) {
        return res.status(400).json({ error: 'Max capacity must be between 10 and 10,000.' });
      }
      const updated = await db.updateEventSettings({
        event_name: b.event_name !== undefined ? String(b.event_name).trim() : undefined,
        tagline: b.tagline !== undefined ? String(b.tagline).trim() : undefined,
        subtitle: b.subtitle !== undefined ? String(b.subtitle).trim() : undefined,
        theme: b.theme !== undefined ? String(b.theme).trim() : undefined,
        event_date: b.event_date !== undefined ? String(b.event_date).trim() : undefined,
        event_date_display_id:
          b.event_date_display_id !== undefined
            ? String(b.event_date_display_id).trim()
            : undefined,
        event_date_display_en:
          b.event_date_display_en !== undefined
            ? String(b.event_date_display_en).trim()
            : undefined,
        event_time: b.event_time !== undefined ? String(b.event_time).trim() : undefined,
        venue_name: b.venue_name !== undefined ? String(b.venue_name).trim() : undefined,
        venue_address: b.venue_address !== undefined ? String(b.venue_address).trim() : undefined,
        event_format: b.event_format !== undefined ? String(b.event_format).trim() : undefined,
        max_capacity: maxCap,
        target_exhibitors:
          b.target_exhibitors !== undefined ? Number(b.target_exhibitors) : undefined,
        organizer: b.organizer !== undefined ? String(b.organizer).trim() : undefined,
        description_id:
          b.description_id !== undefined ? String(b.description_id).trim() : undefined,
        description_en:
          b.description_en !== undefined ? String(b.description_en).trim() : undefined,
        contact_email: b.contact_email !== undefined ? String(b.contact_email).trim() : undefined,
        contact_phone: b.contact_phone !== undefined ? String(b.contact_phone).trim() : undefined,
      });
      res.json({ settings: updated });
    } catch (error) {
      console.error('PUT /api/admin/event-settings failed:', error);
      res.status(500).json({ error: 'Failed to update event settings.' });
    }
  });

  return app;
}

async function startServer() {
  const app = await createApp();

  // ---- Frontend Serving (Vite Dev Middleware or Production Dist) ----
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
      plugins: [
        {
          name: 'disable-hmr-ws-client',
          enforce: 'post',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs')) {
              return code.replace(
                'transport.connect(createHMRHandler(handleMessage));',
                '/* HMR WebSocket disabled in middleware mode */'
              );
            }
            return null;
          },
        },
      ],
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CLOUDX 2026 server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start CLOUDX 2026 server:', err);
    process.exit(1);
  });
}
