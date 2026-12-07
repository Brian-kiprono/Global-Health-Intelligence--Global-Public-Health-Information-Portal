import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/client.ts';
import {
  createSessionForUser,
  hashPassword,
  hashSessionToken,
  requireAuth,
  verifyPassword,
  writeAuditLog,
  type AuthenticatedRequest,
} from '../middleware/auth.ts';

const router = Router();

const RegisterSchema = z.object({
  email: z.string().email().max(160),
  displayName: z.string().min(2).max(80),
  password: z.string().min(8).max(128),
});

const LoginSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(1).max(128),
});

const ClaimAdminSchema = z.object({
  email: z.string().email().max(160),
  displayName: z.string().min(2).max(80),
  password: z.string().min(10).max(128),
  passcode: z.string().optional(),
});

function hasExistingAdmin(): boolean {
  const db = getDb();
  const row = db
    .prepare(`SELECT COUNT(*) as cnt FROM users WHERE role IN ('ADMINISTRATOR', 'SUPER_ADMIN')`)
    .get() as { cnt: number };
  return row.cnt > 0;
}

router.get('/bootstrap-status', (_req, res) => {
  const envPasscodeConfigured = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());
  const adminClaimed = hasExistingAdmin();
  res.json({
    adminClaimed,
    envPasscodeConfigured,
    canClaimFirstAdmin: !adminClaimed || envPasscodeConfigured,
  });
});

router.post('/claim-admin', (req, res) => {
  const parsed = ClaimAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid registration details (password must be at least 10 characters)' });
    return;
  }

  const { email, displayName, password, passcode } = parsed.data;
  const envPasscode = process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim();
  const adminExists = hasExistingAdmin();

  if (envPasscode) {
    if (!passcode) {
      res.status(403).json({ error: 'Configured bootstrap passcode is required' });
      return;
    }
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPasscode);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(403).json({ error: 'Invalid bootstrap passcode' });
      return;
    }
  } else if (adminExists) {
    res.status(403).json({
      error: 'Initial administrator has already been claimed. Ask a Super Admin to assign roles.',
    });
    return;
  }

  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const userId = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(password);

  db.exec('BEGIN TRANSACTION;');
  try {
    db.prepare(
      `INSERT INTO users (id, email, display_name, password_hash, role, created_at)
       VALUES (?, ?, ?, ?, 'SUPER_ADMIN', ?)`
    ).run(userId, normalizedEmail, displayName.trim(), passwordHash, now);

    db.prepare(
      `INSERT OR REPLACE INTO system_settings (key, value, updated_at) VALUES ('admin_claimed', 'true', ?)`
    ).run(now);

    writeAuditLog({
      actorId: userId,
      actorEmail: normalizedEmail,
      action: 'BOOTSTRAP_SUPER_ADMIN',
      entityType: 'users',
      entityId: userId,
      details: envPasscode ? 'Admin created via ADMIN_BOOTSTRAP_PASSCODE' : 'First-run Super Admin claimed',
    });

    db.exec('COMMIT;');
  } catch {
    db.exec('ROLLBACK;');
    res.status(500).json({ error: 'Failed to create administrator account' });
    return;
  }

  const session = createSessionForUser(userId);
  res.status(201).json({
    token: session.token,
    expiresAt: session.expiresAt,
    user: {
      id: userId,
      email: normalizedEmail,
      displayName: displayName.trim(),
      role: 'SUPER_ADMIN',
      createdAt: now,
    },
  });
});

router.post('/register', (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email, display name, and password (8+ chars) are required' });
    return;
  }

  const db = getDb();
  const normalizedEmail = parsed.data.email.toLowerCase().trim();
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'Email is already registered' });
    return;
  }

  const userId = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(parsed.data.password);

  db.prepare(
    `INSERT INTO users (id, email, display_name, password_hash, role, created_at)
     VALUES (?, ?, ?, ?, 'REGISTERED_USER', ?)`
  ).run(userId, normalizedEmail, parsed.data.displayName.trim(), passwordHash, now);

  const session = createSessionForUser(userId);
  res.status(201).json({
    token: session.token,
    expiresAt: session.expiresAt,
    user: {
      id: userId,
      email: normalizedEmail,
      displayName: parsed.data.displayName.trim(),
      role: 'REGISTERED_USER',
      createdAt: now,
    },
  });
});

router.post('/login', (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const db = getDb();
  const normalizedEmail = parsed.data.email.toLowerCase().trim();
  const row = db
    .prepare(`SELECT id, email, display_name, password_hash, role, created_at FROM users WHERE email = ?`)
    .get(normalizedEmail) as
    | {
        id: string;
        email: string;
        display_name: string;
        password_hash: string;
        role: string;
        created_at: string;
      }
    | undefined;

  if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const session = createSessionForUser(row.id);
  res.json({
    token: session.token,
    expiresAt: session.expiresAt,
    user: {
      id: row.id,
      email: row.email,
      displayName: row.display_name,
      role: row.role,
      createdAt: row.created_at,
    },
  });
});

router.post('/logout', requireAuth, (req: AuthenticatedRequest, res) => {
  if (req.sessionToken) {
    const db = getDb();
    db.prepare(`DELETE FROM user_sessions WHERE token_hash = ?`).run(hashSessionToken(req.sessionToken));
  }
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

export default router;
