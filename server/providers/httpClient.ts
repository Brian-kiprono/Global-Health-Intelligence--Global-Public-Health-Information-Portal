const ALLOWED_PROVIDER_HOSTS = new Set([
  'api.worldbank.org',
  'ghoapi.azureedge.net',
  'eutils.ncbi.nlm.nih.gov',
  'sdmx.data.unicef.org',
  'population.un.org',
]);

export interface FetchJsonResult<T> {
  ok: boolean;
  data?: T;
  statusCode?: number;
  error?: string;
}

export async function fetchAllowlistedJson<T>(
  rawUrl: string,
  options: { timeoutMs?: number; retries?: number; headers?: Record<string, string> } = {}
): Promise<FetchJsonResult<T>> {
  const { timeoutMs = 6500, retries = 1, headers = {} } = options;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, error: 'Invalid provider URL format' };
  }

  if (parsed.protocol !== 'https:' || !ALLOWED_PROVIDER_HOSTS.has(parsed.hostname)) {
    return { ok: false, error: `Blocked external host: ${parsed.hostname}` };
  }

  let lastError = 'Unknown network error';
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(parsed.toString(), {
        method: 'GET',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'GlobalHealthIntelligence/1.0 (+public-health-portal)',
          ...headers,
        },
      });
      clearTimeout(timer);

      if (!response.ok) {
        lastError = `HTTP ${response.status} from ${parsed.hostname}`;
        if (response.status >= 500 && attempt < retries) {
          await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
          continue;
        }
        return { ok: false, statusCode: response.status, error: lastError };
      }

      const json = (await response.json()) as T;
      return { ok: true, statusCode: response.status, data: json };
    } catch (err) {
      clearTimeout(timer);
      lastError = err instanceof Error ? err.message : 'Request failed';
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
      }
    }
  }

  return { ok: false, error: lastError };
}
