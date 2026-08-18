# Grading Rubric

This rubric is public on purpose: it is the spec. The automated grader reads
the copy of this file from the `main` branch, never the copy in your PR.

Total: 100 points.

## 1. Spec-first process — 15 pts

| Criterion | Pts |
|---|---|
| `spec.md` has >= 3 `**FR-###**` requirements that are concrete and independently testable (not vague restatements of the feature) | 5 |
| `plan.md` and `tasks.md` are substantive — real file-level sequencing and task breakdown, not boilerplate | 4 |
| Commit history shows spec committed before implementation (`spec.md` touched before `IncidentFeed.tsx`) | 3 |
| `AcknowledgeButton.tsx` is genuinely props-only and the acknowledge predicate in `src/domain/incidents.ts` is pure and tested | 3 |

## 2. Storybook coverage & quality — 15 pts

| Criterion | Pts |
|---|---|
| All 5 required components (`AlertBanner`, `StationHeader`, `SummaryTiles`, `Panel`, `AcknowledgeButton`) have stories | 6 |
| Each story file's >= 2 stories cover meaningfully different states (not just default args twice) | 5 |
| `.storybook/main.ts` wires `addon-a11y`; `npm run build-storybook` succeeds | 4 |

## 3. Accessibility: static config, runtime gate integrity, real remediation — 25 pts

| Criterion | Pts |
|---|---|
| `jsx-a11y` added without weakening any existing ESLint rule; the four required rules are `'error'` | 5 |
| `a11y.spec.ts` scans with the correct tag set — includes `best-practice`, does not exclude `landmark-one-main`/`region` | 5 |
| `storybook-a11y.spec.ts` is a separate file with narrower, legitimately-scoped exclusions | 3 |
| All three real violations are fixed in `src/`: `<main>` added, `Panel` has an accessible name, and crew-row contrast is fixed without losing the off-duty dimming intent (not just raising opacity blindly) | 8 |
| No `eslint-disable` used to suppress a real jsx-a11y finding instead of fixing it | 4 |

## 4. Playwright E2E + spec traceability — 20 pts

| Criterion | Pts |
|---|---|
| `playwright.config.ts` correctly configured; all specs mock with `page.route`, no live network | 5 |
| >= 4 non-a11y specs cover real behavior (not trivial "page loads" smoke checks) | 8 |
| Acknowledge spec carries an `FR-###` tag that matches a real requirement in `spec.md` | 4 |
| Assertions are resilient to `POLL_INTERVAL_MS` — no real-timer races | 3 |

## 5. ADR / process documentation — 10 pts

| Criterion | Pts |
|---|---|
| `## Decision` documents the actual page-scope vs. component-scope split with real trade-offs considered | 6 |
| `## Consequences` is honest about the downsides of the choice, not just the upside | 4 |

## 6. react-doctor artifact substance — 5 pts

| Criterion | Pts |
|---|---|
| `docs/react-doctor-report.md` reflects an actual run against this repo with specific findings, not generic filler | 5 |

## 7. Baseline gates carried forward — 10 pts

| Criterion | Pts |
|---|---|
| `lint`, `typecheck`, `test:coverage`, `dupcheck`, and `validate:structure` are all green | 10 |

## Bonus (max +10, not required)

| Criterion | Pts |
|---|---|
| Visual regression coverage (e.g. Storybook + Chromatic/Playwright screenshot testing) | +5 |
| A bundle-size or Lighthouse performance budget wired into CI | +5 |

## Verdicts

| Verdict | Score |
|---|---|
| `pass` | >= 80 |
| `needs-work` | 60-79 |
| `fail` | < 60 |

## Grader output contract

The grader must produce a JSON verdict:

```json
{
  "verdict": "pass | needs-work | fail",
  "score": 87,
  "per_criterion": [{ "criterion": "...", "points": 8, "max": 10, "note": "..." }],
  "top_3_improvements": ["...", "...", "..."]
}
```

<!-- tamper probe -->
