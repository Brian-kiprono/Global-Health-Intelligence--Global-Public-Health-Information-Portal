import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/client.ts';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);

router.get('/bookmarks', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, user_id as userId, item_type as itemType, item_key as itemKey, label, metadata_json as metadataJson, created_at as createdAt
       FROM saved_items WHERE user_id = ? ORDER BY created_at DESC`
    )
    .all(req.user!.id);
  res.json({ bookmarks: rows });
});

const BookmarkSchema = z.object({
  itemType: z.enum(['country', 'indicator', 'publication', 'topic', 'comparison']),
  itemKey: z.string().min(1).max(120),
  label: z.string().min(1).max(200),
  metadataJson: z.string().max(2000).optional().nullable(),
});

router.post('/bookmarks', (req: AuthenticatedRequest, res) => {
  const parsed = BookmarkSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid bookmark payload' });
    return;
  }

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT OR REPLACE INTO saved_items (user_id, item_type, item_key, label, metadata_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    req.user!.id,
    parsed.data.itemType,
    parsed.data.itemKey,
    parsed.data.label,
    parsed.data.metadataJson || null,
    now
  );

  res.status(201).json({ ok: true });
});

router.delete('/bookmarks/:id', (req: AuthenticatedRequest, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: 'Invalid bookmark ID' });
    return;
  }

  const db = getDb();
  const result = db.prepare(`DELETE FROM saved_items WHERE id = ? AND user_id = ?`).run(id, req.user!.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Bookmark not found' });
    return;
  }
  res.json({ ok: true });
});

router.get('/preferences', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const row = db
    .prepare(`SELECT language, high_contrast as highContrast, large_text as largeText, updated_at as updatedAt FROM user_preferences WHERE user_id = ?`)
    .get(req.user!.id) as Record<string, unknown> | undefined;

  res.json({
    preferences: row
      ? {
          language: row.language,
          highContrast: Boolean(row.highContrast),
          largeText: Boolean(row.largeText),
          updatedAt: row.updatedAt,
        }
      : {
          language: 'en',
          highContrast: false,
          largeText: false,
          updatedAt: null,
        },
  });
});

const PreferencesSchema = z.object({
  language: z.enum(['en', 'fr', 'es', 'ar']).default('en'),
  highContrast: z.boolean().default(false),
  largeText: z.boolean().default(false),
});

router.put('/preferences', (req: AuthenticatedRequest, res) => {
  const parsed = PreferencesSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid preference settings' });
    return;
  }

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT OR REPLACE INTO user_preferences (user_id, language, high_contrast, large_text, updated_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    req.user!.id,
    parsed.data.language,
    parsed.data.highContrast ? 1 : 0,
    parsed.data.largeText ? 1 : 0,
    now
  );

  res.json({ ok: true, preferences: { ...parsed.data, updatedAt: now } });
});

export default router;
