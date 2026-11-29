# Wellness Bazaar

> **Curate a healthier workforce. Build a wellness programme that fits.**

Wellness Bazaar is a voice-first corporate wellness programme curator designed to help HR teams assess workforce needs, review existing benefits, explore wellness services, curate and compare offerings, customise programmes, and generate indicative quotations.

---

## Phase 0 Scope

This repository currently contains **Phase 0: Foundation, Architecture & Engineering Harness**.

Included in Phase 0:

- Modular React + TypeScript + Vite + Tailwind CSS application structure.
- Strict TypeScript, ESLint (with `jsx-a11y`), and Prettier configuration.
- Foundational security conventions (keyless startup, `.env.example`, input sanitization, safe navigation checks, and reusable file-upload validation rules).
- Accessible minimal UI shell with Wellness Bazaar branding and tagline.
- Vitest + Testing Library test suite for app rendering, keyboard navigation, config parsing, and domain validation.
- Multi-stage Dockerfile and Docker Compose configuration.
- Persistent engineering harness documentation ([docs/ENGINEERING_HARNESS.md](docs/ENGINEERING_HARNESS.md)).

Explicitly **out of scope** for Phase 0 (reserved for later phases):

- AI chatbot, voice recognition, and speech synthesis.
- Workforce assessment workflow and Excel upload/analysis.
- Wellness catalogue, recommendation engine, pricing engine, package builder, and wallet simulation.
- Authentication, healthcare integrations, and production databases.

---

## Architecture & Technology Stack

| Layer                | Choice                                                                   | Rationale                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI Framework         | **React 19 + TypeScript**                                                | Strong component composability, ecosystem maturity, and compile-time safety under strict TypeScript rules.                                                                                                       |
| Build Tool           | **Vite 6**                                                               | Fast local dev server, clean ESM bundling, and unified Vitest integration.                                                                                                                                       |
| Styling              | **Tailwind CSS v4** (`@tailwindcss/vite`)                                | Lightweight utility-first styling with zero PostCSS config overhead and tiny production CSS output.                                                                                                              |
| Testing              | **Vitest + Testing Library + jsdom**                                     | Fast, native Vite test runner supporting accessible DOM queries and user interaction testing.                                                                                                                    |
| Linting & Formatting | **ESLint 9 + `typescript-eslint` + `eslint-plugin-jsx-a11y` + Prettier** | Enforces strict type safety, accessibility hygiene, and consistent formatting.                                                                                                                                   |
| Containerisation     | **Docker (multi-stage Node + Nginx) & Docker Compose**                   | Reproducible keyless startup suitable for both local development and static production serving.                                                                                                                  |
| Backend              | **None in Phase 0**                                                      | No backend is introduced yet because Phase 0 has no server-side business logic, persistence, or external integrations. Python FastAPI will only be added in a future phase if a clear architectural need arises. |

---

## Project Structure

```text
Wellness_Bazaar/
├── docs/
│   └── ENGINEERING_HARNESS.md   # Phase workflow, coding, security & accessibility standards
├── src/
│   ├── components/              # Reusable accessible UI primitives & ErrorBoundary
│   ├── config/                  # Safe runtime configuration with keyless defaults
│   ├── data/                    # Local mock & reference data
│   ├── domain/                  # Pure, UI-independent validation & domain rules
│   ├── layouts/                 # Semantic page layout (header, nav, main, footer)
│   ├── pages/                   # Top-level views
│   ├── tests/                   # Vitest test setup and test suites
│   ├── types/                   # Shared TypeScript interfaces and result types
│   ├── utils/                   # Small pure helper functions
│   ├── App.tsx                  # Root application component
│   ├── index.css                # Tailwind entrypoint, focus & motion rules
│   └── main.tsx                 # DOM mount entrypoint
├── .dockerignore
├── .env.example                 # Optional non-secret client overrides
├── .gitignore
├── .prettierignore
├── .prettierrc
├── Dockerfile
├── docker-compose.yml
├── eslint.config.js
├── index.html
├── nginx.conf                   # Static serving, SPA routing, security headers & /health
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## Local Setup

### Prerequisites

- Node.js `>= 20.0.0` (tested on Node `24.x`)
- npm `>= 10`

### Install & Run (No API Keys Required)

```bash
npm install
npm run dev
```

The application starts locally with zero `.env` files or API keys at `http://localhost:5173`.

### Useful Scripts

| Command                | Description                                             |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Start local Vite development server                     |
| `npm run build`        | Run TypeScript project build and Vite production bundle |
| `npm run preview`      | Preview the production build locally                    |
| `npm run typecheck`    | Run strict TypeScript type-checking (`tsc -b --noEmit`) |
| `npm run lint`         | Run ESLint across the codebase (including `jsx-a11y`)   |
| `npm run format:check` | Verify Prettier formatting                              |
| `npm run test`         | Execute Vitest test suite once                          |
| `npm run check`        | Run typecheck, lint, format check, and tests together   |

---

## Docker Compose

No API keys, `.env` files, or external services are required.

### Production-like Container (Default)

```bash
docker compose up --build
```

- Serves the compiled static application via Nginx at `http://localhost:8080`.
- Exposes a health check at `http://localhost:8080/health`.

### Hot-Reload Development Container

```bash
docker compose --profile dev up --build web-dev
```

- Serves the Vite dev server at `http://localhost:5173`.

---

## Configuration

All configuration is optional. See [.env.example](.env.example) for supported non-secret client overrides (`VITE_APP_ENV`, `VITE_APP_NAME`, `VITE_LOG_LEVEL`).

- Startup **never** depends on environment variables.
- Invalid or missing values fall back to safe defaults (`src/config/env.ts`).
- `.env` and `.env*.local` are ignored by Git.

---

## Security Practices

- **No hardcoded secrets**: Never commit API keys, tokens, or credentials.
- **Public client-var discipline**: Never place secrets in `VITE_*` variables.
- **Safe input conventions**: `src/domain/inputValidation.ts` strips control characters, normalizes whitespace, validates bounds, and restricts navigation links to safe schemes (`#`, `/`, `https://`).
- **Safe upload conventions**: `src/domain/fileUpload.ts` defines size limits, extension/MIME allowlists, and filename sanitization ahead of future benefits-workbook upload phases.
- **Security headers**: Configured in both Vite dev/preview (`vite.config.ts`) and Nginx (`nginx.conf`, including CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`).
- **Privacy by design**: No personal, medical, or health-integration data is collected in Phase 0.

---

## Development & Accessibility Conventions

See [docs/ENGINEERING_HARNESS.md](docs/ENGINEERING_HARNESS.md) for the complete engineering workflow, refactoring gate, coding conventions, and accessibility standards (including the principle that future voice capabilities must never be the sole interaction mechanism).
