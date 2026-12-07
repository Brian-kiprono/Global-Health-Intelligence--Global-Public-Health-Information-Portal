export type UserRole =
  | 'PUBLIC'
  | 'REGISTERED_USER'
  | 'EDITOR'
  | 'REVIEWER'
  | 'ADMINISTRATOR'
  | 'SUPER_ADMIN';

export type ContentStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'published'
  | 'archived';

export type DataProvenance =
  | 'live_api'
  | 'latest_published'
  | 'historical_verified'
  | 'imported_dataset'
  | 'reference_snapshot';

export type NewsSourceType =
  | 'official_announcement'
  | 'research_update'
  | 'third_party_reporting'
  | 'editorial_summary';

export type CampaignPhase = 'active' | 'upcoming' | 'historical';

export interface Region {
  id: string;
  code: string;
  name: string;
  description: string;
  countryCount?: number;
}

export interface Country {
  code: string; // ISO-3166-1 alpha-3
  iso2: string;
  numericCode: string; // ISO-3166-1 numeric (3-digit string for map TopoJSON join)
  name: string;
  regionCode: string;
  regionName?: string;
  incomeGroup: string;
  population: number | null;
  populationYear: number | null;
  populationSource: string | null;
  capital: string | null;
  healthSystemSummary: string;
  keyChallenges: string[];
  ministryUrl: string | null;
  status: ContentStatus;
}

export interface DataSource {
  id: string;
  name: string;
  shortName: string;
  category: 'multilateral' | 'development' | 'research' | 'curated_dataset';
  baseUrl: string;
  portalUrl: string;
  apiAvailable: boolean;
  requiresKey: boolean;
  licenseName: string;
  attributionText: string;
  updateCadence: string;
  lastSyncedAt: string | null;
  lastSyncStatus: 'idle' | 'ok' | 'degraded' | 'offline';
}

export interface Indicator {
  id: string;
  code: string;
  sourceCode: string;
  sourceId: string;
  sourceName?: string;
  name: string;
  domain:
    | 'Mortality & Longevity'
    | 'Maternal & Child Health'
    | 'Immunization'
    | 'Infectious Diseases'
    | 'Noncommunicable Diseases'
    | 'Health Systems & Financing';
  unit: string;
  definition: string;
  methodology: string;
  limitations: string;
  isEstimate: boolean;
  higherIsBetter: boolean | null;
  latestGlobalValue: number | null;
  latestGlobalPeriod: string | null;
  provenance: DataProvenance;
  lastUpdatedAt: string;
}

export interface IndicatorObservation {
  id: number;
  indicatorId: string;
  countryCode: string;
  countryName?: string;
  regionCode?: string;
  year: number;
  sex: 'all' | 'female' | 'male';
  value: number | null;
  valueStatus: 'reported' | 'estimated' | 'unavailable';
  provenance: DataProvenance;
  sourceId: string;
  sourceName?: string;
  reportingPeriod: string;
  retrievedAt: string;
}

export interface DiseaseTopic {
  id: string;
  slug: string;
  name: string;
  category: 'infectious' | 'noncommunicable' | 'public_health_topic';
  summary: string;
  overview: string;
  publicHealthSignificance: string;
  causesAndTransmission: string;
  symptomsAndWarningSigns: string;
  preventionGuidance: string;
  globalBurdenContext: string;
  geographicDistribution: string;
  emergencyNote: string;
  references: Array<{ title: string; publisher: string; url: string }>;
  reviewedBy: string | null;
  lastReviewedAt: string;
  status: ContentStatus;
}

export interface Publication {
  id: string;
  title: string;
  authors: string[];
  institution: string;
  publicationDate: string;
  topic: string;
  geographicRelevance: string;
  language: string;
  documentType:
    | 'Research Report'
    | 'Scientific Publication'
    | 'Policy Brief'
    | 'Technical Guideline'
    | 'Fact Sheet'
    | 'Statistical Report';
  abstract: string;
  doi: string | null;
  pmid: string | null;
  sourceUrl: string;
  citationText: string;
  provenance: DataProvenance;
  status: ContentStatus;
}

export interface Campaign {
  id: string;
  title: string;
  organizingInstitution: string;
  category: string;
  description: string;
  targetAudience: string;
  geographicCoverage: string;
  startDate: string;
  endDate: string | null;
  phase: CampaignPhase;
  officialUrl: string;
  relatedTopics: string[];
  imageUrl: string | null;
  status: ContentStatus;
}

export interface NewsArticle {
  id: string;
  headline: string;
  summary: string;
  publisher: string;
  publishedAt: string;
  category: string;
  sourceType: NewsSourceType;
  regionOrCountry: string;
  originalUrl: string;
  verificationNote: string;
  status: ContentStatus;
}

export interface EducationalResource {
  id: string;
  slug: string;
  title: string;
  resourceType: 'Beginner Guide' | 'Public Health Explainer' | 'FAQ' | 'Glossary' | 'Learning Module';
  audience: 'General Public' | 'Students & Educators' | 'Health Communicators';
  topic: string;
  summary: string;
  content: string;
  clinicalDisclaimer: string;
  citations: Array<{ label: string; url: string }>;
  imageUrl: string | null;
  lastReviewedAt: string;
  status: ContentStatus;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

export interface SavedItem {
  id: number;
  userId: string;
  itemType: 'country' | 'indicator' | 'publication' | 'topic' | 'comparison';
  itemKey: string;
  label: string;
  metadataJson: string | null;
  createdAt: string;
}

export interface AuditLogEntry {
  id: number;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}
