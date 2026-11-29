# Wellness Bazaar — Engineering Harness & Coding Standards

This document defines the mandatory engineering workflow, coding standards, security rules, and accessibility baseline applied across every phase of Wellness Bazaar.

## 1. Phase Workflow (Agent Engineering Harness)

### Before Implementation

1. Inspect all relevant existing files, dependencies, and configuration.
2. Confirm the exact phase scope and explicit exclusions.
3. Identify potential regressions, security boundaries, and accessibility constraints.
4. Plan focused, minimal changes without speculative abstractions.

### During Implementation

1. Make strictly scoped changes aligned to the active phase.
2. Preserve verified functionality and avoid unnecessary rewrites.
3. Keep business rules and validation in `src/domain/` separate from React UI components.
4. Add dependencies only when they provide clear, durable value.

### After Implementation

1. Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`, and `npm run build`.
2. Verify runtime startup (keyless local startup and Docker Compose where available).
3. Review for readability, duplication, unnecessary complexity, security posture, and accessibility compliance.

### Mandatory Refinement & Refactoring Pass

Before reporting a phase complete:

- Consolidate duplicated logic and simplify overly complex functions.
- Improve naming, separation of concerns, error handling, and testability.
- Remove dead code or redundant abstractions.
- Avoid cosmetic-only churn that adds risk without maintainability gain.
- Re-run all checks (`npm run check` and `npm run build`) after refactoring.

### Completion Gate

A phase is complete only with verified evidence of:

- Tests executed and pass/fail counts.
- TypeScript type-check, ESLint, and Prettier results.
- Production build output.
- Runtime and Docker verification results.
- Refactoring performed (or explicit justification if minimal).
- Known issues and limitations.

## 2. Coding Standards

- **TypeScript**: Strict mode enabled (`strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`). Use `import type` for type-only imports.
- **Naming**:
  - React components & pages: `PascalCase.tsx` (named exports preferred).
  - Utilities, domain modules, config, data: `camelCase.ts`.
  - Constants & static config tables: `UPPER_SNAKE_CASE`.
- **Domain Separation**: Pure validation, calculation, and transformation logic lives in `src/domain/` and returns typed `ValidationResult<T>` values rather than throwing for expected user input errors.
- **Error Handling**: Catch unexpected render failures with `ErrorBoundary`; normalize unknown errors via `getErrorMessage`.
- **Testing**: Focus on meaningful behaviour (rendering, accessibility landmarks, keyboard interaction, domain rules, and configuration fallbacks). Avoid trivial or brittle snapshot tests.

## 3. Security Conventions

- Never hardcode API keys, tokens, or credentials anywhere in source or config.
- Keep `.env`, `.env.local`, and certificate/key files git-ignored.
- Startup must remain keyless and work with zero environment variables.
- Treat `VITE_*` variables as public client-bundle values—never store secrets in them.
- Sanitize and validate all user text, numeric inputs, navigation URLs (`src/domain/inputValidation.ts`), and future file uploads (`src/domain/fileUpload.ts`).
- Do not collect personal or medical data unless explicitly required and approved in a dedicated phase with appropriate governance.

## 4. Accessibility Baseline

- Use semantic HTML landmarks (`header`, `nav`, `main`, `footer`, ordered headings `h1` → `h2` → `h3`).
- Provide a keyboard-accessible skip link to `#main-content`.
- Maintain visible `:focus-visible` outlines and WCAG AA contrast ratios.
- Support `prefers-reduced-motion`.
- **Voice-ready rule**: Voice interaction in future phases is an optional accelerator and must never be the sole interaction mechanism. Every action must remain fully operable via keyboard, mouse, and touch.
