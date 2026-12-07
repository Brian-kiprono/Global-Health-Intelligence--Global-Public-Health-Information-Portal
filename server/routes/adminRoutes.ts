import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/client.ts';
import { requireRole, writeAuditLog, type AuthenticatedRequest } from '../middleware/auth.ts';
import {
  ImportObservationBatchSchema,
  importValidatedObservations,
  syncExternalProvider,
} from '../services/syncService.ts';
import type { ContentStatus, UserRole } from '../../shared/types.ts';

const router = Router();

const CMS_ROLES: UserRole[] = ['EDITOR', 'REVIEWER', 'ADMINISTRATOR', 'SUPER_ADMIN'];
const REVIEW_PUBLISH_ROLES: UserRole[] = ['REVIEWER', 'ADMINISTRATOR', 'SUPER_ADMIN'];
const ADMIN_ONLY_ROLES: UserRole[] = ['ADMINISTRATOR', 'SUPER_ADMIN'];

router.use(requireRole(CMS_ROLES));

router.get('/overview', (req: AuthenticatedRequest, res) => {
  const db = getDb();
  const counts = {
    countries: (db.prepare(`SELECT COUNT(*) as c FROM countries`).get() as { c: number }).c,
    indicators: (db.prepare(`SELECT COUNT(*) as c FROM indicators`).get() as { c: number }).c,
    observations: (db.prepare(`SELECT COUNT(*) as c FROM indicator_observations`).get() as { c: number }).c,
    topics: (db.prepare(`SELECT COUNT(*) as c FROM diseases_topics`).get() as { c: number }).c,
    publications: (db.prepare(`SELECT COUNT(*) as c FROM publications`).get() as { c: number }).c,
    campaigns: (db.prepare(`SELECT COUNT(*) as c FROM campaigns`).get() as { c: number }).c,
    news: (db.prepare(`SELECT COUNT(*) as c FROM news_articles`).get() as { c: number }).c,
    resources: (db.prepare(`SELECT COUNT(*) as c FROM educational_resources`).get() as { c: number }).c,
    pendingReview:
      (db.prepare(`SELECT COUNT(*) as c FROM news_articles WHERE status = 'pending_review'`).get() as { c: number }).c +
      (db.prepare(`SELECT COUNT(*) as c FROM campaigns WHERE status = 'pending_review'`).get() as { c: number }).c +
      (db.prepare(`SELECT COUNT(*) as c FROM publications WHERE status = 'pending_review'`).get() as { c: number }).c +
      (db.prepare(`SELECT COUNT(*) as c FROM diseases_topics WHERE status = 'pending_review'`).get() as { c: number }).c,
  };

  const importJobs = db
    .prepare(`SELECT * FROM data_import_jobs ORDER BY created_at DESC LIMIT 12`)
    .all();

  res.json({
    role: req.user!.role,
    counts,
    importJobs,
  });
});

router.get('/content/:entity', (req, res) => {
  const entity = req.params.entity;
  const db = getDb();

  if (entity === 'news') {
    const rows = db.prepare(`SELECT * FROM news_articles ORDER BY published_at DESC`).all();
    res.json({ items: rows });
    return;
  }
  if (entity === 'campaigns') {
    const rows = db.prepare(`SELECT * FROM campaigns ORDER BY start_date DESC`).all();
    res.json({ items: rows });
    return;
  }
  if (entity === 'publications') {
    const rows = db.prepare(`SELECT * FROM publications ORDER BY publication_date DESC`).all();
    res.json({ items: rows });
    return;
  }
  if (entity === 'topics') {
    const rows = db.prepare(`SELECT id, slug, name, category, summary, last_reviewed_at, reviewed_by, status FROM diseases_topics ORDER BY name ASC`).all();
    res.json({ items: rows });
    return;
  }

  res.status(400).json({ error: 'Unsupported CMS entity' });
});

const CreateNewsSchema = z.object({
  headline: z.string().min(8).max(240),
  summary: z.string().min(12).max(1500),
  publisher: z.string().min(2).max(120),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  category: z.string().min(2).max(60),
  sourceType: z.enum(['official_announcement', 'research_update', 'third_party_reporting', 'editorial_summary']),
  regionOrCountry: z.string().min(2).max(100),
  originalUrl: z.string().min(1).max(400),
  verificationNote: z.string().min(5).max(400),
  status: z.enum(['draft', 'pending_review', 'approved', 'published', 'archived']).optional(),
});

router.post('/content/news', (req: AuthenticatedRequest, res) => {
  const parsed = CreateNewsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid news article submission' });
    return;
  }

  const requestedStatus: ContentStatus = parsed.data.status || 'draft';
  const canPublish = REVIEW_PUBLISH_ROLES.includes(req.user!.role);
  const finalStatus: ContentStatus =
    (requestedStatus === 'published' || requestedStatus === 'approved') && !canPublish
      ? 'pending_review'
      : requestedStatus;

  const id = `news-${crypto.randomUUID().slice(0, 8)}`;
  const db = getDb();

  db.prepare(
    `INSERT INTO news_articles
     (id, headline, summary, publisher, published_at, category, source_type, region_or_country, original_url, verification_note, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    parsed.data.headline,
    parsed.data.summary,
    parsed.data.publisher,
    parsed.data.publishedAt,
    parsed.data.category,
    parsed.data.sourceType,
    parsed.data.regionOrCountry,
    parsed.data.originalUrl,
    parsed.data.verificationNote,
    finalStatus
  );

  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'CREATE_NEWS',
    entityType: 'news_articles',
    entityId: id,
    details: `Created news "${parsed.data.headline.slice(0, 60)}" with status=${finalStatus}`,
  });

  res.status(201).json({ id, status: finalStatus });
});

const CreateCampaignSchema = z.object({
  title: z.string().min(6).max(200),
  organizingInstitution: z.string().min(2).max(160),
  category: z.string().min(2).max(80),
  description: z.string().min(15).max(2000),
  targetAudience: z.string().min(3).max(240),
  geographicCoverage: z.string().min(2).max(160),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  officialUrl: z.string().url().max(400),
  status: z.enum(['draft', 'pending_review', 'approved', 'published', 'archived']).optional(),
});

router.post('/content/campaigns', (req: AuthenticatedRequest, res) => {
  const parsed = CreateCampaignSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid campaign submission' });
    return;
  }

  const requestedStatus: ContentStatus = parsed.data.status || 'draft';
  const canPublish = REVIEW_PUBLISH_ROLES.includes(req.user!.role);
  const finalStatus: ContentStatus =
    (requestedStatus === 'published' || requestedStatus === 'approved') && !canPublish
      ? 'pending_review'
      : requestedStatus;

  const id = `camp-${crypto.randomUUID().slice(0, 8)}`;
  const db = getDb();
  db.prepare(
    `INSERT INTO campaigns
     (id, title, organizing_institution, category, description, target_audience, geographic_coverage, start_date, end_date, official_url, related_topics_json, image_url, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', NULL, ?)`
  ).run(
    id,
    parsed.data.title,
    parsed.data.organizingInstitution,
    parsed.data.category,
    parsed.data.description,
    parsed.data.targetAudience,
    parsed.data.geographicCoverage,
    parsed.data.startDate,
    parsed.data.endDate || null,
    parsed.data.officialUrl,
    finalStatus
  );

  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'CREATE_CAMPAIGN',
    entityType: 'campaigns',
    entityId: id,
    details: `Created campaign "${parsed.data.title}" with status=${finalStatus}`,
  });

  res.status(201).json({ id, status: finalStatus });
});

const StatusPatchSchema = z.object({
  status: z.enum(['draft', 'pending_review', 'approved', 'published', 'archived']),
});

router.patch('/content/:entity/:id/status', requireRole(REVIEW_PUBLISH_ROLES), (req: AuthenticatedRequest, res) => {
  const { entity, id } = req.params;
  const parsed = StatusPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status transition' });
    return;
  }

  const tableMap: Record<string, string> = {
    news: 'news_articles',
    campaigns: 'campaigns',
    publications: 'publications',
    topics: 'diseases_topics',
  };
  const table = tableMap[entity];
  if (!table) {
    res.status(400).json({ error: 'Unsupported CMS entity' });
    return;
  }

  const db = getDb();
  const result = db.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).run(parsed.data.status, id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Record not found' });
    return;
  }

  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'UPDATE_CONTENT_STATUS',
    entityType: table,
    entityId: id,
    details: `Updated status to ${parsed.data.status}`,
  });

  res.json({ ok: true, id, status: parsed.data.status });
});

router.delete('/content/:entity/:id', requireRole(ADMIN_ONLY_ROLES), (req: AuthenticatedRequest, res) => {
  const { entity, id } = req.params;
  const tableMap: Record<string, string> = {
    news: 'news_articles',
    campaigns: 'campaigns',
    publications: 'publications',
  };
  const table = tableMap[entity];
  if (!table) {
    res.status(400).json({ error: 'Cannot delete this entity type' });
    return;
  }

  const db = getDb();
  const result = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Record not found' });
    return;
  }

  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'DELETE_CONTENT',
    entityType: table,
    entityId: id,
    details: `Deleted ${entity} record ${id}`,
  });

  res.json({ ok: true });
});

router.post('/sync', requireRole(ADMIN_ONLY_ROLES), async (req: AuthenticatedRequest, res) => {
  const sourceId = req.body?.sourceId;
  if (sourceId !== 'world-bank' && sourceId !== 'who-gho') {
    res.status(400).json({ error: 'sourceId must be "world-bank" or "who-gho"' });
    return;
  }

  const result = await syncExternalProvider(sourceId, req.user!.email);
  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'SYNC_EXTERNAL_SOURCE',
    entityType: 'data_sources',
    entityId: sourceId,
    details: result.summary,
  });

  res.json(result);
});

router.post('/import', requireRole(ADMIN_ONLY_ROLES), (req: AuthenticatedRequest, res) => {
  const parsed = ImportObservationBatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid observation batch format', issues: parsed.error.issues.slice(0, 5) });
    return;
  }

  try {
    const result = importValidatedObservations(parsed.data, req.user!.email);
    writeAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'IMPORT_OBSERVATION_BATCH',
      entityType: 'indicator_observations',
      entityId: parsed.data.sourceId,
      details: `Imported ${result.imported} observations (${result.skipped} skipped)`,
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Import failed' });
  }
});

router.get('/audit-logs', requireRole(ADMIN_ONLY_ROLES), (_req, res) => {
  const db = getDb();
  const logs = db
    .prepare(
      `SELECT id, actor_id as actorId, actor_email as actorEmail, action, entity_type as entityType, entity_id as entityId, details, created_at as createdAt
       FROM audit_logs ORDER BY created_at DESC LIMIT 100`
    )
    .all();
  res.json({ logs });
});

router.get('/users', requireRole(ADMIN_ONLY_ROLES), (_req, res) => {
  const db = getDb();
  const users = db
    .prepare(`SELECT id, email, display_name as displayName, role, created_at as createdAt FROM users ORDER BY created_at DESC`)
    .all();
  res.json({ users });
});

const RoleUpdateSchema = z.object({
  role: z.enum(['REGISTERED_USER', 'EDITOR', 'REVIEWER', 'ADMINISTRATOR', 'SUPER_ADMIN']),
});

router.patch('/users/:id/role', requireRole(ADMIN_ONLY_ROLES), (req: AuthenticatedRequest, res) => {
  const parsed = RoleUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid role' });
    return;
  }

  if (
    (parsed.data.role === 'SUPER_ADMIN' || parsed.data.role === 'ADMINISTRATOR') &&
    req.user!.role !== 'SUPER_ADMIN'
  ) {
    res.status(403).json({ error: 'Only a Super Admin can grant Administrator or Super Admin roles' });
    return;
  }

  if (req.params.id === req.user!.id && parsed.data.role !== req.user!.role) {
    res.status(400).json({ error: 'You cannot demote your own active administrative session' });
    return;
  }

  const db = getDb();
  const result = db.prepare(`UPDATE users SET role = ? WHERE id = ?`).run(parsed.data.role, req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'UPDATE_USER_ROLE',
    entityType: 'users',
    entityId: req.params.id,
    details: `Changed role to ${parsed.data.role}`,
  });

  res.json({ ok: true });
});

export default router;
