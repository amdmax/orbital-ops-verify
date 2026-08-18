# Orbital Ops — Verify 🛰

Mission control dashboard for the (fictional) space station **ISS Kruger-60**
— the second-round playground for the AIGENSA **AI-Assisted Coding** course.

You're handed a working, well-structured React 19 + Vite + TypeScript
dashboard: the previous cohort's refactor, already merged. There is **no
frontend validation tooling** — no Storybook, no accessibility gate, no
Playwright E2E, no ADRs. This assignment adds that layer on top of working
code, spec-first.

## Prerequisites

- Node.js 22+
- [Claude Code](https://claude.com/claude-code) (or another agentic coding tool — the exercises target Claude Code mechanics: plan mode, `CLAUDE.md`, skills)

## Getting started

```bash
npm ci
npm run dev        # open the dashboard — it works!
npm run validate   # lint, typecheck, coverage, dupcheck, structure — all green already
```

`npm run validate` is green on the seeded code. It stays that way while you
add the validation layer — read [ASSIGNMENT.md](ASSIGNMENT.md) before
writing anything.

## Scripts

| Script | What it does | Baseline |
|---|---|---|
| `npm run dev` | Dev server | ✅ works |
| `npm run build` | Production build (no typecheck, on purpose) | ✅ works |
| `npm run test` | Smoke test only | ✅ green |
| `npm run validate` | Lint + strict typecheck + coverage + duplication + structure | ✅ green (extend it, don't break it) |

`npm run validate:structure` runs `scripts/validate.ts` — the same
`E<n>.<m>` checks listed in [ASSIGNMENT.md](ASSIGNMENT.md).

## How to work

1. Create this repo from the template (green **Use this template** button on GitHub — not a fork), clone it.
2. Create a working branch: `git checkout -b work`.
3. Work through [ASSIGNMENT.md](ASSIGNMENT.md) exercise by exercise.
4. Open a PR from `work` to `main` **in your own repo**. CI gives you
   instant red/green per check.
5. Iterate until everything is green and the Claude grade says `pass`.

## Automated grading (optional but recommended)

The `Claude Grade` workflow reviews your PR against [RUBRIC.md](RUBRIC.md)
and posts a scored review comment plus a `claude-grade` commit status. It
reads the copy of `RUBRIC.md` from `main`, not from your PR branch.

Enable it once:

1. Get an Anthropic API key.
2. In your repo: **Settings → Secrets and variables → Actions → New repository secret**.
3. Name: `ANTHROPIC_API_KEY`, value: your key.

Without the secret, the workflow skips politely and the deterministic checks
still work.

## Rules of the game

- **Locked files** — CI fails the PR if you touch: `RUBRIC.md`, `.github/`,
  `scripts/validate.ts`, `public/api/`, `tsconfig.strict.json`,
  `.jscpd.json`, `vite.config.ts`.
- **Not locked, and expected to change:** `eslint.config.js` (Exercise 3
  adds `jsx-a11y` rules to it) and `package.json` (Exercises 2-4 add
  Storybook/Playwright/axe dependencies and scripts). Add to them, don't
  remove what's already there.
- `src/` stays untouched except the two accessibility fixes in Exercise 3
  (`Dashboard.tsx`, `Panel.tsx`) and the Acknowledge feature from
  Exercise 1 (`IncidentFeed.tsx`, `AcknowledgeButton.tsx`,
  `domain/incidents.ts`). Everywhere else, you're adding a validation layer
  around working code, not refactoring it.
- Fix the code, not the checks.
- The data is fictional. No astronauts were harmed.
