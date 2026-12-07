# Global Health Intelligence (GHI)

An independent, international public health intelligence, statistics, country profiles, scientific research, and epidemiological monitoring platform.

> **Institutional Independence & Medical Disclaimer**: Global Health Intelligence is an independent digital platform designed for public health education, statistical literacy, and research discovery. It is **not** affiliated with, endorsed by, or an official service of the World Health Organization (WHO), UNICEF, the World Bank, or any national ministry of health, and does not provide personalized medical diagnosis or clinical treatment.

---

## Core Features

1. **Global Health Observatory (`/dashboard`)**: Interactive Natural Earth vector choropleth map (`world-atlas` + `d3-geo` + `topojson-client`) with accessible tabular view toggle, multi-country ranking charts (`recharts`), multi-year trend trajectories, indicator definitions, methodological limitations, CSV export, and explicit unavailable-data hatching (missing values are never coerced to zero).
2. **Country Intelligence Profiles (`/countries`, `/countries/:code`, `/compare`)**: 28 representative countries across 6 global regions with region/search/sort/pagination controls, health system summaries, national ministry links, and a multi-country comparative matrix (up to 6 countries simultaneously).
3. **Diseases & Health Topics Directory (`/topics`, `/topics/:slug`)**: Structured evidence-based briefs covering infectious diseases, noncommunicable diseases, and environmental/maternal/mental health topics with transmission, warning signs, prevention, emergency notices, references, and review dates.
4. **Research & Publications Library (`/research`)**: Curated repository of flagship reports paired with an optional **Live NCBI PubMed E-Utilities API** search mode, one-click citation copying, and authenticated bookmarking.
5. **Health Campaigns (`/campaigns`) & News Center (`/news`)**: Date-verified campaign classification (`active`, `upcoming`, `historical`) and source-classified news (`official_announcement`, `research_update`, `editorial_summary`, `third_party_reporting`).
6. **Health Education Center (`/education`)**: Plain-language statistical explainers and an epidemiological glossary.
7. **Global Portal Search (`/search`)**: Server-side cross-entity search across countries, indicators, health topics, publications, campaigns, news, and educational materials.
8. **Role-Based Access Control & Editorial CMS (`/auth`, `/account`, `/admin`)**:
   - Roles: `PUBLIC`, `REGISTERED_USER`, `EDITOR`, `REVIEWER`, `ADMINISTRATOR`, `SUPER_ADMIN`.
   - First-run Super Admin claim flow (locks automatically once claimed, or gated via `ADMIN_BOOTSTRAP_PASSCODE`).
   - Editorial workflow (`draft` → `pending_review` → `approved` → `published` → `archived`), audit logging, user role management, validated JSON observation batch import, and live external API synchronization.
9. **Accessibility & Localization Readiness**: WCAG 2.2 AA targeted layout, skip-to-content landmark, keyboard-focusable map features + table toggle, reduced-motion media support, high-contrast and 18px base text toggles, and multi-language shell (`en`, `fr`, `es`, `ar` with RTL layout support).

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite 8, React Router 7, Tailwind CSS v4, Recharts, `d3-geo` + `topojson-client` + `world-atlas`, Lucide Icons.
- **Backend**: Node.js 22+, Express 4, Zod validation, `helmet`, `cors`, `express-rate-limit`.
- **Database**: Embedded SQLite via Node 22 built-in `node:sqlite` (`DatabaseSync` with WAL & foreign keys) for zero-config local execution, plus full PostgreSQL / Supabase SQL migration & Row Level Security policies in `database/migrations/001_postgres_supabase_schema.sql`.
- **Testing**: Vitest & React Testing Library (`tests/api.integration.test.ts`, `tests/frontend.test.tsx`).

---

## Project Structure

```text
├── api/index.ts                          # Vercel serverless Express entrypoint
├── database/migrations/
│   └── 001_postgres_supabase_schema.sql  # PostgreSQL / Supabase schema & RLS policies
├── server/
│   ├── app.ts                            # Express API factory (Helmet, CORS, rate limits)
│   ├── db/
│   │   ├── client.ts                     # SQLite singleton client
│   │   ├── migrate.ts                    # Idempotent SQLite relational schema
│   │   ├── seed.ts                       # Transactional seed runner
│   │   └── seedData.ts                   # Verifiable reference snapshot datasets
│   ├── middleware/auth.ts                # scrypt password hashing, HMAC tokens, RBAC, audit logs
│   ├── providers/
│   │   ├── httpClient.ts                 # SSRF-safe allowlisted HTTP client
│   │   ├── worldBankProvider.ts          # World Bank Open Data API v2 adapter
│   │   ├── whoProvider.ts                # WHO GHO OData API adapter
│   │   └── pubMedProvider.ts             # NCBI PubMed E-Utilities adapter
│   ├── routes/                           # auth, publicData, content, user, admin endpoints
│   └── services/syncService.ts           # Live sync & validated observation import
├── shared/types.ts                       # Shared domain TypeScript interfaces
├── src/
│   ├── components/                       # Layout, WorldHealthMap, ProvenanceLabel
│   ├── context/AuthContext.tsx           # In-memory session token, i18n, a11y preferences
│   ├── i18n/translations.ts              # Translation dictionary + RTL metadata
│   ├── pages/                            # 18 route modules (lazy-loaded)
│   └── services/api.ts                   # Typed frontend API client
├── tests/                                # API integration & React component tests
├── server.ts                             # Local dev & production Node server (port 3000)
├── netlify.toml                          # Netlify build, redirects & security headers
└── vercel.json                           # Vercel build, API rewrites & security headers
```

---

## Local Development Setup

### Prerequisites
- **Node.js v22.x** or newer (required for built-in `node:sqlite`)
- **npm 10+**

### Installation & Run
```bash
npm install
cp .env.example .env
npm run dev
```
The server automatically applies SQLite migrations, seeds the clearly labeled `reference_snapshot` baseline dataset if empty, and starts on **`http://localhost:3000`**.

### Useful Scripts
| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts Express API + Vite middleware on port 3000 |
| `npm run build` | Builds production frontend bundle into `dist/` |
| `npm start` | Serves production build and API via Express |
| `npm test` | Runs Vitest API integration & frontend component tests |
| `npm run typecheck` | Runs TypeScript `tsc --noEmit` verification |
| `npm run db:migrate` | Runs SQLite schema migrations |
| `npm run db:seed` | Reseeds baseline reference datasets |

---

## External Data Sources & API Discovery

| Source | Purpose | Auth / Key | Rate Limit & Terms | Server-Side Adapter |
| :--- | :--- | :--- | :--- | :--- |
| **World Bank Open Data API v2** | Life expectancy, under-5 mortality, health expenditure | Free, no key required | Public REST; cached in DB | `server/providers/worldBankProvider.ts` |
| **WHO Global Health Observatory (GHO)** | Maternal mortality, UHC index, TB, malaria | Free, no key required | OData API; WHO open data terms | `server/providers/whoProvider.ts` |
| **NCBI PubMed E-Utilities** | Live peer-reviewed biomedical literature search | Free; optional `NCBI_API_KEY` | 3 req/s (10 req/s with key); 15m cache | `server/providers/pubMedProvider.ts` |
| **UNICEF Data / UN Population / OWID** | Child survival, immunization, curated references | Free / Attribution required | CC BY 4.0 / UNICEF Open Data | Attribution & JSON/CSV import pipeline |

---

## Backend REST API Endpoints

- `GET /api/health` — Service & database readiness
- `GET /api/regions` — Six global regions with country counts
- `GET /api/countries` — Filtered, sorted, paginated country profiles
- `GET /api/countries/:code` — Country intelligence detail + observations
- `GET /api/countries/compare?codes=JPN,USA,NGA` — Side-by-side indicator matrix
- `GET /api/indicators` & `GET /api/indicators/:id` — Indicator definitions & series
- `GET /api/observations` — Filtered indicator observations
- `GET /api/data-sources` — Source registry, licensing & sync metadata
- `GET /api/topics` & `GET /api/topics/:slug` — Diseases & health topic briefs
- `GET /api/publications?livePubmed=true` — Research repository + optional live PubMed
- `GET /api/campaigns`, `GET /api/news`, `GET /api/resources` — Outreach & literacy
- `GET /api/search?q=...` — Unified cross-entity search
- `POST /api/newsletter` — Consent-verified digest subscription
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/claim-admin`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET/POST/DELETE /api/user/bookmarks`, `GET/PUT /api/user/preferences`
- `GET/POST/PATCH/DELETE /api/admin/*` — Protected CMS, live sync, JSON import, audit logs & RBAC

---

## Deployment (Vercel, Netlify & Supabase)

1. **Vercel**: `vercel.json` and `api/index.ts` route `/api/*` to the Express serverless handler and static routes to `dist/index.html`. For persistent multi-region production storage, provision a **Supabase / PostgreSQL** database, apply `database/migrations/001_postgres_supabase_schema.sql`, and set `DATABASE_URL` + `SESSION_SECRET` + `ADMIN_BOOTSTRAP_PASSCODE` in Vercel Environment Variables.
2. **Netlify**: `netlify.toml` configures `npm run build`, publishes `dist/`, and applies security headers. Pair with a hosted Node runtime or Netlify Functions adapter for `/api/*`.

---

## Security Safeguards & Known Limitations

- **Safeguards Verified**:
  - Passwords hashed server-side with `crypto.scryptSync` + 16-byte random salt and `timingSafeEqual`.
  - Bearer session tokens stored strictly in React memory (never `localStorage`/`sessionStorage`) and HMAC-hashed in the database.
  - All SQL queries are parameterized; inputs are validated with Zod; external provider calls enforce an HTTPS host allowlist.
  - RBAC permissions are enforced on the Express backend, with administrative mutations logged to `audit_logs`.
- **Known Limitations**:
  - Local runtime uses `node:sqlite` for zero-config execution; serverless runtimes (Vercel `/tmp`) do not persist SQLite writes across cold starts until connected to hosted PostgreSQL/Supabase.
  - Live external API sync (`World Bank`, `WHO GHO`, `PubMed`) depends on outbound HTTPS access from the host environment; when offline, the platform transparently serves the clearly labeled `reference_snapshot` baseline.
  - Draft legal/governance documents require formal review by qualified legal counsel before institutional launch.
