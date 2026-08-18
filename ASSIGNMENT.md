# The Assignment

Seven sections (Exercise 0 through Exercise 6), roughly 7h25m total. You are
handed a working, well-structured React dashboard — the previous cohort's
refactor, already merged — with **zero frontend validation tooling**. This
assignment is about adding that layer: spec-first process, Storybook,
accessibility (static + runtime), Playwright E2E, an ADR, and a react-doctor
pass.

**The iron rule:** every exercise starts in plan mode and ends with
`npm run validate`. The structural checks (`E0.1`, `E1.1`, …) below map 1:1
to the output of `npm run validate:structure` — you can self-audit at any
time.

---

## Exercise 0 — Orient (~20 min)

1. Run `npm run dev`. Click around. The app works.
2. Run `npm run validate`. Note what's already green — lint, typecheck,
   coverage, and dupcheck all pass on the seeded code. There's no
   accessibility or E2E gate yet. That's what you're building.
3. Extend `CLAUDE.md` with a new `## Testing & Accessibility Conventions`
   section: how you'll organize Storybook stories, Playwright specs, and
   axe scans; what belongs in `tests/e2e/` vs `.storybook/`; how you'll
   decide when a static jsx-a11y rule is enough versus when you need a
   runtime axe scan.

Checks:
- [ ] `E0.1` CLAUDE.md has a `## Testing & Accessibility Conventions`
  section with >= 15 non-empty lines

> Why: a clean `npm run validate` on the seeded repo is not evidence the app
> is accessible or well-tested — it's evidence nobody has checked yet. The
> rest of this assignment builds the checks that would catch that.

---

## Exercise 1 — Spec-first: Acknowledge Incident (~1.5 h)

**Before writing any code**, produce a Spec Kit-style feature spec in
`specs/002-acknowledge-incident/`:

- `spec.md` — the feature, in testable functional requirements. Feature:
  each **open** incident in the incident feed gets an Acknowledge control;
  acknowledging it visually distinguishes the row (e.g. a style change,
  not a removal — acknowledged incidents stay visible). Write requirements
  as `**FR-###**` lines (at least 3), each one a single testable statement.
- `plan.md` — how you'll implement it: which files change, in what order.
- `tasks.md` — the concrete task breakdown you'll work from.

Commit the three spec files **before** touching any component. Then
implement:

- `src/components/AcknowledgeButton.tsx` — the control itself, **props-only**
  (label/state in, callback out). It must not import `useApiResource` or
  fetch anything itself; acknowledgment state lives wherever `IncidentFeed`
  already keeps `showResolved`, not in a new data hook.
- A pure predicate in `src/domain/incidents.ts` (alongside `sortIncidents`,
  `rankSeverity`, `countIncidents`) that decides acknowledge-related
  behavior, with test coverage in `src/domain/incidents.test.ts`.
- Wire `AcknowledgeButton` into `src/components/IncidentFeed.tsx`.

Checks:
- [ ] `E1.1` `specs/002-acknowledge-incident/spec.md` exists with >= 3
  `**FR-###**` lines
- [ ] `E1.2` `specs/002-acknowledge-incident/plan.md` exists
- [ ] `E1.3` `specs/002-acknowledge-incident/tasks.md` exists
- [ ] `E1.4` the repo has full git history (not a shallow clone)
- [ ] `E1.5` your first commit touching
  `specs/002-acknowledge-incident/spec.md` precedes your first commit
  touching `src/components/IncidentFeed.tsx` — commit the spec files
  first, in their own commit, before you touch `IncidentFeed.tsx`
- [ ] `E1.6` `src/components/AcknowledgeButton.tsx` exists and does NOT
  import `useApiResource`
- [ ] `E1.7` an acknowledge-related pure function exists in
  `src/domain/incidents.ts` and is covered in
  `src/domain/incidents.test.ts`

> Why: spec-before-code is a discipline, not a formality. `E1.5` checks that
> you actually did it in that order, not just that the files exist.

---

## Exercise 2 — Storybook (~1.5 h)

Add Storybook (`@storybook/html-vite` or `@storybook/react-vite`, your
call — the repo is React 19) with `@storybook/addon-a11y` enabled. Write
stories for the **props-only** components — the ones that take data as
props and render, with no fetch of their own:

- `AlertBanner`
- `StationHeader`
- `SummaryTiles`
- `Panel`
- `AcknowledgeButton` (from Exercise 1)

Each gets its own `*.stories.tsx` with at least 2 exported stories covering
a default/populated state and a meaningful variant (e.g. `Panel` loading vs.
error vs. content; `AlertBanner` at different severities).

`tsconfig.strict.json` includes `src`, so your story files are typechecked
under full strict mode like any other source file — `args` must satisfy the
component's real prop types, not a partial or placeholder object, or
`npm run typecheck` fails. Write stories against the actual props (`Panel`
needs `title`, `loading`, `error`, `onRetry`, `children`; `AlertBanner`
needs `status`, `statusColor`, `top`) and type the meta with
`satisfies Meta<typeof Component>` so mistakes surface at the meta level,
not scattered across individual stories. Coverage and duplication won't
fight you here — story files have plenty of headroom under the coverage
thresholds and CSF3 boilerplate doesn't trip jscpd.

`CrewPanel`, `IncidentFeed`, `TelemetryChart`, `FuelPanel`, and `Dashboard`
are **excluded** from this exercise: all five call `useApiResource` on
mount and fetch real data, so storying them needs request mocking (MSW or
a Storybook-level fetch mock), which is out of scope here. That's the
bonus below.

Checks:
- [ ] `E2.1` `.storybook/main.ts` exists and references
  `@storybook/addon-a11y`
- [ ] `E2.2` each of `AlertBanner`, `StationHeader`, `SummaryTiles`,
  `Panel`, `AcknowledgeButton` has a sibling `*.stories.tsx`
- [ ] `E2.3` each of those story files has >= 2 `export const` stories
- [ ] `E2.4` `package.json` has a `build-storybook` script

**Bonus (not required):** mock `useApiResource` at the Storybook level and
story one of the excluded components (`CrewPanel` or `IncidentFeed` are the
smallest).

---

## Exercise 3 — Accessibility: static + runtime (~1.5 h)

Two layers. Neither one alone is enough — that's the point of this
exercise.

**Static.** Add `eslint-plugin-jsx-a11y` to `eslint.config.js` **without**
removing any existing rule. Set these to `'error'`: `alt-text`,
`label-has-associated-control`, `click-events-have-key-events`,
`no-static-element-interactions`.

Run `npm run lint`. It will pass — **zero jsx-a11y violations, as shipped.**
There's no `<img>`, no `<a>`, no `onClick` on a non-interactive element (the
one `onClick` in the app, `TelemetryChart.tsx:46`, is on a real `<button>`),
and the incident feed's checkbox is properly `<label>`-wrapped. A clean
static lint run is not evidence the app is accessible — it's evidence there
are no obvious static-analyzable violations. Runtime is different.

**Runtime.** Add `tests/e2e/a11y.spec.ts`, scanning the running app with
`@axe-core/playwright`'s `AxeBuilder`. There are **three real violations**
waiting, and only a real browser render catches any of them — none is
visible to static linting, and one isn't even visible to auditing the color
tokens by hand:

1. No `<main>` landmark exists anywhere in `src/` (`landmark-one-main`).
2. `src/components/Panel.tsx` renders `<section className="panel">` with no
   accessible name (`region`).
3. `.crew-role` and `.crew-vitals` text in the crew panel fails contrast
   (`color-contrast`, serious). The `--muted` token (`#8892a6`) passes AA on
   its own at 5.65:1 against the page background — but `src/styles.css`
   dims off-duty crew rows with `.crew-row { opacity: 0.65 }`. Composited at
   that opacity over the dark background, the rendered color is ~3.12:1,
   which fails AA (4.5:1). The token is fine; the row that wraps it isn't.

The first two are `landmark-one-main` / `region`, both tagged
`best-practice`, so they only show up under axe's **default** ruleset.
`color-contrast` is `wcag2aa`-tagged, so it behaves differently — see the
trap below.

**The trap:** `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa'])`
silently drops `landmark-one-main` and `region` — lint stays green, and this
narrower scan still reports one violation (`color-contrast` survives it),
which makes it easy to conclude the gate is working while two violations
disappeared silently. Seeing one hit is not the same as seeing all of them.
Don't scope your tags that narrowly in `a11y.spec.ts`.

Fix all three violations — this is the one place in the assignment where
editing `src/` is expected. Everywhere else, you're adding a validation
layer around working code, not re-refactoring it:
- Add a `<main>` element to `src/components/Dashboard.tsx`.
- Give `src/components/Panel.tsx` an accessible name (`aria-label` or
  `aria-labelledby`), keeping it a shared shell for every panel.
- Fix the crew-row contrast without losing the design intent (dimming
  off-duty crew rows is deliberate; `opacity: 0.65` is the wrong mechanism
  for it because it dims text along with everything else). Convey off-duty
  state some other way — a solid, AA-passing muted color, a badge, a border
  treatment — rather than lowering opacity below the point where the text
  underneath still passes contrast.

Then add a **separate** `tests/e2e/storybook-a11y.spec.ts` that scans your
Exercise 2 stories in isolation. There, scoping out `landmark-one-main` and
`region` is legitimate — a single story renders one component, not a full
page, so it has no `<main>` and no obligation to be a labeled region. Keep
that exclusion in the Storybook-scoped file only; it does not belong in
`a11y.spec.ts`.

Checks:
- [ ] `E3.1` `eslint.config.js` imports jsx-a11y AND still has all four
  baseline rule keys (`complexity`, `max-lines`,
  `@typescript-eslint/no-explicit-any`, `react-hooks`)
- [ ] `E3.2` `alt-text`, `label-has-associated-control`,
  `click-events-have-key-events`, `no-static-element-interactions` are set
  to `'error'`
- [ ] `E3.3` `tests/e2e/a11y.spec.ts` exists and imports `AxeBuilder`
- [ ] `E3.4` every `.withTags([...])` call in that file includes
  `'best-practice'`
- [ ] `E3.5` that file does not `disableRules([...])` with
  `landmark-one-main` or `region`
- [ ] `E3.6` no `eslint-disable` ... `jsx-a11y` comment anywhere in `src/`
- [ ] `E3.7` `<main` appears in `src/components/Dashboard.tsx`
- [ ] `E3.8` `aria-label` or `aria-labelledby` appears in
  `src/components/Panel.tsx`
- [ ] `E3.9` `.crew-row` in `src/styles.css` no longer sets opacity below
  ~0.9

---

## Exercise 4 — Playwright E2E (~1.5 h)

Add `playwright.config.ts` and at least 4 spec files under `tests/e2e/`
beyond the two accessibility specs from Exercise 3. Mock all data with
`page.route` — never hit the live dev server's real fetch/poll cycle
against unmocked fixtures, and never make a live network call.

At least one spec should exercise the Acknowledge feature from Exercise 1
and carry a `// FR-###` comment matching a real FR ID from
`specs/002-acknowledge-incident/spec.md` — that's your traceability from
requirement to test.

**Heads-up on timing:** the dashboard polls on an interval
(`POLL_INTERVAL_MS` in `src/config.ts`, currently 5000ms). Assertions that
race a real timer are flaky. Mock the poll response deterministically with
`page.route` rather than waiting on wall-clock time, and avoid asserting on
"the Nth fetch" without controlling when that fetch fires.

Checks:
- [ ] `E4.1` `playwright.config.ts` exists
- [ ] `E4.2` >= 4 spec files under `tests/e2e/`, excluding
  `a11y.spec.ts` and `storybook-a11y.spec.ts`
- [ ] `E4.3` >= 1 `FR-\d+` tag in the acknowledge spec matches an FR ID
  present in `spec.md`

---

## Exercise 5 — ADR (~45 min)

Write `docs/adr/0001-<slug>.md` in MADR style, deciding **where a11y rules
live**: page-scope (`a11y.spec.ts`, full ruleset, no landmark/region
exclusions) versus component-scope (`storybook-a11y.spec.ts`, scoped
exclusions legitimate). Document the reasoning from Exercise 3 as a real
decision, not a summary — what you considered, what you chose, what it
costs.

Checks:
- [ ] `E5.1` exists, >= 20 lines, has a `## Decision` section and a
  `## Consequences` section

---

## Exercise 6 — react-doctor (~20 min)

Run react-doctor (`/doctor` in Claude Code, or the equivalent scan for your
tool) against this repo and commit its findings to
`docs/react-doctor-report.md`.

Checks:
- [ ] `E6.1` exists, >= 20 lines

---

## Submitting

1. Push your `work` branch and open a PR to `main` in your own repo.
2. All CI checks green: Smoke, Validate, and — if you configured the API
   key — a `pass` from Claude Grade.
3. The Claude review comment on your PR is your feedback. Iterate if it
   says `needs-work`.

Scoring: see [RUBRIC.md](RUBRIC.md). Pass >= 80/100.
