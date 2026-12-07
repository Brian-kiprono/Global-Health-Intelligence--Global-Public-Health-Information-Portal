import type {
  AuditLogEntry,
  AuthUser,
  Campaign,
  Country,
  DataSource,
  DiseaseTopic,
  EducationalResource,
  Indicator,
  IndicatorObservation,
  NewsArticle,
  Publication,
  Region,
  SavedItem,
} from '../../shared/types.ts';

async function apiRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(path, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const ghiApi = {
  getRegions: () => apiRequest<{ regions: Region[] }>('/api/regions'),
  getDataSources: () => apiRequest<{ sources: DataSource[] }>('/api/data-sources'),
  getIndicators: (domain?: string) =>
    apiRequest<{ indicators: Indicator[] }>(
      domain ? `/api/indicators?domain=${encodeURIComponent(domain)}` : '/api/indicators'
    ),
  getIndicatorDetail: (id: string) =>
    apiRequest<{
      indicator: Indicator & {
        sourceFullName?: string;
        sourcePortalUrl?: string;
        licenseName?: string;
      };
      observations: IndicatorObservation[];
    }>(`/api/indicators/${encodeURIComponent(id)}`),
  getObservations: (params: {
    indicatorId?: string;
    region?: string;
    country?: string;
    year?: number;
    fromYear?: number;
    toYear?: number;
  }) => {
    const sp = new URLSearchParams();
    if (params.indicatorId) sp.set('indicatorId', params.indicatorId);
    if (params.region) sp.set('region', params.region);
    if (params.country) sp.set('country', params.country);
    if (params.year) sp.set('year', String(params.year));
    if (params.fromYear) sp.set('fromYear', String(params.fromYear));
    if (params.toYear) sp.set('toYear', String(params.toYear));
    return apiRequest<{ observations: Array<IndicatorObservation & { numericCode?: string }> }>(
      `/api/observations?${sp.toString()}`
    );
  },
  getCountries: (params: { region?: string; q?: string; sort?: string; page?: number; limit?: number } = {}) => {
    const sp = new URLSearchParams();
    if (params.region) sp.set('region', params.region);
    if (params.q) sp.set('q', params.q);
    if (params.sort) sp.set('sort', params.sort);
    if (params.page) sp.set('page', String(params.page));
    if (params.limit) sp.set('limit', String(params.limit));
    return apiRequest<{
      total: number;
      page: number;
      limit: number;
      countries: Array<
        Country & {
          latestLifeExpectancy: number | null;
          latestLifeExpectancyYear: number | null;
          latestUhcIndex: number | null;
          latestDtp3: number | null;
        }
      >;
    }>(`/api/countries?${sp.toString()}`);
  },
  getCountryDetail: (code: string) =>
    apiRequest<{
      country: Country;
      observations: Array<
        IndicatorObservation & {
          indicatorName: string;
          domain: string;
          unit: string;
          methodology: string;
          limitations: string;
        }
      >;
    }>(`/api/countries/${encodeURIComponent(code)}`),
  compareCountries: (codes: string[]) =>
    apiRequest<{
      countries: Country[];
      indicators: Indicator[];
      observations: IndicatorObservation[];
    }>(`/api/countries/compare?codes=${encodeURIComponent(codes.join(','))}`),
  getTopics: (params: { category?: string; q?: string } = {}) => {
    const sp = new URLSearchParams();
    if (params.category) sp.set('category', params.category);
    if (params.q) sp.set('q', params.q);
    return apiRequest<{ topics: DiseaseTopic[] }>(`/api/topics?${sp.toString()}`);
  },
  getTopicDetail: (slug: string) =>
    apiRequest<{ topic: DiseaseTopic }>(`/api/topics/${encodeURIComponent(slug)}`),
  getPublications: (params: { q?: string; type?: string; topic?: string; livePubmed?: boolean } = {}) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.type) sp.set('type', params.type);
    if (params.topic) sp.set('topic', params.topic);
    if (params.livePubmed) sp.set('livePubmed', 'true');
    return apiRequest<{
      publications: Publication[];
      pubmedLive: {
        attempted: boolean;
        ok: boolean;
        cached: boolean;
        items: Publication[];
        error?: string;
      };
    }>(`/api/publications?${sp.toString()}`);
  },
  getCampaigns: (params: { phase?: string; category?: string; q?: string } = {}) => {
    const sp = new URLSearchParams();
    if (params.phase) sp.set('phase', params.phase);
    if (params.category) sp.set('category', params.category);
    if (params.q) sp.set('q', params.q);
    return apiRequest<{ campaigns: Campaign[] }>(`/api/campaigns?${sp.toString()}`);
  },
  getNews: (params: { sourceType?: string; category?: string } = {}) => {
    const sp = new URLSearchParams();
    if (params.sourceType) sp.set('sourceType', params.sourceType);
    if (params.category) sp.set('category', params.category);
    return apiRequest<{ articles: NewsArticle[] }>(`/api/news?${sp.toString()}`);
  },
  getResources: (params: { audience?: string; type?: string } = {}) => {
    const sp = new URLSearchParams();
    if (params.audience) sp.set('audience', params.audience);
    if (params.type) sp.set('type', params.type);
    return apiRequest<{ resources: EducationalResource[] }>(`/api/resources?${sp.toString()}`);
  },
  globalSearch: (q: string, type = 'all') =>
    apiRequest<{
      query: string;
      results: Array<{
        type: string;
        id: string;
        title: string;
        subtitle: string;
        url: string;
        meta: string;
      }>;
    }>(`/api/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(type)}`),
  subscribeNewsletter: (email: string) =>
    apiRequest<{ ok: boolean; message: string }>('/api/newsletter', {
      method: 'POST',
      body: { email, consentConfirmed: true },
    }),
  getBootstrapStatus: () =>
    apiRequest<{ adminClaimed: boolean; envPasscodeConfigured: boolean; canClaimFirstAdmin: boolean }>(
      '/api/auth/bootstrap-status'
    ),
  claimAdmin: (body: { email: string; displayName: string; password: string; passcode?: string }) =>
    apiRequest<{ token: string; expiresAt: string; user: AuthUser }>('/api/auth/claim-admin', {
      method: 'POST',
      body,
    }),
  register: (body: { email: string; displayName: string; password: string }) =>
    apiRequest<{ token: string; expiresAt: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body,
    }),
  login: (body: { email: string; password: string }) =>
    apiRequest<{ token: string; expiresAt: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body,
    }),
  getBookmarks: (token: string) =>
    apiRequest<{ bookmarks: SavedItem[] }>('/api/user/bookmarks', { token }),
  addBookmark: (
    token: string,
    body: { itemType: SavedItem['itemType']; itemKey: string; label: string; metadataJson?: string }
  ) => apiRequest<{ ok: boolean }>('/api/user/bookmarks', { method: 'POST', body, token }),
  deleteBookmark: (token: string, id: number) =>
    apiRequest<{ ok: boolean }>(`/api/user/bookmarks/${id}`, { method: 'DELETE', token }),
  savePreferences: (
    token: string,
    body: { language: string; highContrast: boolean; largeText: boolean }
  ) => apiRequest<{ ok: boolean }>('/api/user/preferences', { method: 'PUT', body, token }),
  getAdminOverview: (token: string) =>
    apiRequest<{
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
    }>('/api/admin/overview', { token }),
  getAdminContent: (token: string, entity: string) =>
    apiRequest<{ items: Array<Record<string, unknown>> }>(`/api/admin/content/${entity}`, { token }),
  createNews: (token: string, body: Record<string, unknown>) =>
    apiRequest<{ id: string; status: string }>('/api/admin/content/news', {
      method: 'POST',
      body,
      token,
    }),
  createCampaign: (token: string, body: Record<string, unknown>) =>
    apiRequest<{ id: string; status: string }>('/api/admin/content/campaigns', {
      method: 'POST',
      body,
      token,
    }),
  updateContentStatus: (token: string, entity: string, id: string, status: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/content/${entity}/${id}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    }),
  deleteContent: (token: string, entity: string, id: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/content/${entity}/${id}`, {
      method: 'DELETE',
      token,
    }),
  syncProvider: (token: string, sourceId: 'world-bank' | 'who-gho') =>
    apiRequest<{ ok: boolean; recordsImported: number; summary: string }>('/api/admin/sync', {
      method: 'POST',
      body: { sourceId },
      token,
    }),
  importObservations: (token: string, body: unknown) =>
    apiRequest<{ imported: number; skipped: number }>('/api/admin/import', {
      method: 'POST',
      body,
      token,
    }),
  getAuditLogs: (token: string) =>
    apiRequest<{ logs: AuditLogEntry[] }>('/api/admin/audit-logs', { token }),
  getUsers: (token: string) =>
    apiRequest<{ users: AuthUser[] }>('/api/admin/users', { token }),
  updateUserRole: (token: string, id: string, role: string) =>
    apiRequest<{ ok: boolean }>(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: { role },
      token,
    }),
};
