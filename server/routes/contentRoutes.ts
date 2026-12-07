import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/client.ts';
import { searchPubMedLive } from '../providers/pubMedProvider.ts';
import type { CampaignPhase } from '../../shared/types.ts';

const router = Router();

function computeCampaignPhase(startDate: string, endDate: string | null): CampaignPhase {
  const today = new Date().toISOString().slice(0, 10);
  if (startDate > today) return 'upcoming';
  if (endDate && endDate < today) return 'historical';
  return 'active';
}

router.get('/topics', (req, res) => {
  const db = getDb();
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

  const conditions: string[] = [`status = 'published'`];
  const params: string[] = [];

  if (category && category !== 'all') {
    conditions.push(`category = ?`);
    params.push(category);
  }
  if (q) {
    conditions.push(`(LOWER(name) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(overview) LIKE ?)`);
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  const rows = db
    .prepare(`SELECT * FROM diseases_topics WHERE ${conditions.join(' AND ')} ORDER BY name ASC`)
    .all(...params) as Array<Record<string, unknown>>;

  res.json({
    topics: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      category: r.category,
      summary: r.summary,
      overview: r.overview,
      publicHealthSignificance: r.public_health_significance,
      causesAndTransmission: r.causes_and_transmission,
      symptomsAndWarningSigns: r.symptoms_and_warning_signs,
      preventionGuidance: r.prevention_guidance,
      globalBurdenContext: r.global_burden_context,
      geographicDistribution: r.geographic_distribution,
      emergencyNote: r.emergency_note,
      references: JSON.parse(String(r.references_json || '[]')),
      reviewedBy: r.reviewed_by,
      lastReviewedAt: r.last_reviewed_at,
      status: r.status,
    })),
  });
});

router.get('/topics/:slug', (req, res) => {
  const db = getDb();
  const r = db
    .prepare(`SELECT * FROM diseases_topics WHERE slug = ? AND status = 'published'`)
    .get(req.params.slug) as Record<string, unknown> | undefined;

  if (!r) {
    res.status(404).json({ error: 'Health topic not found' });
    return;
  }

  res.json({
    topic: {
      id: r.id,
      slug: r.slug,
      name: r.name,
      category: r.category,
      summary: r.summary,
      overview: r.overview,
      publicHealthSignificance: r.public_health_significance,
      causesAndTransmission: r.causes_and_transmission,
      symptomsAndWarningSigns: r.symptoms_and_warning_signs,
      preventionGuidance: r.prevention_guidance,
      globalBurdenContext: r.global_burden_context,
      geographicDistribution: r.geographic_distribution,
      emergencyNote: r.emergency_note,
      references: JSON.parse(String(r.references_json || '[]')),
      reviewedBy: r.reviewed_by,
      lastReviewedAt: r.last_reviewed_at,
      status: r.status,
    },
  });
});

router.get('/publications', async (req, res) => {
  const db = getDb();
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const docType = typeof req.query.type === 'string' ? req.query.type.trim() : '';
  const topic = typeof req.query.topic === 'string' ? req.query.topic.trim() : '';
  const includeLivePubmed = req.query.livePubmed === 'true';

  const conditions: string[] = [`status = 'published'`];
  const params: string[] = [];

  if (q) {
    const lowerQ = `%${q.toLowerCase()}%`;
    conditions.push(`(LOWER(title) LIKE ? OR LOWER(abstract) LIKE ? OR LOWER(institution) LIKE ?)`);
    params.push(lowerQ, lowerQ, lowerQ);
  }
  if (docType && docType !== 'all') {
    conditions.push(`document_type = ?`);
    params.push(docType);
  }
  if (topic && topic !== 'all') {
    conditions.push(`topic = ?`);
    params.push(topic);
  }

  const rows = db
    .prepare(`SELECT * FROM publications WHERE ${conditions.join(' AND ')} ORDER BY publication_date DESC`)
    .all(...params) as Array<Record<string, unknown>>;

  const localPublications = rows.map((r) => ({
    id: r.id,
    title: r.title,
    authors: JSON.parse(String(r.authors_json || '[]')),
    institution: r.institution,
    publicationDate: r.publication_date,
    topic: r.topic,
    geographicRelevance: r.geographic_relevance,
    language: r.language,
    documentType: r.document_type,
    abstract: r.abstract,
    doi: r.doi,
    pmid: r.pmid,
    sourceUrl: r.source_url,
    citationText: r.citation_text,
    provenance: r.provenance,
    status: r.status,
  }));

  let pubmedLive = {
    attempted: false,
    ok: false,
    cached: false,
    items: [] as typeof localPublications,
    error: undefined as string | undefined,
  };

  if (includeLivePubmed && q.length >= 2) {
    const liveResult = await searchPubMedLive(q, 8);
    pubmedLive = {
      attempted: true,
      ok: liveResult.ok,
      cached: liveResult.cached,
      items: liveResult.items,
      error: liveResult.error,
    };
  }

  res.json({ publications: localPublications, pubmedLive });
});

router.get('/campaigns', (req, res) => {
  const db = getDb();
  const phaseFilter = typeof req.query.phase === 'string' ? req.query.phase.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

  const conditions: string[] = [`status = 'published'`];
  const params: string[] = [];

  if (category && category !== 'all') {
    conditions.push(`category = ?`);
    params.push(category);
  }
  if (q) {
    conditions.push(`(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(organizing_institution) LIKE ?)`);
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  const rows = db
    .prepare(`SELECT * FROM campaigns WHERE ${conditions.join(' AND ')} ORDER BY start_date DESC`)
    .all(...params) as Array<Record<string, unknown>>;

  const mapped = rows
    .map((r) => ({
      id: r.id,
      title: r.title,
      organizingInstitution: r.organizing_institution,
      category: r.category,
      description: r.description,
      targetAudience: r.target_audience,
      geographicCoverage: r.geographic_coverage,
      startDate: String(r.start_date),
      endDate: r.end_date ? String(r.end_date) : null,
      phase: computeCampaignPhase(String(r.start_date), r.end_date ? String(r.end_date) : null),
      officialUrl: r.official_url,
      relatedTopics: JSON.parse(String(r.related_topics_json || '[]')),
      imageUrl: r.image_url,
      status: r.status,
    }))
    .filter((c) => !phaseFilter || phaseFilter === 'all' || c.phase === phaseFilter);

  res.json({ campaigns: mapped });
});

router.get('/news', (req, res) => {
  const db = getDb();
  const sourceType = typeof req.query.sourceType === 'string' ? req.query.sourceType.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

  const conditions: string[] = [`status = 'published'`];
  const params: string[] = [];
  if (sourceType && sourceType !== 'all') {
    conditions.push(`source_type = ?`);
    params.push(sourceType);
  }
  if (category && category !== 'all') {
    conditions.push(`category = ?`);
    params.push(category);
  }

  const rows = db
    .prepare(`SELECT * FROM news_articles WHERE ${conditions.join(' AND ')} ORDER BY published_at DESC`)
    .all(...params) as Array<Record<string, unknown>>;

  res.json({
    articles: rows.map((r) => ({
      id: r.id,
      headline: r.headline,
      summary: r.summary,
      publisher: r.publisher,
      publishedAt: r.published_at,
      category: r.category,
      sourceType: r.source_type,
      regionOrCountry: r.region_or_country,
      originalUrl: r.original_url,
      verificationNote: r.verification_note,
      status: r.status,
    })),
  });
});

router.get('/resources', (req, res) => {
  const db = getDb();
  const audience = typeof req.query.audience === 'string' ? req.query.audience.trim() : '';
  const resourceType = typeof req.query.type === 'string' ? req.query.type.trim() : '';

  const conditions: string[] = [`status = 'published'`];
  const params: string[] = [];
  if (audience && audience !== 'all') {
    conditions.push(`audience = ?`);
    params.push(audience);
  }
  if (resourceType && resourceType !== 'all') {
    conditions.push(`resource_type = ?`);
    params.push(resourceType);
  }

  const rows = db
    .prepare(`SELECT * FROM educational_resources WHERE ${conditions.join(' AND ')} ORDER BY last_reviewed_at DESC`)
    .all(...params) as Array<Record<string, unknown>>;

  res.json({
    resources: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      resourceType: r.resource_type,
      audience: r.audience,
      topic: r.topic,
      summary: r.summary,
      content: r.content,
      clinicalDisclaimer: r.clinical_disclaimer,
      citations: JSON.parse(String(r.citations_json || '[]')),
      imageUrl: r.image_url,
      lastReviewedAt: r.last_reviewed_at,
      status: r.status,
    })),
  });
});

router.get('/search', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const typeFilter = typeof req.query.type === 'string' ? req.query.type.trim() : 'all';

  if (q.length < 2) {
    res.json({ query: q, results: [] });
    return;
  }

  const db = getDb();
  const like = `%${q}%`;
  const results: Array<{
    type: string;
    id: string;
    title: string;
    subtitle: string;
    url: string;
    meta: string;
  }> = [];

  if (typeFilter === 'all' || typeFilter === 'country') {
    const countries = db
      .prepare(
        `SELECT code, name, income_group, region_code FROM countries
         WHERE status = 'published' AND (LOWER(name) LIKE ? OR LOWER(code) LIKE ? OR LOWER(health_system_summary) LIKE ?)
         LIMIT 10`
      )
      .all(like, like, like) as Array<Record<string, string>>;
    for (const c of countries) {
      results.push({
        type: 'Country',
        id: c.code,
        title: c.name,
        subtitle: `${c.region_code} · ${c.income_group}`,
        url: `/countries/${c.code}`,
        meta: c.code,
      });
    }
  }

  if (typeFilter === 'all' || typeFilter === 'indicator') {
    const indicators = db
      .prepare(
        `SELECT id, name, domain, unit, latest_global_period FROM indicators
         WHERE LOWER(name) LIKE ? OR LOWER(definition) LIKE ? OR LOWER(domain) LIKE ?
         LIMIT 10`
      )
      .all(like, like, like) as Array<Record<string, string>>;
    for (const i of indicators) {
      results.push({
        type: 'Indicator',
        id: i.id,
        title: i.name,
        subtitle: `${i.domain} · Unit: ${i.unit}`,
        url: `/dashboard?indicator=${i.id}`,
        meta: i.latest_global_period || 'Series',
      });
    }
  }

  if (typeFilter === 'all' || typeFilter === 'topic') {
    const topics = db
      .prepare(
        `SELECT id, slug, name, category, summary FROM diseases_topics
         WHERE status = 'published' AND (LOWER(name) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(overview) LIKE ?)
         LIMIT 10`
      )
      .all(like, like, like) as Array<Record<string, string>>;
    for (const t of topics) {
      results.push({
        type: 'Health Topic',
        id: t.id,
        title: t.name,
        subtitle: t.summary,
        url: `/topics/${t.slug}`,
        meta: t.category.replace('_', ' '),
      });
    }
  }

  if (typeFilter === 'all' || typeFilter === 'publication') {
    const pubs = db
      .prepare(
        `SELECT id, title, institution, publication_date, document_type FROM publications
         WHERE status = 'published' AND (LOWER(title) LIKE ? OR LOWER(abstract) LIKE ? OR LOWER(institution) LIKE ?)
         LIMIT 10`
      )
      .all(like, like, like) as Array<Record<string, string>>;
    for (const p of pubs) {
      results.push({
        type: 'Publication',
        id: p.id,
        title: p.title,
        subtitle: `${p.institution} · ${p.document_type}`,
        url: `/research?q=${encodeURIComponent(p.title.slice(0, 40))}`,
        meta: p.publication_date,
      });
    }
  }

  if (typeFilter === 'all' || typeFilter === 'campaign') {
    const camps = db
      .prepare(
        `SELECT id, title, organizing_institution, category, start_date FROM campaigns
         WHERE status = 'published' AND (LOWER(title) LIKE ? OR LOWER(description) LIKE ?)
         LIMIT 8`
      )
      .all(like, like) as Array<Record<string, string>>;
    for (const c of camps) {
      results.push({
        type: 'Campaign',
        id: c.id,
        title: c.title,
        subtitle: `${c.organizing_institution} · ${c.category}`,
        url: `/campaigns`,
        meta: c.start_date,
      });
    }
  }

  if (typeFilter === 'all' || typeFilter === 'news') {
    const news = db
      .prepare(
        `SELECT id, headline, publisher, published_at FROM news_articles
         WHERE status = 'published' AND (LOWER(headline) LIKE ? OR LOWER(summary) LIKE ?)
         LIMIT 8`
      )
      .all(like, like) as Array<Record<string, string>>;
    for (const n of news) {
      results.push({
        type: 'News',
        id: n.id,
        title: n.headline,
        subtitle: n.publisher,
        url: `/news`,
        meta: n.published_at,
      });
    }
  }

  if (typeFilter === 'all' || typeFilter === 'resource') {
    const resources = db
      .prepare(
        `SELECT id, title, resource_type, audience FROM educational_resources
         WHERE status = 'published' AND (LOWER(title) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(content) LIKE ?)
         LIMIT 8`
      )
      .all(like, like, like) as Array<Record<string, string>>;
    for (const r of resources) {
      results.push({
        type: 'Education',
        id: r.id,
        title: r.title,
        subtitle: `${r.resource_type} · ${r.audience}`,
        url: `/education`,
        meta: r.resource_type,
      });
    }
  }

  res.json({ query: q, results });
});

const NewsletterSchema = z.object({
  email: z.string().email().max(160),
  consentConfirmed: z.literal(true),
});

router.post('/newsletter', (req, res) => {
  const parsed = NewsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email address and explicit consent confirmation are required' });
    return;
  }

  const db = getDb();
  const normalized = parsed.data.email.toLowerCase().trim();
  db.prepare(
    `INSERT OR IGNORE INTO newsletter_subscriptions (email, consent_confirmed, created_at) VALUES (?, 1, ?)`
  ).run(normalized, new Date().toISOString());

  res.status(201).json({
    ok: true,
    message: 'Subscription recorded. Your email is stored solely for GHI digest notices.',
  });
});

export default router;
