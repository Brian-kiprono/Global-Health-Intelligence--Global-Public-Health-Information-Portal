import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const tempDbPath = path.join(os.tmpdir(), `ghi-test-${Date.now()}.sqlite`);
process.env.SQLITE_DB_PATH = tempDbPath;
process.env.NODE_ENV = 'test';
process.env.ENABLE_LIVE_EXTERNAL_SYNC = 'false';

import { createApiApp } from '../server/app.ts';
import { closeDb } from '../server/db/client.ts';
import { seedDatabase } from '../server/db/seed.ts';

let server: Server;
let baseUrl = '';
let userToken = '';
let adminToken = '';

beforeAll(async () => {
  seedDatabase(true);
  const app = createApiApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  closeDb();
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('Global Health Intelligence API Integration Suite', () => {
  it('returns database health and seeded counts without auth', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; database: { countries: number; observations: number } };
    expect(body.status).toBe('ok');
    expect(body.database.countries).toBeGreaterThanOrEqual(25);
    expect(body.database.observations).toBeGreaterThan(200);
  });

  it('filters countries by region and returns structured country detail', async () => {
    const listRes = await fetch(`${baseUrl}/api/countries?region=AFR`);
    expect(listRes.status).toBe(200);
    const list = (await listRes.json()) as { countries: Array<{ code: string; regionCode: string }> };
    expect(list.countries.length).toBeGreaterThanOrEqual(4);
    expect(list.countries.every((c) => c.regionCode === 'AFR')).toBe(true);

    const detailRes = await fetch(`${baseUrl}/api/countries/NGA`);
    expect(detailRes.status).toBe(200);
    const detail = (await detailRes.json()) as { country: { name: string }; observations: unknown[] };
    expect(detail.country.name).toBe('Nigeria');
    expect(detail.observations.length).toBeGreaterThan(5);
  });

  it('explicitly preserves unavailable status rather than coercing missing malaria data to zero', async () => {
    const res = await fetch(`${baseUrl}/api/observations?indicatorId=malaria-incidence&country=JPN`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      observations: Array<{ value: number | null; valueStatus: string }>;
    };
    expect(body.observations.length).toBe(1);
    expect(body.observations[0].value).toBeNull();
    expect(body.observations[0].valueStatus).toBe('unavailable');
  });

  it('compares multiple countries across compatible indicators', async () => {
    const res = await fetch(`${baseUrl}/api/countries/compare?codes=JPN,USA,NGA`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { countries: unknown[]; indicators: unknown[]; observations: unknown[] };
    expect(body.countries.length).toBe(3);
    expect(body.indicators.length).toBeGreaterThanOrEqual(8);
    expect(body.observations.length).toBeGreaterThan(15);
  });

  it('searches across countries, topics, publications, campaigns, and news', async () => {
    const res = await fetch(`${baseUrl}/api/search?q=malaria`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { results: Array<{ type: string }> };
    expect(body.results.length).toBeGreaterThanOrEqual(2);
  });

  it('enforces RBAC: rejects unauthenticated admin access and blocks regular user from admin endpoints', async () => {
    const unauth = await fetch(`${baseUrl}/api/admin/overview`);
    expect(unauth.status).toBe(401);

    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'researcher@example.org',
        displayName: 'Field Researcher',
        password: 'StrongPassword123',
      }),
    });
    expect(regRes.status).toBe(201);
    const regBody = (await regRes.json()) as { token: string; user: { role: string } };
    expect(regBody.user.role).toBe('REGISTERED_USER');
    userToken = regBody.token;

    const forbidden = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    expect(forbidden.status).toBe(403);
  });

  it('allows one-time first-run Super Admin claim, locks afterward, and enforces CMS workflow + audit logs', async () => {
    const claimRes = await fetch(`${baseUrl}/api/auth/claim-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'director@ghi.example.org',
        displayName: 'Platform Director',
        password: 'DirectorSecurePassword2026!',
      }),
    });
    expect(claimRes.status).toBe(201);
    const claimBody = (await claimRes.json()) as { token: string; user: { role: string } };
    expect(claimBody.user.role).toBe('SUPER_ADMIN');
    adminToken = claimBody.token;

    // Second claim must be rejected when ADMIN_BOOTSTRAP_PASSCODE is unset
    const secondClaim = await fetch(`${baseUrl}/api/auth/claim-admin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'attacker@example.org',
        displayName: 'Attacker',
        password: 'AttackerPassword123!',
      }),
    });
    expect(secondClaim.status).toBe(403);

    // Create draft news and publish it via CMS
    const createNews = await fetch(`${baseUrl}/api/admin/content/news`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        headline: 'Quarterly Epidemiological Dataset Verification Complete',
        summary: 'Routine verification completed for 2022 baseline datasets.',
        publisher: 'GHI Editorial Board',
        publishedAt: '2026-12-07',
        category: 'Global health',
        sourceType: 'editorial_summary',
        regionOrCountry: 'Global',
        originalUrl: '/methodology',
        verificationNote: 'Verified by editorial review',
        status: 'pending_review',
      }),
    });
    expect(createNews.status).toBe(201);
    const created = (await createNews.json()) as { id: string };

    const publishRes = await fetch(`${baseUrl}/api/admin/content/news/${created.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'published' }),
    });
    expect(publishRes.status).toBe(200);

    // Check audit logs recorded the actions
    const auditRes = await fetch(`${baseUrl}/api/admin/audit-logs`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(auditRes.status).toBe(200);
    const auditBody = (await auditRes.json()) as { logs: Array<{ action: string }> };
    expect(auditBody.logs.some((l) => l.action === 'CREATE_NEWS')).toBe(true);
    expect(auditBody.logs.some((l) => l.action === 'UPDATE_CONTENT_STATUS')).toBe(true);
  });

  it('validates and imports observation batches cleanly', async () => {
    const res = await fetch(`${baseUrl}/api/admin/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        sourceId: 'world-bank',
        observations: [
          {
            indicatorId: 'life-expectancy',
            countryCode: 'JPN',
            year: 2023,
            value: 84.1,
            valueStatus: 'estimated',
            reportingPeriod: '2023',
          },
        ],
      }),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as { imported: number };
    expect(body.imported).toBe(1);
  });
});
