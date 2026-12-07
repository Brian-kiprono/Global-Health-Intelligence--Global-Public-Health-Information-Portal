import { z } from 'zod';
import { fetchAllowlistedJson } from './httpClient.ts';
import type { Publication } from '../../shared/types.ts';

const ESearchSchema = z.object({
  esearchresult: z.object({
    idlist: z.array(z.string()),
  }),
});

const ESummaryItemSchema = z.object({
  uid: z.string(),
  title: z.string().optional(),
  pubdate: z.string().optional(),
  fulljournalname: z.string().optional(),
  source: z.string().optional(),
  authors: z.array(z.object({ name: z.string() })).optional(),
  elocationid: z.string().optional(),
});

// In-memory TTL cache to respect NCBI 3 req/s rate limit
const pubmedCache = new Map<string, { expiresAt: number; items: Publication[] }>();

export async function searchPubMedLive(
  query: string,
  maxResults = 8
): Promise<{ ok: boolean; items: Publication[]; cached: boolean; error?: string }> {
  const cleanQuery = query.trim().slice(0, 120);
  if (!cleanQuery) {
    return { ok: true, items: [], cached: false };
  }

  const cacheKey = `${cleanQuery.toLowerCase()}::${maxResults}`;
  const hit = pubmedCache.get(cacheKey);
  if (hit && hit.expiresAt > Date.now()) {
    return { ok: true, items: hit.items, cached: true };
  }

  if (process.env.ENABLE_LIVE_EXTERNAL_SYNC === 'false') {
    return { ok: false, items: [], cached: false, error: 'Live external sync disabled' };
  }

  const base = process.env.PUBMED_API_BASE || 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
  const apiKeyParam = process.env.NCBI_API_KEY ? `&api_key=${encodeURIComponent(process.env.NCBI_API_KEY)}` : '';
  const searchUrl = `${base}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(
    `${cleanQuery} AND ("public health"[MeSH Terms] OR epidemiology[Title/Abstract])`
  )}&retmode=json&retmax=${maxResults}&sort=pub_date${apiKeyParam}`;

  const searchRes = await fetchAllowlistedJson<unknown>(searchUrl, { timeoutMs: 6500 });
  if (!searchRes.ok || !searchRes.data) {
    return { ok: false, items: [], cached: false, error: searchRes.error || 'PubMed search failed' };
  }

  const parsedSearch = ESearchSchema.safeParse(searchRes.data);
  if (!parsedSearch.success || parsedSearch.data.esearchresult.idlist.length === 0) {
    return { ok: true, items: [], cached: false };
  }

  const ids = parsedSearch.data.esearchresult.idlist.join(',');
  const summaryUrl = `${base}/esummary.fcgi?db=pubmed&id=${encodeURIComponent(ids)}&retmode=json${apiKeyParam}`;
  const summaryRes = await fetchAllowlistedJson<{ result?: Record<string, unknown> }>(summaryUrl, {
    timeoutMs: 6500,
  });

  if (!summaryRes.ok || !summaryRes.data?.result) {
    return { ok: false, items: [], cached: false, error: summaryRes.error || 'PubMed summary lookup failed' };
  }

  const items: Publication[] = [];
  for (const id of parsedSearch.data.esearchresult.idlist) {
    const rawItem = summaryRes.data.result[id];
    const parsedItem = ESummaryItemSchema.safeParse(rawItem);
    if (!parsedItem.success) continue;
    const item = parsedItem.data;
    const doiMatch = item.elocationid?.match(/10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+/);
    const authors = (item.authors || []).slice(0, 6).map((a) => a.name);
    const journal = item.fulljournalname || item.source || 'PubMed Indexed Journal';
    const pubDate = item.pubdate || 'Unknown date';

    items.push({
      id: `pmid-${item.uid}`,
      title: (item.title || 'Untitled biomedical article').replace(/\.$/, ''),
      authors: authors.length > 0 ? authors : ['Listed in PubMed record'],
      institution: journal,
      publicationDate: pubDate,
      topic: cleanQuery,
      geographicRelevance: 'Global Biomedical Literature',
      language: 'English',
      documentType: 'Scientific Publication',
      abstract: `Live bibliographic metadata retrieved from NCBI PubMed (PMID: ${item.uid}). Click "Open Source Record" to read the full abstract and publisher text on PubMed.`,
      doi: doiMatch ? doiMatch[0] : null,
      pmid: item.uid,
      sourceUrl: `https://pubmed.ncbi.nlm.nih.gov/${item.uid}/`,
      citationText: `${authors[0] || journal}. ${item.title || ''} ${journal}. ${pubDate}. PMID: ${item.uid}.`,
      provenance: 'live_api',
      status: 'published',
    });
  }

  pubmedCache.set(cacheKey, { expiresAt: Date.now() + 1000 * 60 * 15, items });
  return { ok: true, items, cached: false };
}
