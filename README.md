# Wellness Bazaar

> **Curate a healthier workforce. Build a wellness programme that fits.**

Wellness Bazaar is a voice-first corporate wellness programme curator designed to help HR and Benefits teams assess workforce needs, explore wellness scenarios, browse curated services and programme templates, review explainable recommendations, compare and customise packages with illustrative INR pricing, allocate tiered offerings across workforce segments, and generate concise 3-page indicative corporate quotations.

---

## Complete Product Journey (Phases 0–12)

1. **Welcome Experience (`Phase 1`)** — Brand introduction, overview of the curation journey, and keyless entry into the workspace.
2. **Conversational Wellness Curator (`Phase 2`)** — Exploratory text and optional browser Web Speech API voice assistant (`SpeechRecognition` / `SpeechSynthesis`) with full keyboard and text fallback.
3. **Corporate Wellness Assessment (`Phase 3`)** — Multi-step organisation, workforce, objective, existing-programme, duration, and budget assessment with structured review and confirmation.
4. **Wellness Needs Analysis (`Phase 4`)** — Deterministic needs profiling identifying priority wellness themes, gaps, and recommended focus areas from confirmed assessment data.
5. **Scenario Exploration (`Phase 5`)** — Interactive "what-if" scenario comparison to test workforce, budget, and priority trade-offs before locking in recommendations.
6. **Wellness Catalogue (`Phase 6`)** — Searchable, filterable reference catalogue of 22 corporate wellness services across physical, mental, preventive, nutrition, financial, and lifestyle categories.
7. **Programme Templates (`Phase 7`)** — Curated starter corporate wellness bundles aligned to distinct workforce profiles and objectives.
8. **Explainable Recommendations (`Phase 8`)** — Transparent, weighted ranking of programme templates against the confirmed wellness needs profile, including fit scores, rationale, trade-offs, and coverage mapping.
9. **Package Comparison (`Phase 9`)** — Side-by-side comparison of up to 3 recommended programmes across fit, services, workforce coverage, and programme structure, with preferred selection handoff.
10. **Package Customisation & Illustrative Pricing (`Phase 10`)** — Add/remove catalogue services, configure duration, eligible headcount, participation rates, frequency, and pricing assumptions, with transparent illustrative INR cost estimation and unpriced service disclosures.
11. **Workforce Segmentation & Tiered Offerings (`Phase 11`)** — Split eligible headcount into configurable workforce segments, edit benefit tiers, allocate corporate-wide / tier-level / segment-level services with zero double counting, reconcile 100% headcount, and view consolidated cost breakdowns without mutating the Phase 10 baseline.
12. **Indicative Quotation Generator (`Phase 12`)** — Transforms either the Phase 10 customised package or Phase 11 segmented programme into a concise, print-ready 3-page indicative corporate quotation (`Page 1`: Cover, Summary & Pricing; `Page 2`: Programme Components & Segments; `Page 3`: Why Wellness Bazaar?, Assumptions, Exclusions & Notes) with presentation-only copy editing, immutable session version history, upstream staleness detection, and browser Print / Save PDF export.

---

## Architecture & Technology Stack

| Layer            | Technology                                                 | Role                                                                                             |
| ---------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| UI Framework     | **React 19 + TypeScript 5.8**                              | Strict-typed modular pages, layouts, and accessible UI components                                |
| Build & Bundling | **Vite 6**                                                 | Fast dev server and chunked production build (`vendor`, `domain-data`, `domain-engine`, `index`) |
| Styling          | **Tailwind CSS v4** (`@tailwindcss/vite`)                  | Responsive layout, focus rings, reduced-motion support, and A4 `@media print` styling            |
| Testing          | **Vitest 5 + Testing Library + jsdom**                     | Unit, domain, pricing, accessibility, and end-to-end journey tests                               |
| Code Quality     | **ESLint 9 + `typescript-eslint` + `jsx-a11y` + Prettier** | Static type safety, accessibility linting, and deterministic formatting                          |
| Containerisation | **Docker (multi-stage Node + Nginx) & Docker Compose**     | Reproducible keyless static production serving with security headers and `/health` endpoint      |
| Backend          | **None (Client-side session architecture)**                | Pure TypeScript domain engines running in-memory with zero external API calls                    |

### Project Structure

```text
Wellness_Bazaar/
├── docs/
│   └── ENGINEERING_HARNESS.md   # Engineering workflow, coding, security & accessibility standards
├── src/
│   ├── components/              # Reusable UI primitives & phase-specific components
│   ├── config/                  # Safe runtime configuration with keyless defaults
│   ├── data/                    # Curated catalogue, templates, pricing assumptions & reference data
│   ├── domain/                  # Pure UI-independent assessment, analysis, recommendation, pricing, segmentation & quotation engines
│   ├── hooks/                   # Session-scoped React state hooks per workflow phase
│   ├── layouts/                 # Semantic AppLayout shell (header, mobile/desktop nav, main, footer)
│   ├── pages/                   # Phase 1–12 workspace pages
│   ├── tests/                   # Vitest unit, domain, component & E2E release-readiness suites
│   ├── types/                   # Shared TypeScript interfaces across all domain modules
│   ├── utils/                   # Small pure helpers (formatting, class names)
│   ├── App.tsx                  # Root workspace routing and cross-phase state orchestration
│   ├── index.css                # Tailwind entrypoint, focus, motion & A4 print stylesheet
│   └── main.tsx                 # DOM mount entrypoint
├── .dockerignore                # Excludes node_modules, dist, .git, local env & IDE files
├── Dockerfile                   # Multi-stage Node 22 build -> Nginx 1.27 Alpine static server
├── docker-compose.yml           # Production static container (:8080) & dev profile (:5173)
├── nginx.conf                   # SPA routing, CSP/security headers, gzip & /health endpoint
├── vite.config.ts               # Build chunking, dev/preview headers & Vitest config
└── package.json
```

---

## Local Setup (Keyless Startup)

### Prerequisites

- Node.js `>= 20.0.0` (verified on Node `24.x`)
- npm `>= 10`

### Install & Run

```bash
npm install
npm run dev
```

The application runs locally at `http://localhost:5173` with **zero `.env` files, API keys, or external services**.

### Available Scripts

| Command                | Description                                                         |
| ---------------------- | ------------------------------------------------------------------- |
| `npm run dev`          | Start local Vite development server                                 |
| `npm run build`        | Type-check (`tsc -b`) and generate production bundle in `dist/`     |
| `npm run preview`      | Preview the compiled production build locally                       |
| `npm run typecheck`    | Run strict TypeScript checking (`tsc -b --noEmit`)                  |
| `npm run lint`         | Run ESLint across the codebase (including `eslint-plugin-jsx-a11y`) |
| `npm run format`       | Format source files with Prettier                                   |
| `npm run format:check` | Verify Prettier formatting                                          |
| `npm run test`         | Execute the Vitest test suite once                                  |
| `npm run check`        | Run `typecheck`, `lint`, `format:check`, and `test` together        |

---

## Docker & Nginx Deployment

No `.env` files, secrets, API keys, or backend databases are required. All Docker deployment files (`Dockerfile`, `docker-compose.yml`, `.dockerignore`, and `nginx.conf`) are included in the repository root.

### Prerequisites

- **Docker Engine** or **Docker Desktop** running locally (`docker --version`, `docker info`)
- **Docker Compose v2** (`docker compose version`)

### Build the Production Image

```bash
docker compose build
```

Builds the static application bundle using a multi-stage `node:22-alpine` build stage and packages `dist/` into an `nginx:1.27-alpine` runtime image with SPA fallback routing (`try_files $uri $uri/ /index.html`), gzip compression, immutable asset caching, and hardened security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) across `/`, `/assets/`, and `/health`.

### Start the Production Container

```bash
docker compose up --build -d
```

- **Application URL:** `http://localhost:8080`
- **Health-check endpoint:** `GET http://localhost:8080/health` (returns `200 OK` with body `ok`; Docker container health status can be inspected via `docker compose ps`)
- **Container logs:** `docker compose logs -f web`

### Stop & Shut Down Containers

```bash
# Stop the running container cleanly (preserves built image)
docker compose stop

# Stop and remove the container and default Compose network
docker compose down
```

### Optional Hot-Reload Development Container

```bash
docker compose --profile dev up --build web-dev
```

- Serves the Vite development server at `http://localhost:5173`.
- Stop with `Ctrl+C` or `docker compose --profile dev down`.

---

## Session-Only Privacy, Security & Configuration

- **Zero browser persistence**: All assessment inputs, customisations, workforce segments, and quotation versions live strictly in React in-memory state for the active browser session. The codebase makes zero use of `localStorage`, `sessionStorage`, or cookies. Refreshing or closing the tab resets the session cleanly.
- **Zero external APIs or telemetry**: No network calls, third-party trackers, LLM endpoints, or authentication flows are invoked.
- **Input & upload hygiene**: `src/domain/inputValidation.ts` sanitizes inputs and enforces safe URL schemes; `src/domain/fileUpload.ts` provides safe extension/MIME/size validation helpers.
- **No hardcoded secrets**: Optional non-secret display overrides (`VITE_APP_ENV`, `VITE_APP_NAME`, `VITE_LOG_LEVEL`) are documented in [.env.example](.env.example) and fall back safely in `src/config/env.ts`.
- **Voice accessibility**: Browser voice input/output is strictly optional; every workflow is fully usable via keyboard and text controls.

---

## Illustrative Pricing Notice

All programme figures calculated in Phases 10, 11, and 12 are illustrative planning estimates only:

> _"These are illustrative programme estimates based on assumptions and indicative rates. They are not vendor quotations or confirmed commercial pricing."_

- Prices are displayed in Indian Rupees (INR) and exclude applicable taxes (such as GST), bespoke vendor integrations, and contracted SLA terms.
- Services without illustrative benchmark pricing are explicitly disclosed as excluded from numeric totals rather than silently priced at zero.

---

## Known Limitations & Out-of-Scope Capabilities

- **Session-only state**: Work is not saved across page reloads or shared via server URLs; there is no database, backend API, or user authentication.
- **Deterministic local curator**: The Phase 2 Conversational Wellness Curator uses local deterministic intent matching and browser Web Speech APIs rather than a hosted LLM.
- **Browser print-to-PDF export**: Phase 12 generates a print-styled 3-page A4 document via the browser print dialog (`window.print()`) rather than a server-side PDF generator.
- **Non-commercial estimates**: Indicative pricing does not integrate with live wellness vendor APIs, dynamic rate cards, payments, or procurement systems.
- **No clinical or employee PII processing**: The application operates on aggregate corporate workforce profiles only and does not collect individual employee health records or medical data.

See [docs/ENGINEERING_HARNESS.md](docs/ENGINEERING_HARNESS.md) for engineering standards, accessibility conventions, and refactoring guidelines.
