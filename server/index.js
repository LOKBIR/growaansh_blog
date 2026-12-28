import 'dotenv/config';
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import connectPgSimple from 'connect-pg-simple';
import express from 'express';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import pg from 'pg';

const { Pool } = pg;
const port = Number(process.env.PORT || process.env.API_PORT || 3001);
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const sessionSecret = process.env.SESSION_SECRET;
const databaseUrl = process.env.DATABASE_URL;
const dummyPasswordHash = bcrypt.hash('invalid-admin-password', 12);

if (!databaseUrl) throw new Error('DATABASE_URL must be set in .env.');
if (!email || !email.includes('@')) throw new Error('ADMIN_EMAIL must be a valid email address.');
if (!password || password.length < 12) {
  throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
}
if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters.');
}

const pool = new Pool({
  connectionString: databaseUrl,
  connectionTimeoutMillis: 5000,
  max: Number(process.env.PGPOOL_MAX || 5),
});

const app = express();
app.set('trust proxy', 1);
const PgSession = connectPgSimple(session);
const cookieName = 'growaansh.sid';

app.disable('x-powered-by');

const isProduction = process.env.NODE_ENV === 'production';
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  const scriptSrc = isProduction
    ? "'self'"
    : "'self' 'unsafe-inline' 'unsafe-eval'";
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' http://127.0.0.1:3001 http://localhost:3001 https: ws: wss:",
      'frame-src https://www.google.com https://maps.google.com',
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ')
  );
  next();
});

app.use(express.json({ limit: '100mb' }));
app.use(
  session({
    name: cookieName,
    store: new PgSession({
      pool,
      tableName: 'admin_sessions',
      createTableIfMissing: false,
    }),
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 8 * 60 * 60 * 1000,
    },
  })
);

const SESSION_IDLE_MS = 10 * 60 * 1000;
const SESSION_POLLING_PATH = /^\/api\/admin\/(notifications|analytics)(\/|$|\?)/;

app.use((req, res, next) => {
  const currentSession = req.session;
  if (!currentSession?.adminId) return next();

  const now = Date.now();
  const lastActive =
    typeof currentSession.lastActive === 'number' ? currentSession.lastActive : now;

  if (now - lastActive > SESSION_IDLE_MS) {
    return currentSession.destroy(() => {
      res.clearCookie(cookieName, { path: '/' });
      if (req.path.startsWith('/api/')) {
        return res.status(401).json({ error: 'Your admin session expired. Please sign in again.' });
      }
      next();
    });
  }

  if (!SESSION_POLLING_PATH.test(req.path)) {
    currentSession.lastActive = now;
    currentSession.cookie.maxAge = SESSION_IDLE_MS;
  }
  next();
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Try again later.' },
});

const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});

const analyticsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many analytics events. Please try again later.' },
});

const requireAdmin = (req, res, next) => {
  if (!req.session.adminId || req.session.adminEmail !== email) {
    return res.status(401).json({ error: 'Admin sign-in is required.' });
  }
  next();
};

const notifyAdmins = async ({ type, textEn, textNe }) => {
  try {
    await pool.query(
      `INSERT INTO admin_notifications (type, text_en, text_ne)
       VALUES ($1, $2, $3)`,
      [type, textEn, textNe]
    );
  } catch (error) {
    console.error('Unable to create admin notification:', error);
  }
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/contact', publicWriteLimiter, async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const service = typeof req.body?.service === 'string' ? req.body.service.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !email || !phone || !service) {
    return res.status(400).json({ error: 'Name, email, phone, and service are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO contact_inquiries (name, email, phone, service, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, phone, service, message, created_at`,
      [name, email, phone, service, message]
    );
    await notifyAdmins({
      type: 'inquiry',
      textEn: `New inquiry received from ${name} (${service}).`,
      textNe: `${name} बाट नयाँ सन्देश (${service}) प्राप्त भयो।`,
    });
    res.status(201).json({ inquiry: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/inquiries', requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, service, message, status, priority,
              follow_up_at, notes, is_read, created_at
       FROM contact_inquiries
       ORDER BY created_at DESC`
    );
    res.json({ inquiries: result.rows });
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/inquiries', requireAdmin, async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const service = typeof req.body?.service === 'string' ? req.body.service.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const status = typeof req.body?.status === 'string' ? req.body.status.trim() : 'New';
  const priority = typeof req.body?.priority === 'string' ? req.body.priority.trim() : 'Medium';
  const followUpAt = req.body?.followUpAt || null;
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';

  if (!name || !email || !phone || !service) {
    return res.status(400).json({ error: 'Name, email, phone, and service are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO contact_inquiries
         (name, email, phone, service, message, status, priority, follow_up_at, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, name, email, phone, service, message, status, priority,
                 follow_up_at, notes, is_read, created_at`,
      [name, email, phone, service, message, status, priority, followUpAt, notes]
    );
    res.status(201).json({ inquiry: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/admin/inquiries/:id/read', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'A valid inquiry ID is required.' });
  }

  const isRead = req.body?.read;
  if (typeof isRead !== 'boolean') {
    return res.status(400).json({ error: 'Read status is required.' });
  }

  try {
    const result = await pool.query(
      `UPDATE contact_inquiries
       SET is_read = $1,
           status = CASE WHEN $1 AND status = 'New' THEN 'Contacted' ELSE status END
       WHERE id = $2
       RETURNING id, name, email, phone, service, message, status, priority,
                 follow_up_at, notes, is_read, created_at`,
      [isRead, id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Inquiry not found.' });
    res.json({ inquiry: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/admin/inquiries/:id/crm', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'A valid inquiry ID is required.' });
  }

  const status = typeof req.body?.status === 'string' ? req.body.status.trim() : '';
  const priority = typeof req.body?.priority === 'string' ? req.body.priority.trim() : '';
  const followUpAt = req.body?.followUpAt || null;
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';

  if (!status || !priority) {
    return res.status(400).json({ error: 'Status and priority are required.' });
  }

  try {
    const result = await pool.query(
      `UPDATE contact_inquiries
       SET status = $1, priority = $2, follow_up_at = $3, notes = $4,
           is_read = CASE WHEN $5 THEN TRUE ELSE is_read END
       WHERE id = $6
       RETURNING id, name, email, phone, service, message, status, priority,
                 follow_up_at, notes, is_read, created_at`,
      [status, priority, followUpAt, notes, status === 'Contacted', id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Inquiry not found.' });
    res.json({ inquiry: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/admin/inquiries/:id', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'A valid inquiry ID is required.' });
  }

  try {
    const result = await pool.query('DELETE FROM contact_inquiries WHERE id = $1 RETURNING id', [id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Inquiry not found.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post('/api/newsletter', publicWriteLimiter, async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }

  try {
    const inserted = await pool.query(
      `INSERT INTO newsletter_subscribers (email)
       VALUES ($1)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, created_at`,
      [email]
    );
    let subscriber = inserted.rows[0];

    if (!subscriber) {
      const existing = await pool.query(
        'SELECT id, email, created_at FROM newsletter_subscribers WHERE email = $1',
        [email]
      );
      subscriber = existing.rows[0];
    } else {
      await notifyAdmins({
        type: 'subscriber',
        textEn: `New newsletter subscriber: ${email}.`,
        textNe: `नयाँ न्युजलेटर सदस्य: ${email}।`,
      });
    }

    res.status(inserted.rows[0] ? 201 : 200).json({ subscriber });
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/subscribers', requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, email, created_at
       FROM newsletter_subscribers
       ORDER BY created_at DESC`
    );
    res.json({ subscribers: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/notifications', requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, type, text_en, text_ne, is_read, created_at
       FROM admin_notifications
       ORDER BY created_at DESC
       LIMIT 50`
    );
    res.json({ notifications: result.rows });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/admin/notifications/:id/read', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'A valid notification ID is required.' });
  }

  try {
    const result = await pool.query(
      `UPDATE admin_notifications SET is_read = TRUE WHERE id = $1
       RETURNING id, type, text_en, text_ne, is_read, created_at`,
      [id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Notification not found.' });
    res.json({ notification: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/notifications/read-all', requireAdmin, async (_req, res, next) => {
  try {
    await pool.query('UPDATE admin_notifications SET is_read = TRUE WHERE is_read = FALSE');
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.delete('/api/admin/notifications', requireAdmin, async (_req, res, next) => {
  try {
    await pool.query('DELETE FROM admin_notifications');
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.delete('/api/admin/notifications/:id', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'A valid notification ID is required.' });
  }

  try {
    const result = await pool.query('DELETE FROM admin_notifications WHERE id = $1 RETURNING id', [id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Notification not found.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/notices', async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, title_en, title_ne, message_en, message_ne, is_active, created_at
       FROM public_notices
       WHERE is_active = TRUE
       ORDER BY created_at DESC`
    );
    res.json({ notices: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/notices', requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, title_en, title_ne, message_en, message_ne, is_active, created_at
       FROM public_notices
       ORDER BY created_at DESC`
    );
    res.json({ notices: result.rows });
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/notices', requireAdmin, async (req, res, next) => {
  const titleEn = typeof req.body?.titleEn === 'string' ? req.body.titleEn.trim() : '';
  const titleNe = typeof req.body?.titleNe === 'string' ? req.body.titleNe.trim() : '';
  const messageEn = typeof req.body?.messageEn === 'string' ? req.body.messageEn.trim() : '';
  const messageNe = typeof req.body?.messageNe === 'string' ? req.body.messageNe.trim() : '';
  const isActive = req.body?.isActive !== false;

  if (!titleEn || !messageEn) {
    return res.status(400).json({ error: 'Notice title and message are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO public_notices (title_en, title_ne, message_en, message_ne, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title_en, title_ne, message_en, message_ne, is_active, created_at`,
      [titleEn, titleNe || titleEn, messageEn, messageNe || messageEn, isActive]
    );
    res.status(201).json({ notice: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/admin/notices/:id', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'A valid notice ID is required.' });
  }

  const fields = [];
  const values = [];
  const setField = (column, value) => {
    values.push(value);
    fields.push(`${column} = $${values.length}`);
  };

  if (req.body?.titleEn !== undefined) {
    const titleEn = typeof req.body.titleEn === 'string' ? req.body.titleEn.trim() : '';
    if (!titleEn) return res.status(400).json({ error: 'Notice title cannot be empty.' });
    setField('title_en', titleEn);
  }
  if (req.body?.titleNe !== undefined) {
    setField('title_ne', typeof req.body.titleNe === 'string' ? req.body.titleNe.trim() : '');
  }
  if (req.body?.messageEn !== undefined) {
    const messageEn = typeof req.body.messageEn === 'string' ? req.body.messageEn.trim() : '';
    if (!messageEn) return res.status(400).json({ error: 'Notice message cannot be empty.' });
    setField('message_en', messageEn);
  }
  if (req.body?.messageNe !== undefined) {
    setField('message_ne', typeof req.body.messageNe === 'string' ? req.body.messageNe.trim() : '');
  }
  if (req.body?.isActive !== undefined) {
    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({ error: 'Notice status must be true or false.' });
    }
    setField('is_active', req.body.isActive);
  }

  if (fields.length === 0) {
    return res.status(400).json({ error: 'Nothing to update.' });
  }

  try {
    values.push(id);
    const result = await pool.query(
      `UPDATE public_notices SET ${fields.join(', ')} WHERE id = $${values.length}
       RETURNING id, title_en, title_ne, message_en, message_ne, is_active, created_at`,
      values
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Notice not found.' });
    res.json({ notice: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/admin/notices/:id', requireAdmin, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'A valid notice ID is required.' });
  }

  try {
    const result = await pool.query('DELETE FROM public_notices WHERE id = $1 RETURNING id', [id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Notice not found.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

const MAX_LOGIN_ATTEMPTS = 10;
const LOGIN_LOCK_MS = 5 * 60 * 1000;
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const loginAttempts = new Map();

const CAPTCHA_WORDS = [
  'apple', 'bridge', 'cloud', 'delta', 'eagle', 'flame', 'grape', 'harbor',
  'ivory', 'jungle', 'karma', 'lemon', 'magnet', 'nectar', 'ocean', 'planet',
  'quartz', 'river', 'solar', 'tiger', 'umbra', 'velvet', 'willow', 'xenon',
  'yonder', 'zephyr', 'anchor', 'beacon', 'cobalt', 'dragon', 'emerald', 'falcon',
  'glacier', 'hazel', 'indigo', 'jasper', 'kestrel', 'lagoon', 'meadow', 'nomad',
];

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

const escapeXml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
    return entities[char];
  });

const renderCaptchaSvg = (word) => {
  const width = 300;
  const height = 72;
  const colors = ['#0056B3', '#128a3c', '#6d28d9', '#b45309', '#be123c', '#0e7490'];
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="#f8fafc"/>`,
  ];

  for (let i = 0; i < 4; i += 1) {
    parts.push(
      `<path d="M ${randomInt(0, 60)} ${randomInt(10, height - 10)} C ${randomInt(60, 140)} ${randomInt(0, height)} ${randomInt(120, 200)} ${randomInt(0, height)} ${randomInt(200, width)} ${randomInt(10, height - 10)}" stroke="${colors[randomInt(0, colors.length - 1)]}" stroke-width="1.5" fill="none" opacity="0.35"/>`
    );
  }
  for (let i = 0; i < 24; i += 1) {
    parts.push(
      `<circle cx="${randomInt(4, width - 4)}" cy="${randomInt(4, height - 4)}" r="${(Math.random() * 1.8 + 0.6).toFixed(1)}" fill="${colors[randomInt(0, colors.length - 1)]}" opacity="0.3"/>`
    );
  }

  const startX = 26;
  const step = (width - 56) / Math.max(word.length - 1, 1);
  [...word].forEach((char, index) => {
    parts.push(
      `<text x="${(startX + index * step).toFixed(1)}" y="${randomInt(46, 56)}" font-family="Verdana, Geneva, sans-serif" font-size="${randomInt(30, 38)}" font-weight="bold" fill="${colors[randomInt(0, colors.length - 1)]}" opacity="0.9" transform="rotate(${randomInt(-24, 24)} ${(startX + index * step).toFixed(1)} 50)">${escapeXml(char)}</text>`
    );
  });

  parts.push('</svg>');
  return parts.join('');
};

const recordFailedLogin = (clientIp) => {
  const attempt = loginAttempts.get(clientIp) || { count: 0, lockedUntil: 0 };
  attempt.count += 1;
  if (attempt.count >= MAX_LOGIN_ATTEMPTS) {
    attempt.count = 0;
    attempt.lockedUntil = Date.now() + LOGIN_LOCK_MS;
  }
  loginAttempts.set(clientIp, attempt);
  if (loginAttempts.size > 10000) {
    const now = Date.now();
    for (const [ip, entry] of loginAttempts) {
      if (!entry.lockedUntil || entry.lockedUntil < now) loginAttempts.delete(ip);
    }
  }
  return attempt.lockedUntil > Date.now();
};

app.get('/api/auth/captcha.svg', (req, res) => {
  const word = CAPTCHA_WORDS[randomInt(0, CAPTCHA_WORDS.length - 1)];
  const answer = `${word}${randomInt(10, 99)}`;
  req.session.captcha = { answer, expiresAt: Date.now() + CAPTCHA_TTL_MS };
  res.set({
    'Content-Type': 'image/svg+xml',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
  });
  res.send(renderCaptchaSvg(answer));
});

const verifyCaptchaAnswer = (req) => {
  const captcha = req.session?.captcha;
  const answer = typeof req.body?.captchaAnswer === 'string' ? req.body.captchaAnswer.trim() : '';
  if (!captcha || captcha.expiresAt < Date.now() || answer.toLowerCase() !== captcha.answer) {
    return false;
  }
  delete req.session.captcha;
  return true;
};

app.get('/api/auth/me', (req, res) => {
  if (!req.session.adminId || req.session.adminEmail !== email) {
    return res.json({ user: null });
  }
  res.json({ user: { email: req.session.adminEmail } });
});

app.post('/api/auth/login', loginLimiter, async (req, res, next) => {
  const clientIp = req.ip || 'unknown';
  const attempt = loginAttempts.get(clientIp);
  if (attempt?.lockedUntil && attempt.lockedUntil > Date.now()) {
    const retryAfter = Math.ceil((attempt.lockedUntil - Date.now()) / 1000);
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({
      error: 'Too many failed sign-in attempts. This account is locked for 5 minutes.',
    });
  }

  const captcha = req.session?.captcha;
  const captchaAnswer =
    typeof req.body?.captchaAnswer === 'string' ? req.body.captchaAnswer.trim() : '';
  if (
    !captcha ||
    captcha.expiresAt < Date.now() ||
    captchaAnswer.toLowerCase() !== captcha.answer
  ) {
    return res.status(400).json({ error: 'Incorrect or expired captcha answer.' });
  }
  delete req.session.captcha;

  const loginEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const loginPassword = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!loginEmail || !loginPassword) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, email, password_hash FROM admin_users WHERE email = $1 AND email = $2',
      [loginEmail, email]
    );
    const admin = result.rows[0];
    const matchesPassword = await bcrypt.compare(
      loginPassword,
      admin?.password_hash || (await dummyPasswordHash)
    );

    if (!admin || !matchesPassword) {
      if (recordFailedLogin(clientIp)) {
        return res.status(429).json({
          error: 'Too many failed sign-in attempts. This account is locked for 5 minutes.',
        });
      }
      return res.status(401).json({ error: 'The email or password is incorrect.' });
    }

    loginAttempts.delete(clientIp);

    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => (error ? reject(error) : resolve()));
    });
    req.session.adminId = admin.id;
    req.session.adminEmail = admin.email;
    await new Promise((resolve, reject) => {
      req.session.save((error) => (error ? reject(error) : resolve()));
    });

    res.json({ user: { email: admin.email } });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/logout', (req, res, next) => {
  if (!req.session) {
    res.clearCookie(cookieName, { path: '/' });
    return res.status(204).end();
  }

  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie(cookieName, { path: '/' });
    res.status(204).end();
  });
});

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const publicBaseUrl = (process.env.PUBLIC_URL || `http://localhost:${port}`).replace(/\/+$/, '');
const frontendBaseUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');
const googleRedirectUri = `${publicBaseUrl}/api/auth/google/callback`;

const setCustomerSession = async (req, user) => {
  await new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
  req.session.userId = user.id;
  req.session.userName = user.full_name || user.name || '';
  req.session.userEmail = user.email;
  req.session.userPhone = user.phone || '';
  req.session.userAddress = user.address || '';
  await new Promise((resolve, reject) => {
    req.session.save((error) => (error ? reject(error) : resolve()));
  });
};

const customerSessionUser = (req) =>
  req.session?.userId
    ? {
        id: req.session.userId,
        name: req.session.userName || '',
        email: req.session.userEmail || '',
        phone: req.session.userPhone || '',
        address: req.session.userAddress || '',
      }
    : null;

app.get('/api/users/me', (req, res) => {
  res.json({ user: customerSessionUser(req) });
});

app.post('/api/users/signup', publicWriteLimiter, async (req, res, next) => {
  if (!verifyCaptchaAnswer(req)) {
    return res.status(400).json({ error: 'Incorrect or expired captcha answer.' });
  }
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
  const userEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const address = typeof req.body?.address === 'string' ? req.body.address.trim().slice(0, 300) : '';
  const plainPassword = typeof req.body?.password === 'string' ? req.body.password : '';

  if (fullName.length < 2 || fullName.length > 120) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (phone.replace(/[^\d]/g, '').length < 7) {
    return res.status(400).json({ error: 'Please enter a valid contact number.' });
  }
  if (plainPassword.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const passwordHash = await bcrypt.hash(plainPassword, 12);
    const result = await pool.query(
      `INSERT INTO site_users (full_name, email, phone, address, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, phone, address`,
      [fullName, userEmail, phone, address, passwordHash]
    );
    const user = result.rows[0];
    await setCustomerSession(req, user);
    res.status(201).json({
      user: { name: user.full_name, email: user.email, phone: user.phone, address: user.address },
    });
  } catch (error) {
    if (error?.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    }
    next(error);
  }
});

app.post('/api/users/login', loginLimiter, async (req, res, next) => {
  if (!verifyCaptchaAnswer(req)) {
    return res.status(400).json({ error: 'Incorrect or expired captcha answer.' });
  }
  const userEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const plainPassword = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!userEmail || !plainPassword) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, full_name, email, phone, address, password_hash FROM site_users WHERE email = $1',
      [userEmail]
    );
    const user = result.rows[0];
    const matches = await bcrypt.compare(
      plainPassword,
      user?.password_hash || (await dummyPasswordHash)
    );
    if (!user || !matches) {
      return res.status(401).json({ error: 'The email or password is incorrect.' });
    }

    await setCustomerSession(req, user);
    res.json({
      user: { name: user.full_name, email: user.email, phone: user.phone, address: user.address },
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/users/forgot-password', publicWriteLimiter, async (req, res, next) => {
  if (!verifyCaptchaAnswer(req)) {
    return res.status(400).json({ error: 'Incorrect or expired captcha answer.' });
  }
  const userEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    const result = await pool.query(
      'SELECT id FROM site_users WHERE email = $1',
      [userEmail]
    );
    const user = result.rows[0];
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await pool.query(
        'UPDATE site_users SET password_reset_token = $1, password_reset_expires = $2 WHERE id = $3',
        [token, expiresAt, user.id]
      );
      const resetUrl = `${frontendBaseUrl}/?reset=${token}`;
      console.log(`Password reset link for ${userEmail}: ${resetUrl}`);
      return res.json({
        message: 'If an account exists for this email, a reset link has been sent.',
        ...(process.env.NODE_ENV !== 'production' ? { resetUrl } : {}),
      });
    }
    res.json({ message: 'If an account exists for this email, a reset link has been sent.' });
  } catch (error) {
    next(error);
  }
});

app.post('/api/users/reset-password', publicWriteLimiter, async (req, res, next) => {
  if (!verifyCaptchaAnswer(req)) {
    return res.status(400).json({ error: 'Incorrect or expired captcha answer.' });
  }
  const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
  const plainPassword = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!token) {
    return res.status(400).json({ error: 'Reset token is missing.' });
  }
  if (plainPassword.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const result = await pool.query(
      `SELECT id FROM site_users
       WHERE password_reset_token = $1 AND password_reset_expires > NOW()`,
      [token]
    );
    const user = result.rows[0];
    if (!user) {
      return res.status(400).json({ error: 'This reset link is invalid or has expired.' });
    }
    const passwordHash = await bcrypt.hash(plainPassword, 12);
    await pool.query(
      `UPDATE site_users
       SET password_hash = $1, password_reset_token = NULL, password_reset_expires = NULL
       WHERE id = $2`,
      [passwordHash, user.id]
    );
    res.json({ message: 'Password updated successfully. You can now log in.' });
  } catch (error) {
    next(error);
  }
});

app.post('/api/users/logout', (req, res, next) => {
  if (req.session) {
    delete req.session.userId;
    delete req.session.userName;
    delete req.session.userEmail;
    delete req.session.userPhone;
    delete req.session.userAddress;
  }
  res.status(204).end();
});

app.get('/api/auth/google', (req, res) => {
  if (!googleClientId || !googleClientSecret) {
    return res.redirect(`${frontendBaseUrl}/?auth=google_unconfigured`);
  }
  const state = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  req.session.googleOAuthState = state;
  const params = new URLSearchParams({
    client_id: googleClientId,
    redirect_uri: googleRedirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'online',
    prompt: 'select_account',
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

app.get('/api/auth/google/callback', async (req, res, next) => {
  const fail = () => res.redirect(`${frontendBaseUrl}/?auth=google_failed`);
  try {
    if (!googleClientId || !googleClientSecret) return fail();
    const { code, state } = req.query || {};
    if (!code || state !== req.session?.googleOAuthState) return fail();
    delete req.session.googleOAuthState;

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: googleClientId,
        client_secret: googleClientSecret,
        redirect_uri: googleRedirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokens = await tokenResponse.json();
    if (!tokenResponse.ok || !tokens.access_token) return fail();

    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = await profileResponse.json();
    const googleEmail = String(profile?.email || '').trim().toLowerCase();
    if (!profileResponse.ok || !googleEmail) return fail();

    const fullName = String(profile.name || googleEmail.split('@')[0]).trim().slice(0, 120);
    const phone = String(profile.phone_number || '').trim();
    const existing = await pool.query(
      'SELECT id, full_name, email, phone, address, password_hash FROM site_users WHERE email = $1',
      [googleEmail]
    );
    let user = existing.rows[0];
    if (!user) {
      const inserted = await pool.query(
        `INSERT INTO site_users (full_name, email, phone, password_hash)
         VALUES ($1, $2, $3, $4)
         RETURNING id, full_name, email, phone, address`,
        [fullName, googleEmail, phone, await bcrypt.hash(Math.random().toString(36) + Date.now(), 12)]
      );
      user = inserted.rows[0];
    } else if (!user.phone && phone) {
      await pool.query('UPDATE site_users SET phone = $1 WHERE id = $2', [phone, user.id]);
      user.phone = phone;
    }

    await setCustomerSession(req, { ...user, phone: user.phone || phone });
    res.redirect(`${frontendBaseUrl}/?auth=google_success`);
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/customers', requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, address, created_at
       FROM site_users
       ORDER BY created_at DESC`
    );
    res.json({ customers: result.rows });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/admin/customers/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid customer id.' });
    }
    await pool.query('DELETE FROM site_users WHERE id = $1', [id]);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/content', requireAdmin, async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT content FROM site_content WHERE id = 1');
    res.json({ content: result.rows[0]?.content || null });
  } catch (error) {
    next(error);
  }
});

app.put('/api/admin/content', requireAdmin, async (req, res, next) => {
  const content = req.body?.content;
  const requiredKeys = [
    'heroContent',
    'services',
    'blogs',
    'aboutContent',
    'teamMembers',
    'gallery',
    'contactContent',
    'landingMeta',
  ];

  if (
    !content ||
    typeof content !== 'object' ||
    Array.isArray(content) ||
    !requiredKeys.every((key) => Object.hasOwn(content, key)) ||
    !Array.isArray(content.services) ||
    !Array.isArray(content.blogs) ||
    !Array.isArray(content.gallery) ||
    !Array.isArray(content.teamMembers)
  ) {
    return res.status(400).json({ error: 'The submitted site content has an invalid shape.' });
  }

  try {
    await pool.query(
      `INSERT INTO site_content (id, content)
       VALUES (1, $1::jsonb)
       ON CONFLICT (id)
       DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()`,
      [JSON.stringify(content)]
    );
    res.json({ saved: true });
  } catch (error) {
    next(error);
  }
});

app.get('/api/content', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT content FROM site_content WHERE id = 1');
    const content = result.rows[0]?.content;
    if (content && typeof content === 'object' && !Array.isArray(content)) {
      const { blogDrafts: _blogDrafts, ...publicContent } = content;
      return res.json({ content: publicContent });
    }
    res.json({ content: content || null });
  } catch (error) {
    next(error);
  }
});

app.post('/api/analytics/view', analyticsLimiter, async (req, res, next) => {
  const page = typeof req.body?.page === 'string'
    ? req.body.page.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 50)
    : '';
  const visitorKey = typeof req.body?.visitorKey === 'string'
    ? req.body.visitorKey.trim().slice(0, 100)
    : null;
  const blogId = Number.isSafeInteger(Number(req.body?.blogId))
    ? Number(req.body.blogId)
    : null;
  const title = typeof req.body?.title === 'string'
    ? req.body.title.trim().slice(0, 160)
    : null;

  if (!page) {
    return res.status(400).json({ error: 'Page is required.' });
  }

  try {
    await pool.query(
      'INSERT INTO page_views (page, visitor_key, blog_id, title) VALUES ($1, $2, $3, $4)',
      [page, visitorKey || null, blogId, title || null]
    );

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayResult = await pool.query(
      'SELECT COUNT(*)::int AS views FROM page_views WHERE viewed_at >= $1',
      [todayStart]
    );
    const todayViews = todayResult.rows[0]?.views || 0;
    if (todayViews > 0 && todayViews % 100 === 0) {
      await notifyAdmins({
        type: 'views',
        textEn: `Website reached ${todayViews} page views today.`,
        textNe: `वेबसाइटले आज ${todayViews} पेज भ्यू पुर्‍यायो।`,
      });
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/analytics/views', requireAdmin, async (_req, res, next) => {
  try {
    const [totals, recent] = await Promise.all([
      pool.query(
        `SELECT COUNT(*)::int AS total_views,
                COUNT(DISTINCT visitor_key)::int AS total_visitors
         FROM page_views`
      ),
      pool.query(
        `SELECT viewed_at, visitor_key
         FROM page_views
         WHERE viewed_at >= NOW() - INTERVAL '8 days'`
      ),
    ]);

    const dayKey = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const days = [];
    for (let index = 6; index >= 0; index -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - index);
      days.push({
        key: dayKey(date),
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        views: 0,
        visitors: new Set(),
      });
    }
    const dayMap = new Map(days.map((item) => [item.key, item]));
    const weekVisitorKeys = new Set();

    for (const row of recent.rows) {
      const viewedAt = row.viewed_at instanceof Date ? row.viewed_at : new Date(row.viewed_at);
      const day = dayMap.get(dayKey(viewedAt));
      if (!day) continue;
      day.views += 1;
      if (row.visitor_key) {
        day.visitors.add(row.visitor_key);
        weekVisitorKeys.add(row.visitor_key);
      }
    }

    const today = days[days.length - 1];
    res.json({
      todayViews: today.views,
      todayVisitors: today.visitors.size,
      weekViews: days.reduce((sum, day) => sum + day.views, 0),
      weekVisitors: weekVisitorKeys.size,
      totalViews: totals.rows[0]?.total_views || 0,
      totalVisitors: totals.rows[0]?.total_visitors || 0,
      days: days.map((day) => ({
        day: day.day,
        views: day.views,
        visitors: day.visitors.size,
      })),
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/analytics/blogs', requireAdmin, async (req, res, next) => {
  try {
    const dateParam = typeof req.query?.date === 'string' ? req.query.date.trim() : '';
    const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(dateParam);
    const daysParam = Number(req.query?.days);
    const days = isValidDate ? 0 : [0, 1, 7, 30].includes(daysParam) ? daysParam : 7;

    let since = null;
    let until = null;
    if (isValidDate) {
      since = new Date(`${dateParam}T00:00:00.000Z`);
      until = new Date(since.getTime() + 24 * 60 * 60 * 1000);
      if (Number.isNaN(since.getTime())) {
        since = null;
        until = null;
      }
    } else if (days > 0) {
      since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    }

    const [rowsResult, totalsResult] = await Promise.all([
      pool.query(
        `SELECT blog_id,
                MAX(title) AS title,
                COUNT(*)::int AS views,
                COUNT(DISTINCT visitor_key)::int AS readers,
                MIN(viewed_at) AS first_view,
                MAX(viewed_at) AS last_view
         FROM page_views
         WHERE page = 'blog' AND blog_id IS NOT NULL
           AND ($1::timestamptz IS NULL OR viewed_at >= $1)
           AND ($2::timestamptz IS NULL OR viewed_at < $2)
         GROUP BY blog_id
         ORDER BY views DESC, last_view DESC`,
        [since, until]
      ),
      pool.query(
        `SELECT COUNT(*)::int AS views,
                COUNT(DISTINCT visitor_key)::int AS readers
         FROM page_views
         WHERE page = 'blog' AND blog_id IS NOT NULL
           AND ($1::timestamptz IS NULL OR viewed_at >= $1)
           AND ($2::timestamptz IS NULL OR viewed_at < $2)`,
        [since, until]
      ),
    ]);

    res.json({
      days,
      date: isValidDate ? dateParam : null,
      totalViews: totalsResult.rows[0]?.views || 0,
      totalReaders: totalsResult.rows[0]?.readers || 0,
      blogs: rowsResult.rows.map((row) => ({
        blogId: Number(row.blog_id),
        title: row.title || 'Untitled blog',
        views: row.views,
        readers: row.readers,
        firstView: row.first_view,
        lastView: row.last_view,
      })),
    });
  } catch (error) {
    next(error);
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((error, _req, res, _next) => {
  console.error('API request failed:', error);
  res.status(500).json({ error: 'The server could not complete the request.' });
});

export { app };

export async function bootstrap() {
  let connected = false;
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      connected = true;
      break;
    } catch (error) {
      if (attempt === 20) throw error;
      console.log(`Waiting for PostgreSQL (${attempt}/20)...`);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  if (!connected) throw new Error('PostgreSQL connection could not be established.');

  try {
    const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
    await pool.query(schema);
  } catch (error) {
    console.warn('Schema bootstrap skipped (database may already be migrated):', error.message);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO admin_users (email, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (email)
     DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = NOW()`,
    [email, passwordHash]
  );
}

const invokedDirectly =
  process.argv[1] && /server[\\/]index\.js$/.test(process.argv[1].replace(/\\/g, '/'));

if (invokedDirectly) {
  bootstrap()
    .then(() => {
      app.listen(port, () => {
        console.log(`Growaansh API listening on port ${port}`);
      });
    })
    .catch(async (error) => {
      console.error('Could not start the API. Check PostgreSQL and .env settings:', error);
      await pool.end();
      process.exitCode = 1;
    });
}

if (invokedDirectly) {
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, async () => {
      await pool.end();
      process.exit(0);
    });
  }
}
