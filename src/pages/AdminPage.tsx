import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Upload, Plus } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import type { AuditLogEntry, AuthUser } from '../../shared/types.ts';

export const AdminPage: React.FC = () => {
  const { user, token } = useAuth();
  const [tab, setTab] = useState<'overview' | 'news' | 'campaigns' | 'sync' | 'audit' | 'users'>('overview');
  const [overview, setOverview] = useState<{
    role: string;
    counts: Record<string, number>;
    importJobs: Array<{
      id: number;
      source_id: string;
      status: string;
      records_imported: number;
      summary: string;
      triggered_by: string;
      created_at: string;
    }>;
  } | null>(null);
  const [newsItems, setNewsItems] = useState<Array<Record<string, unknown>>>([]);
  const [campaignItems, setCampaignItems] = useState<Array<Record<string, unknown>>>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [usersList, setUsersList] = useState<AuthUser[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);

  // Create news state
  const [headline, setHeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [publisher, setPublisher] = useState('');
  const [category, setCategory] = useState('Global health');
  const [sourceType, setSourceType] = useState<'official_announcement' | 'research_update' | 'editorial_summary' | 'third_party_reporting'>('editorial_summary');

  // Batch JSON import state
  const [batchJson, setBatchJson] = useState(
    JSON.stringify(
      {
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
      },
      null,
      2
    )
  );

  const isPrivileged =
    user && ['EDITOR', 'REVIEWER', 'ADMINISTRATOR', 'SUPER_ADMIN'].includes(user.role);
  const isAdmin = user && ['ADMINISTRATOR', 'SUPER_ADMIN'].includes(user.role);
  const canReview = user && ['REVIEWER', 'ADMINISTRATOR', 'SUPER_ADMIN'].includes(user.role);

  function loadAll() {
    if (!token || !isPrivileged) return;
    ghiApi.getAdminOverview(token).then(setOverview).catch(() => {});
    ghiApi.getAdminContent(token, 'news').then((r) => setNewsItems(r.items)).catch(() => {});
    ghiApi.getAdminContent(token, 'campaigns').then((r) => setCampaignItems(r.items)).catch(() => {});
    if (isAdmin) {
      ghiApi.getAuditLogs(token).then((r) => setAuditLogs(r.logs)).catch(() => {});
      ghiApi.getUsers(token).then((r) => setUsersList(r.users)).catch(() => {});
    }
  }

  useEffect(() => {
    loadAll();
  }, [token, user?.role]);

  if (!user || !token || !isPrivileged) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-[#E5E0D8] rounded-md p-8 space-y-4">
          <h1 className="font-serif text-2xl font-semibold text-[#0F2537]">
            Administrative & Editorial CMS Access Required
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Content workflow, live external data synchronization, and audit logs are enforced server-side for authorized Editor, Reviewer, Administrator, or Super Admin roles.
          </p>
          <Link
            to="/auth"
            className="inline-block px-4 py-2 text-xs font-semibold text-white bg-[#0F2537] rounded"
          >
            Sign In or Claim Initial Admin
          </Link>
        </div>
      </div>
    );
  }

  async function handleCreateNews(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);
    try {
      const res = await ghiApi.createNews(token, {
        headline,
        summary,
        publisher,
        publishedAt: new Date().toISOString().slice(0, 10),
        category,
        sourceType,
        regionOrCountry: 'Global',
        originalUrl: '/news',
        verificationNote: 'Submitted via GHI Editorial CMS workflow.',
        status: 'pending_review',
      });
      setFeedback(`Created news item ${res.id} (status: ${res.status}).`);
      setHeadline('');
      setSummary('');
      setPublisher('');
      loadAll();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Create failed');
    }
  }

  async function handleStatusChange(entity: string, id: string, status: string) {
    if (!token) return;
    try {
      await ghiApi.updateContentStatus(token, entity, id, status);
      setFeedback(`Updated ${entity} ${id} to ${status}.`);
      loadAll();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Status update failed');
    }
  }

  async function handleSync(sourceId: 'world-bank' | 'who-gho') {
    if (!token) return;
    setSyncing(sourceId);
    setFeedback(null);
    try {
      const res = await ghiApi.syncProvider(token, sourceId);
      setFeedback(res.summary);
      loadAll();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(null);
    }
  }

  async function handleBatchImport() {
    if (!token) return;
    setFeedback(null);
    try {
      const parsed = JSON.parse(batchJson);
      const res = await ghiApi.importObservations(token, parsed);
      setFeedback(`Imported ${res.imported} validated observations (${res.skipped} skipped).`);
      loadAll();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Invalid JSON or import error');
    }
  }

  async function handleRoleChange(id: string, role: string) {
    if (!token) return;
    try {
      await ghiApi.updateUserRole(token, id, role);
      setFeedback(`Updated role for user ${id} to ${role}.`);
      loadAll();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Role update failed');
    }
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <header className="border-b border-[#E5E0D8] pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">
            Role-Based Governance · Signed in as {user.role}
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#0F2537] mt-1">
            Administration & Content Management Console
          </h1>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5 border-b border-[#E5E0D8] pb-3">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'news', label: 'News Workflow' },
          { key: 'campaigns', label: 'Campaigns Workflow' },
          ...(isAdmin
            ? [
                { key: 'sync', label: 'Data Sync & Import' },
                { key: 'audit', label: 'Audit Logs' },
                { key: 'users', label: 'User Roles' },
              ]
            : []),
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0 ${
              tab === t.key ? 'bg-[#0F2537] text-white' : 'bg-white border border-[#E5E0D8] text-[#334155]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="p-3.5 bg-white border border-[#0F766E]/40 rounded text-xs text-[#0F2537]">
          {feedback}
        </div>
      )}

      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(overview.counts).map(([k, val]) => (
              <div key={k} className="bg-white border border-[#E5E0D8] rounded-md p-4">
                <p className="text-xs text-[#64748B] capitalize">{k.replace(/([A-Z])/g, ' $1')}</p>
                <p className="font-mono tabular-nums text-2xl font-semibold text-[#0F2537] mt-1">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E5E0D8] rounded-md p-5">
            <h2 className="font-serif text-lg font-semibold text-[#0F2537] mb-3">
              Recent Data Import & Synchronization Jobs
            </h2>
            {overview.importJobs.length === 0 ? (
              <p className="text-xs text-[#64748B]">No external sync jobs triggered yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="border-b border-[#E5E0D8] text-[#64748B]">
                    <tr>
                      <th className="py-2 pr-4">Source</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4 text-right">Records</th>
                      <th className="py-2 pr-4">Summary</th>
                      <th className="py-2">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E0D8]">
                    {overview.importJobs.map((j) => (
                      <tr key={j.id}>
                        <td className="py-2 pr-4 font-medium">{j.source_id}</td>
                        <td className="py-2 pr-4 font-mono">{j.status}</td>
                        <td className="py-2 pr-4 text-right font-mono tabular-nums">{j.records_imported}</td>
                        <td className="py-2 pr-4 text-[#475569]">{j.summary}</td>
                        <td className="py-2 font-mono text-[#64748B]">{j.created_at.slice(0, 19)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'news' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateNews} className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-md p-5 space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#0F2537] flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Submit News / Surveillance Update</span>
            </h2>
            <input
              required
              minLength={8}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Headline"
              className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
            <input
              required
              minLength={2}
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="Publisher / Institution"
              className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as typeof sourceType)}
              className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            >
              <option value="official_announcement">Official Institutional Announcement</option>
              <option value="research_update">Scientific Research Update</option>
              <option value="editorial_summary">Editorial Summary</option>
              <option value="third_party_reporting">Third-Party Reporting</option>
            </select>
            <input
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category"
              className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
            <textarea
              required
              minLength={12}
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Verified factual summary..."
              className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] rounded hover:bg-[#1E3A8A] cursor-pointer"
            >
              Submit for Editorial Review
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-md p-5 space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#0F2537]">Managed News Records</h2>
            <div className="divide-y divide-[#E5E0D8]">
              {newsItems.map((item) => (
                <div key={String(item.id)} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="max-w-md">
                    <p className="text-xs text-[#64748B]">
                      {String(item.publisher)} · Status: <strong className="text-[#0F2537]">{String(item.status)}</strong>
                    </p>
                    <p className="text-sm font-medium text-[#0F2537]">{String(item.headline)}</p>
                  </div>
                  {canReview && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => handleStatusChange('news', String(item.id), 'published')}
                        className="px-2.5 py-1 bg-[#0F766E] text-white rounded cursor-pointer"
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange('news', String(item.id), 'archived')}
                        className="px-2.5 py-1 border border-[#E5E0D8] rounded cursor-pointer"
                      >
                        Archive
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'campaigns' && (
        <div className="bg-white border border-[#E5E0D8] rounded-md p-5 space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[#0F2537]">Campaign Publication Workflow</h2>
          <div className="divide-y divide-[#E5E0D8]">
            {campaignItems.map((c) => (
              <div key={String(c.id)} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#64748B]">
                    {String(c.organizing_institution)} · {String(c.start_date)} · Status: <strong>{String(c.status)}</strong>
                  </p>
                  <p className="text-sm font-medium text-[#0F2537]">{String(c.title)}</p>
                </div>
                {canReview && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => handleStatusChange('campaigns', String(c.id), 'published')}
                      className="px-2.5 py-1 bg-[#0F766E] text-white rounded cursor-pointer"
                    >
                      Publish
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange('campaigns', String(c.id), 'archived')}
                      className="px-2.5 py-1 border border-[#E5E0D8] rounded cursor-pointer"
                    >
                      Archive
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'sync' && isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-md p-5 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[#0F2537]">
              Live External API Synchronization
            </h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              Triggers live server-side ingestion from official public APIs. Existing valid baseline data is never destroyed if an external endpoint is unreachable.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={syncing !== null}
                onClick={() => handleSync('world-bank')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{syncing === 'world-bank' ? 'Syncing World Bank...' : 'Sync World Bank Open Data'}</span>
              </button>
              <button
                type="button"
                disabled={syncing !== null}
                onClick={() => handleSync('who-gho')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F2537] hover:bg-[#1E3A52] rounded disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{syncing === 'who-gho' ? 'Syncing WHO GHO...' : 'Sync WHO Global Health Observatory'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-md p-5 space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#0F2537] flex items-center gap-2">
              <Upload className="w-4 h-4" />
              <span>Validated Observation Batch Import (JSON)</span>
            </h2>
            <textarea
              rows={10}
              value={batchJson}
              onChange={(e) => setBatchJson(e.target.value)}
              className="w-full p-3 font-mono text-xs border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
            <button
              type="button"
              onClick={handleBatchImport}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded cursor-pointer"
            >
              Validate & Import Observations
            </button>
          </div>
        </div>
      )}

      {tab === 'audit' && isAdmin && (
        <div className="bg-white border border-[#E5E0D8] rounded-md p-5 overflow-x-auto">
          <h2 className="font-serif text-lg font-semibold text-[#0F2537] mb-3">Administrative Audit Trail</h2>
          <table className="w-full text-left text-xs border-collapse">
            <thead className="border-b border-[#E5E0D8] text-[#64748B]">
              <tr>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Target</th>
                <th className="py-2 pr-4">Details</th>
                <th className="py-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {auditLogs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2 pr-4">{l.actorEmail || 'system'}</td>
                  <td className="py-2 pr-4 font-mono">{l.action}</td>
                  <td className="py-2 pr-4 font-mono">{l.entityType}:{l.entityId}</td>
                  <td className="py-2 pr-4 text-[#475569]">{l.details}</td>
                  <td className="py-2 font-mono text-[#64748B]">{l.createdAt.slice(0, 19)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && isAdmin && (
        <div className="bg-white border border-[#E5E0D8] rounded-md p-5 overflow-x-auto">
          <h2 className="font-serif text-lg font-semibold text-[#0F2537] mb-3">Registered Users & RBAC Roles</h2>
          <table className="w-full text-left text-xs border-collapse">
            <thead className="border-b border-[#E5E0D8] text-[#64748B]">
              <tr>
                <th className="py-2 pr-4">Display Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Current Role</th>
                <th className="py-2">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {usersList.map((u) => (
                <tr key={u.id}>
                  <td className="py-2 pr-4 font-medium">{u.displayName}</td>
                  <td className="py-2 pr-4">{u.email}</td>
                  <td className="py-2 pr-4 font-mono">{u.role}</td>
                  <td className="py-2">
                    <select
                      aria-label={`Assign role for ${u.email}`}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="px-2 py-1 border border-[#E5E0D8] rounded bg-[#FBF9F5]"
                    >
                      <option value="REGISTERED_USER">REGISTERED_USER</option>
                      <option value="EDITOR">EDITOR</option>
                      <option value="REVIEWER">REVIEWER</option>
                      <option value="ADMINISTRATOR">ADMINISTRATOR</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
