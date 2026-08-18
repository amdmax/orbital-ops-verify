# Orbital Ops

React + TypeScript dashboard for the ISS Kruger-60 mission control.
The app works; the assignment is to make the code match the quality of the UI.

## Commands

- `npm run dev` — Vite dev server on http://localhost:5173
- `npm run build` — production build (no typecheck by design)
- `npm run test` — smoke test only (`tests/`)
- `npm run test:coverage` — full suite incl. `src/**/*.test.tsx` with coverage gates
- `npm run typecheck` — strict `tsc` against `tsconfig.strict.json`
- `npm run lint` — ESLint, zero warnings tolerated
- `npm run dupcheck` — jscpd copy-paste detector (fails above 3%)
- `npm run validate` — the full gauntlet CI runs; must be green before a PR

## Architecture

Data flows in one direction: JSON fixtures under `public/api/` are fetched by a
single generic client, exposed to components through one shared hook, reshaped
by pure domain functions, and rendered by thin presentational components.

- `src/api/` — transport only. `types.ts` holds the wire models; `client.ts`
  exposes `getData<T>(path)`, a generic typed fetch. No React, no business rules.
- `src/hooks/useApiResource.ts` — the ONE fetch abstraction. Owns loading,
  error, retry, cancellation and optional polling. Every panel uses it; no
  component calls `getData` or `fetch` directly.
- `src/domain/` — pure, framework-free functions (station status, telemetry
  math, incident ranking, fuel math). Everything with a branch or a calculation
  lives here and is unit-tested next to it (`*.test.ts`).
- `src/format/` — pure presentation helpers (timestamps, severity colors).
- `src/config.ts` — every magic number and color: thresholds, poll interval,
  severity palette, API base. Nothing hardcoded in components.
- `src/components/` — thin JSX. `Dashboard` composes `StationHeader`,
  `AlertBanner` and `SummaryTiles`; each panel wraps `Panel` for its
  loading/error/retry shell so that boilerplate exists exactly once.

## Conventions

- Naming: components `PascalCase.tsx`, hooks `useXxx.ts`, domain/format modules
  `lowerCamel.ts`, tests `*.test.ts(x)` colocated with their subject.
- Type-only imports use `import type` (`verbatimModuleSyntax` is on).
- No `any`, anywhere. Narrow `catch` errors from `unknown`.
- Domain functions take plain data and return plain data — never touch the DOM,
  React state, or the network. If it has a branch, it belongs in `src/domain/`
  with a test, not inline in a component.
- Components stay under 80 lines per function and complexity 10; push logic down
  rather than growing a component.
- One source of truth for constants: import from `src/config.ts`.

## Deletion policy

The agent may delete, without asking:
- `src/components/OldDashboard.tsx` and anything only it imports.
- Dead exports in `src/utils.ts` (`legacyStatusLabel`, `OLD_SEVERITY_MAP`,
  `flashAlert`) and `getDataOrNull` — once no live code references them.
- Commented-out code blocks and "kept for reference" migration leftovers.
Anything under `public/api/`, the locked config files, or `RUBRIC.md` is off
limits (adding `public/api/fuel.json` for Exercise 4 is the only exception).
