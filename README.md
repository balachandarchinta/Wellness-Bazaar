# Wellness Bazaar

> **Curate a healthier workforce. Build a wellness programme that fits.**

Wellness Bazaar is a corporate wellness programme curation prototype that helps organisations move from fragmented, ad-hoc wellness offerings to structured, workforce-aware, and budget-aligned programmes.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Our Solution](#our-solution)
- [Key Features](#key-features)
- [Application Workflow](#application-workflow)
- [Screenshots](#screenshots)
- [Target Users](#target-users)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Development Phases](#development-phases)
- [Run Locally](#run-locally)
- [Run with Docker](#run-with-docker)
- [Prototype Limitations](#prototype-limitations)
- [Future Roadmap](#future-roadmap)
- [Project Status](#project-status)

---

## Project Overview

Corporate wellness initiatives are frequently assembled from disconnected point solutions, spreadsheets, and opaque vendor brochures. Wellness Bazaar demonstrates an end-to-end curation workspace where HR, People, and Benefits teams can capture organisational context, analyse workforce wellness priorities, explore structured scenarios, evaluate explainable programme recommendations, compare alternatives side by side, customise service mixes with transparent illustrative INR estimates, tailor benefit tiers across workforce segments, and produce a concise 3-page indicative corporate quotation.

The prototype runs completely client-side with deterministic domain engines, illustrative reference data, keyless startup, and session-only state (zero browser storage persistence or external API dependencies).

---

## Problem Statement

Organisations designing or renewing corporate wellness programmes commonly face six recurring challenges:

- **Fragmented wellness services:** Preventive health check-ups, mental wellbeing support, OPD benefits, fitness memberships, and chronic-care programmes are spread across separate providers and inconsistent formats.
- **Difficulty designing structured programmes:** HR teams often lack a repeatable framework to connect workforce realities (size, work model, age profile, existing benefits) to a cohesive multi-month programme.
- **Diverse workforce needs:** Office-based, hybrid, field/distributed employees, and people leaders have different access channels, schedules, and health priorities that a single flat package rarely serves well.
- **Manual programme assembly:** Building proposals across spreadsheets leads to duplicated services, inconsistent assumptions, and errors when headcount or duration changes.
- **Difficulty comparing options:** Evaluating trade-offs across candidate wellness packages is slow when service inclusions, coverage boundaries, and programme fit are not normalised side by side.
- **Budget alignment challenges:** Teams struggle to understand how headcount, participation assumptions, programme duration, and tiered allocations influence indicative programme cost before approaching vendors.

---

## Our Solution

Wellness Bazaar provides a guided, structured curation journey that connects every decision stage cleanly:

1. **Understand corporate context:** Start via an exploratory conversational interface (text-first with optional browser voice) and capture structured organisational parameters through a 7-step corporate assessment.
2. **Translate inputs into structured priorities:** Derive a deterministic, explainable 8-section Wellness Needs Profile and explore "what-if" scenarios before locking in programme choices.
3. **Explore curated building blocks:** Browse an illustrative catalogue of 22 corporate wellness services and 6 modular programme templates aligned to common organisational priorities.
4. **Compare and select with transparency:** Review weighted, explainable recommendations with clear rationale and trade-offs, then compare up to 3 candidate packages side by side.
5. **Customise, segment, and estimate cost:** Adjust optional services, duration, participation assumptions, and workforce tiers while enforcing template rules, 100% headcount reconciliation, zero service double counting, and explicit unpriced-service disclosures.
6. **Generate a shareable indicative quotation:** Convert either the Phase 10 corporate package or the Phase 11 segmented offering into a clean, print-ready 3-page A4 indicative proposal with session version history and upstream staleness detection.

---

## Key Features

| Feature                              | Description                                                                                                                                                                                                                            |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Conversational Curator**           | Exploratory text-first workspace with optional browser Web Speech API voice input and speech output, graceful browser fallback, and quick-start handoff into structured assessment.                                                    |
| **Corporate Assessment**             | 7-step guided wizard capturing organisation details, workforce profile, wellness objectives, existing programme context, duration, and indicative budget, with review and confirmation.                                                |
| **Needs Analysis**                   | Deterministic 8-section Wellness Needs Profile summarising priority themes, coverage gaps, operational constraints, and design factors derived from the confirmed assessment.                                                          |
| **Scenario Exploration**             | Four interactive planning scenarios (Budget-led, Existing Programme, OPD-led, Preventive Health) using synthetic worksheets or assessment-seeded inputs to test scoping trade-offs.                                                    |
| **Wellness Catalogue**               | Searchable, multi-filter reference catalogue of 22 illustrative services across 9 categories, 8 service types, 5 delivery modes, and family/location applicability with detail modals.                                                 |
| **Programme Templates**              | 6 structured starter templates (Preventive Health, Everyday Wellness, Mental Wellness, OPD Access, Fitness & Lifestyle, Chronic Care Support) linking directly to catalogue services.                                                  |
| **Recommendations**                  | Transparent weighted scoring engine ranking programme templates against the confirmed needs profile with fit scores, alignment rationale, coverage mapping, and trade-offs.                                                            |
| **Programme Comparison**             | Side-by-side comparison matrix for up to 3 programmes, differences-only toggle, 13+ service coverage matrix, nested service inspection, and preferred selection handoff to customisation.                                              |
| **Customisation and Pricing**        | Configure optional services, duration, eligible headcount, participation rates, and cadences while protecting mandatory core services and displaying transparent illustrative INR totals and unpriced disclosures.                     |
| **Workforce Segmentation and Tiers** | Split headcount across configurable employee segments, edit benefit tiers, assign corporate-wide/tier/segment services with zero double counting, enforce 100% headcount reconciliation, and keep the Phase 10 baseline isolated.      |
| **Indicative Quotation**             | Generates an immutable 3-page A4 print/PDF corporate quotation from Phase 10 or Phase 11 with presentation-only copy editing, session version history, non-destructive cross-phase source switching, and upstream staleness detection. |

---

## Application Workflow

The prototype guides a corporate buyer sequentially while preserving upstream state and reconciling downstream views whenever assessment or package assumptions change:

```mermaid
flowchart LR
  W["Welcome Screen"] --> CC["Corporate Context / Curator"]
  CC --> A["Corporate Assessment"]
  A --> NA["Needs Analysis"]
  NA --> SE["Scenario Exploration"]
  SE --> CT["Catalogue / Templates"]
  CT --> R["Recommendations"]
  R --> CMP["Package Comparison"]
  CMP --> CP["Customisation / Pricing"]
  CP --> WS["Workforce Segmentation"]
  WS --> IQ["Indicative Quotation"]
  CP -. "Direct Phase 10 quote" .-> IQ
```

1. **Welcome Experience:** Introduces Wellness Bazaar and enters the keyless workspace.
2. **Conversational Curator:** Captures exploratory goals via text or optional browser voice and transitions to the assessment.
3. **Corporate Assessment:** Collects structured organisational, workforce, objective, existing-programme, duration, and budget inputs and locks a confirmed baseline.
4. **Wellness Needs Analysis:** Generates and confirms an explainable 8-section needs profile.
5. **Scenario Exploration:** Lets buyers test parameter trade-offs across 4 planning scenarios without mutating their assessment.
6. **Catalogue & Programme Templates:** Enables inspection of individual services and modular multi-month templates.
7. **Explainable Recommendations:** Ranks templates transparently against the confirmed needs profile.
8. **Package Comparison:** Compares up to 3 shortlisted packages and selects a preferred starting point.
9. **Package Customisation & Illustrative Pricing:** Refines the selected package and models illustrative INR costs.
10. **Workforce Segmentation & Tiered Offerings:** Differentiates offerings across employee cohorts with consolidated non-double-counted costing.
11. **Indicative Quotation Generator:** Produces a print-ready 3-page indicative corporate quotation from either Phase 10 or Phase 11.

---

## Screenshots

No static screenshots are currently committed to the repository. To add real application captures from a local or Docker run (`http://localhost:8080`), place PNG files under `docs/screenshots/` and replace the placeholders below:

| Screen                                             | Suggested Path                                  | Status          |
| -------------------------------------------------- | ----------------------------------------------- | --------------- |
| Welcome Experience & Conversational Curator        | `docs/screenshots/01-welcome-curator.png`       | Pending capture |
| Corporate Assessment & Wellness Needs Analysis     | `docs/screenshots/02-assessment-analysis.png`   | Pending capture |
| Catalogue, Templates & Explainable Recommendations | `docs/screenshots/03-recommendations.png`       | Pending capture |
| Package Comparison & Customisation Pricing         | `docs/screenshots/04-customisation-pricing.png` | Pending capture |
| Workforce Segmentation & Benefit Tiers             | `docs/screenshots/05-segmentation-tiers.png`    | Pending capture |
| 3-Page Indicative Corporate Quotation              | `docs/screenshots/06-indicative-quotation.png`  | Pending capture |

```bash
# Recommended workflow for adding verified screenshots:
# 1. Start the container: docker compose up --build -d
# 2. Capture desktop (1280x800) views at http://localhost:8080 into docs/screenshots/
# 3. Replace the table above with standard Markdown image embeds: ![Caption](docs/screenshots/filename.png)
```

---

## Target Users

- **HR and People Leaders:** Define organisation-wide wellbeing priorities aligned to workforce demographics and retention goals.
- **Corporate Wellness Managers:** Design, iterate, and structure multi-pillar annual or quarterly wellness programmes.
- **Employee Benefits Managers:** Evaluate how new wellness modules complement existing medical insurance or OPD benefits.
- **Employee Experience Teams:** Tailor accessible digital, hybrid, and on-site offerings across diverse workforce cohorts.
- **Procurement and Finance Stakeholders:** Review transparent cost assumptions, per-employee estimates, tier breakdowns, and indicative quotations prior to formal vendor RFPs.
- **Potential Ecosystem Partners:** Explore how curated wellness service catalogues and structured corporate proposals can streamline enterprise discovery.

---

## Technology Stack

| Layer                 | Technology                                                          | Repository Implementation                                                                                                                                           |
| --------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **UI Framework**      | React 19 + TypeScript 5.8                                           | Strict TypeScript (`tsconfig.app.json`), modular pages, hooks, and accessible components (`src/pages/`, `src/components/`, `src/hooks/`)                            |
| **Build Tool**        | Vite 6                                                              | Fast dev server and chunked production bundle (`vendor`, `domain-data`, `domain-engine`, `index`) configured in [vite.config.ts](vite.config.ts)                    |
| **Styling**           | Tailwind CSS v4 (`@tailwindcss/vite`)                               | Responsive layout, focus-visible styling, reduced-motion support, and A4 `@media print` rules in [src/index.css](src/index.css)                                     |
| **Domain Logic**      | Pure TypeScript deterministic engines                               | UI-independent needs analysis, scenario processing, recommendation scoring, comparison, illustrative pricing, segmentation, and quotation builders in `src/domain/` |
| **Voice Support**     | Browser Web Speech API (optional)                                   | Client-side `SpeechRecognition` and `SpeechSynthesis` hooks with full keyboard/text fallback (`src/hooks/useVoiceInput.ts`, `src/hooks/useSpeechOutput.ts`)         |
| **Testing & Quality** | Vitest 5, Testing Library, jsdom, ESLint 9 (`jsx-a11y`), Prettier 3 | 30 automated test suites (102 tests), strict type-checking, accessibility linting, and formatting checks                                                            |
| **Container Runtime** | Docker + Docker Compose v2 + Nginx 1.27 Alpine                      | Multi-stage `node:22-alpine` build served by hardened Nginx ([Dockerfile](Dockerfile), [docker-compose.yml](docker-compose.yml), [nginx.conf](nginx.conf))          |

---

## Architecture

Wellness Bazaar uses a layered client-side architecture packaged into a static production container. All recommendation ranking, package composition, pricing calculations, workforce segmentation, and quotation generation are **100% deterministic TypeScript logic**—no live LLM or external backend service drives core decisions.

```mermaid
flowchart TB
  subgraph Browser["Client Browser (Session-Only In-Memory State)"]
    UI["Frontend UI Layer\nReact 19 + Tailwind CSS v4\nsrc/pages/ & src/components/"]
    Hooks["Session State & Orchestration\nsrc/App.tsx & src/hooks/"]
    Domain["Deterministic Application Logic\nsrc/domain/\nAnalysis · Scenarios · Scoring\nComparison · Pricing · Segmentation · Quotation"]
    Data["Illustrative Reference Data\nsrc/data/\n22 Services · 6 Templates · Pricing Rules"]

    UI <--> Hooks
    Hooks --> Domain
    Domain --> Data
  end

  subgraph Docker["Docker Production Runtime (docker-compose.yml)"]
    Nginx["Nginx 1.27 Alpine (:8080 -> :80)\nSPA Fallback · Gzip · Security Headers\nGET /health Endpoint"]
    Bundle["Compiled Static Assets\nBuilt via node:22-alpine (Vite 6)"]
    Nginx --> Bundle
  end

  Docker -- "Serves static HTML, JS, CSS" --> Browser
```

### Repository Layout

```text
Wellness_Bazaar/
├── docs/
│   └── ENGINEERING_HARNESS.md   # Engineering workflow, coding, security & accessibility standards
├── src/
│   ├── components/              # Reusable accessible UI primitives & phase-specific components
│   ├── config/                  # Safe runtime configuration with keyless defaults
│   ├── data/                    # Illustrative catalogue, templates, scenarios & pricing data
│   ├── domain/                  # Pure deterministic engines (analysis, scoring, pricing, segmentation, quotation)
│   ├── hooks/                   # Session-scoped React state hooks per workflow phase
│   ├── layouts/                 # Semantic AppLayout shell (header, desktop/mobile nav, main, footer)
│   ├── pages/                   # Workspace pages covering Phases 1–12
│   ├── tests/                   # 30 Vitest unit, domain, component & E2E release-readiness suites
│   ├── types/                   # Shared TypeScript interfaces
│   ├── utils/                   # Small pure helper utilities
│   ├── App.tsx                  # Root workspace routing and cross-phase state orchestration
│   ├── index.css                # Tailwind entrypoint, focus, motion & A4 print styles
│   └── main.tsx                 # DOM mount entrypoint
├── .dockerignore                # Excludes node_modules, dist, .git, local env & IDE files
├── .env.example                 # Optional non-secret client display overrides
├── Dockerfile                   # Multi-stage Node 22 build -> Nginx 1.27 Alpine static server
├── docker-compose.yml           # Production container (:8080) & optional dev profile (:5173)
├── nginx.conf                   # SPA routing, CSP/security headers, gzip & /health endpoint
├── vite.config.ts               # Chunk splitting, dev/preview headers & Vitest configuration
└── package.json
```

### Privacy & Security Posture

- **Session-only memory:** Zero use of `localStorage`, `sessionStorage`, or cookies; refreshing the browser resets all session data cleanly.
- **Zero external APIs or secrets:** Keyless startup with no third-party API calls, telemetry, or authentication dependencies.
- **Hardened static serving:** Nginx and Vite responses configure `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.

---

## Development Phases

| Phase        | Milestone                       | Scope Delivered                                                                                                                                        |
| ------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Phase 0**  | Foundation & Harness            | Modular React/TypeScript/Vite/Tailwind scaffold, linting, testing, Docker/Nginx setup, and [docs/ENGINEERING_HARNESS.md](docs/ENGINEERING_HARNESS.md). |
| **Phase 1**  | Welcome Experience              | Branded landing page, journey overview, accessible navigation shell, and mobile drawer.                                                                |
| **Phase 2**  | Conversational Curator          | Deterministic text-first curator workspace with optional browser speech recognition and speech synthesis.                                              |
| **Phase 3**  | Corporate Assessment            | 7-step corporate wellness intake wizard, validation rules, review screen, and confirmation lock.                                                       |
| **Phase 4**  | Wellness Needs Analysis         | Deterministic 8-section needs profiling engine with assessment-edit recalculation and confirmation gate.                                               |
| **Phase 5**  | Scenario Exploration            | 4 interactive corporate planning scenarios with synthetic datasets and parameter recalculation.                                                        |
| **Phase 6**  | Wellness Catalogue              | Searchable, multi-filter reference explorer of 22 illustrative services across 9 categories.                                                           |
| **Phase 7**  | Programme Templates             | 6 modular programme templates linking directly to catalogue service details.                                                                           |
| **Phase 8**  | Explainable Recommendations     | Transparent weighted ranking engine with fit scores, rationale, coverage mapping, and trade-offs.                                                      |
| **Phase 9**  | Package Comparison              | Side-by-side comparison of up to 3 recommendations, differences-only filter, and preferred selection handoff.                                          |
| **Phase 10** | Customisation & Pricing         | Service customisation within template rules, live illustrative INR cost engine, and unpriced disclosures.                                              |
| **Phase 11** | Workforce Segmentation          | Configurable employee segments, editable benefit tiers, zero double counting, and 100% headcount reconciliation.                                       |
| **Phase 12** | Indicative Quotation            | Concise 3-page A4 print/PDF quotation generator with presentation copy editing, versioning, and stale detection.                                       |
| **Phase 13** | Integration & Release Readiness | Cross-phase quotation source-switch handoff, `Card` ARIA landmark fix, Nginx header hardening, E2E integration suite, and Docker/browser verification. |

---

## Run Locally

### Prerequisites

- **Node.js** `>= 20.0.0` (verified on Node `22.x` in Docker and Node `24.x` locally)
- **npm** `>= 10`

### Install & Start

```bash
npm install
npm run dev
```

The application starts at `http://localhost:5173` with **no `.env` files, API keys, or external services required**.

### Verification & Build Scripts

| Command                | Description                                                               |
| ---------------------- | ------------------------------------------------------------------------- |
| `npm run dev`          | Start local Vite development server (`http://localhost:5173`)             |
| `npm run build`        | Run TypeScript build (`tsc -b`) and generate production bundle in `dist/` |
| `npm run preview`      | Preview the compiled production bundle locally                            |
| `npm run typecheck`    | Run strict TypeScript type-checking (`tsc -b --noEmit`)                   |
| `npm run lint`         | Run ESLint across the codebase (including `eslint-plugin-jsx-a11y`)       |
| `npm run format`       | Format files with Prettier                                                |
| `npm run format:check` | Verify Prettier formatting                                                |
| `npm run test`         | Run all 30 Vitest test suites (102 tests)                                 |
| `npm run check`        | Execute `typecheck`, `lint`, `format:check`, and `test` together          |

---

## Run with Docker

No `.env` files, secrets, API keys, or backend databases are required. All Docker configuration files ([Dockerfile](Dockerfile), [docker-compose.yml](docker-compose.yml), [.dockerignore](.dockerignore), and [nginx.conf](nginx.conf)) are tracked in the repository root.

### Prerequisites

- **Docker Engine** or **Docker Desktop** running locally (`docker --version`, `docker info`)
- **Docker Compose v2** (`docker compose version`)

### Build & Start Production Container

```bash
# Build the production image only
docker compose build

# Build and start the container in detached mode
docker compose up --build -d
```

- **Application URL:** `http://localhost:8080`
- **Health-check endpoint:** `GET http://localhost:8080/health` (returns `HTTP 200 OK` with body `ok`; inspect container health via `docker compose ps`)
- **Container logs:**

```bash
docker compose logs -f web
```

### Shut Down Containers

```bash
# Stop the running container cleanly (preserves built image)
docker compose stop

# Stop and remove the container and default Compose network
docker compose down
```

### Optional Development Container

```bash
docker compose --profile dev up --build web-dev
```

- Serves the hot-reload Vite dev server at `http://localhost:5173`.
- Shut down with `Ctrl+C` or `docker compose --profile dev down`.

---

## Prototype Limitations

Wellness Bazaar is an interactive product prototype designed for discovery, demonstration, and validation—not a production SaaS platform:

- **Illustrative catalogue and programme data:** All 22 services, 6 templates, and 4 planning scenarios are curated sample data and do not represent live provider availability or contracted networks.
- **Illustrative pricing only:** All INR figures in Phases 10–12 are non-binding planning estimates excluding GST, bespoke integrations, and vendor SLAs:
  > _"These are illustrative programme estimates based on assumptions and indicative rates. They are not vendor quotations or confirmed commercial pricing."_
- **Deterministic logic (no live LLM):** Needs analysis, recommendation scoring, package comparison, pricing, and conversational replies are powered by deterministic client-side TypeScript rules; live AI orchestration is future scope.
- **No persistence or multi-user backend:** State lives in browser session memory only (`0` database tables, `0` authentication, `0` saved URLs or server-side PDF rendering).
- **No live vendor fulfilment or enterprise integrations:** Does not connect to HRIS/payroll platforms, insurer APIs, procurement systems, or payment gateways.
- **No clinical or individual PII processing:** Operates strictly on aggregate corporate workforce parameters, not employee medical records or clinical risk scoring.

---

## Future Roadmap

The following capabilities are **not yet implemented** and represent potential next milestones beyond the prototype:

- **Corporate pilot validation:** Run structured discovery sessions with HR and Benefits teams to refine scoring weights, service definitions, and quotation structure.
- **Verified provider data:** Replace illustrative catalogue items and benchmark rates with vetted wellness partner offerings, coverage zones, and contract terms.
- **Conversational AI orchestration:** Layer grounded LLM-assisted intake and Q&A over the deterministic recommendation and pricing engines without sacrificing calculation auditability.
- **Persistence & workspace accounts:** Introduce a backend API, database storage, role-based access, and shareable versioned proposals across HR, Finance, and Procurement stakeholders.
- **Enterprise integrations:** Connect with HRIS directories for headcount syncing, existing benefit schedules, and procurement/RFP workflows.
- **Programme analytics:** Add post-launch utilisation tracking, engagement insights, and renewal optimisation for active corporate cohorts.
- **Production security & deployment:** Add SSO/authentication, audit logging, server-side PDF generation, CI/CD pipelines, and cloud infrastructure hardening.

---

## Project Status

- **Phases 0–13:** Completed and checkpointed on `main`.
- **Prototype Validation:** Verified across `typecheck`, `eslint` (`jsx-a11y`), `prettier`, 30 Vitest test suites (102 tests), chunked Vite production build, and `npm audit` (0 vulnerabilities).
- **Docker Runtime Verification:** Verified live via `docker compose up --build -d` (`nginx:1.27-alpine`, healthy container status, `200 OK` on `/`, `/health`, SPA fallback, and all JS/CSS bundles with hardened security headers).
- **Browser Smoke Testing:** Verified live against the Docker Nginx container (`http://localhost:8080`) with `0` console errors and `0` warnings.
- **Current Readiness:** Ready for hackathon judging, technical review, live demonstrations, and corporate pilot discovery.

See [docs/ENGINEERING_HARNESS.md](docs/ENGINEERING_HARNESS.md) for engineering standards, accessibility conventions, and refactoring guidelines.
