// Structural validation for the Orbital Ops assignment.
// Locked file: the grading contract. Fix the repo, not this script.
//
// Run with: npm run validate:structure
// Each check maps 1:1 to a checkbox in ASSIGNMENT.md.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
let failures = 0;
let passes = 0;

function check(id: string, ok: boolean, message: string, hint: string) {
  if (ok) {
    passes++;
    console.log(`  ✅ ${id}: ${message}`);
  } else {
    failures++;
    console.log(`  ❌ ${id}: ${message}`);
    console.log(`     ↳ ${hint}`);
  }
}

function read(path: string): string {
  try {
    return readFileSync(join(root, path), 'utf8');
  } catch {
    return '';
  }
}

function lineCount(content: string): number {
  return content.split('\n').filter((l) => l.trim().length > 0).length;
}

function git(args: string): string | null {
  try {
    return execSync(`git ${args}`, { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

console.log('\nOrbital Ops — structural validation\n');

// ---------------------------------------------------------------------------
console.log('Exercise 0 — Orient & Instruct');
const claudeMd = read('CLAUDE.md');
check(
  'E0.1',
  claudeMd.includes('## Testing & Accessibility Conventions') && lineCount(claudeMd) >= 45,
  'CLAUDE.md has a "## Testing & Accessibility Conventions" section and >= 45 non-empty lines',
  'Add a "## Testing & Accessibility Conventions" section documenting how this project tests and how it handles a11y (see ASSIGNMENT.md, Exercise 0).'
);

// ---------------------------------------------------------------------------
console.log('\nExercise 1 — Spec-Driven Feature: Acknowledge Incident');
const specDir = 'specs/002-acknowledge-incident';
const spec = read(`${specDir}/spec.md`);
const frCount = (spec.match(/^\*\*FR-\d+\*\*/gm) ?? []).length;
check(
  'E1.1',
  existsSync(join(root, `${specDir}/spec.md`)) && frCount >= 3,
  `${specDir}/spec.md exists with >= 3 functional requirements (found ${frCount})`,
  'Run /specify to generate spec.md with at least 3 **FR-N** requirements (see ASSIGNMENT.md, Exercise 1).'
);
check(
  'E1.2',
  existsSync(join(root, `${specDir}/plan.md`)) && lineCount(read(`${specDir}/plan.md`)) >= 10,
  `${specDir}/plan.md exists with a substantive plan (>= 10 lines)`,
  'Run /plan to generate plan.md (see ASSIGNMENT.md, Exercise 1).'
);
check(
  'E1.3',
  existsSync(join(root, `${specDir}/tasks.md`)) && lineCount(read(`${specDir}/tasks.md`)) >= 10,
  `${specDir}/tasks.md exists with a substantive task breakdown (>= 10 lines)`,
  'Run /tasks to generate tasks.md (see ASSIGNMENT.md, Exercise 1).'
);

const isShallow = git('rev-parse --is-shallow-repository');
const shallow = isShallow !== 'false';
check(
  'E1.4',
  isShallow !== null && !shallow,
  'repository has full git history (not a shallow clone)',
  'CI checkout needs `fetch-depth: 0` (or run this locally on a full clone) — a shallow checkout cannot verify commit order for Exercise 1.'
);

if (shallow) {
  console.log('  ⏭️  E1.5: skipped (shallow repository, see E1.4)');
} else {
  // Only the student's own commits count. The template baseline already
  // contains IncidentFeed.tsx, so comparing against full history would make
  // this check unpassable. Prefer the branch range (work vs main, which is how
  // the assignment is submitted); fall back to dropping the root commit.
  const baseRef = ['origin/main', 'main'].find((r) => git(`rev-parse --verify --quiet ${r}`));
  const ranged = baseRef ? git(`rev-list --reverse ${baseRef}..HEAD`) : null;
  let commits = ranged ? ranged.split('\n').filter(Boolean) : [];
  if (commits.length === 0) {
    const all = git('rev-list --reverse HEAD');
    const rootOut = git('rev-list --max-parents=0 HEAD');
    const roots = rootOut ? rootOut.split('\n').filter(Boolean) : [];
    commits = (all ? all.split('\n').filter(Boolean) : []).filter((c) => !roots.includes(c));
  }
  const indexOfFirstTouching = (path: string): number => {
    for (let i = 0; i < commits.length; i++) {
      const files = git(`show --name-only --format= ${commits[i]}`);
      if (files && files.split('\n').includes(path)) return i;
    }
    return -1;
  };
  const specIdx = indexOfFirstTouching(`${specDir}/spec.md`);
  const featureIdx = indexOfFirstTouching('src/components/IncidentFeed.tsx');
  check(
    'E1.5',
    specIdx !== -1 && (featureIdx === -1 || specIdx < featureIdx),
    'the spec was committed before the feature code (spec-first workflow)',
    `Commit ${specDir}/spec.md in its own commit before you touch src/components/IncidentFeed.tsx — spec-driven development means the spec lands first. Only commits on your working branch count, not the template baseline.`
  );
}

const ackButton = read('src/components/AcknowledgeButton.tsx');
check(
  'E1.6',
  ackButton.length > 0 && !/useApiResource/.test(ackButton),
  'src/components/AcknowledgeButton.tsx exists and does not call useApiResource directly',
  'Build AcknowledgeButton.tsx as a presentational component; keep data fetching out of it (see ASSIGNMENT.md, Exercise 1).'
);
const incidentsDomain = read('src/domain/incidents.ts');
const incidentsDomainTest = read('src/domain/incidents.test.ts');
check(
  'E1.7',
  /acknowledg/i.test(incidentsDomain) && /acknowledg/i.test(incidentsDomainTest),
  'src/domain/incidents.ts and its test cover the acknowledge behavior',
  'Add an acknowledge function to src/domain/incidents.ts with a matching test in incidents.test.ts.'
);

// ---------------------------------------------------------------------------
console.log('\nExercise 2 — Storybook');
const storybookMain = read('.storybook/main.ts');
check(
  'E2.1',
  existsSync(join(root, '.storybook/main.ts')) && storybookMain.includes('@storybook/addon-a11y'),
  '.storybook/main.ts exists and registers @storybook/addon-a11y',
  'Run `npx storybook init` (or hand-write .storybook/main.ts) and add @storybook/addon-a11y to addons (see ASSIGNMENT.md, Exercise 2).'
);
const storyComponents = ['AlertBanner', 'StationHeader', 'SummaryTiles', 'Panel', 'AcknowledgeButton'];
for (const name of storyComponents) {
  const storyPath = `src/components/${name}.stories.tsx`;
  const story = read(storyPath);
  check(
    'E2.2',
    existsSync(join(root, storyPath)),
    `${storyPath} exists`,
    `Add a Storybook story for ${name} (see ASSIGNMENT.md, Exercise 2).`
  );
  const exportCount = (story.match(/^export const \w+/gm) ?? []).length;
  check(
    'E2.3',
    exportCount >= 2,
    `${storyPath} exports >= 2 stories (found ${exportCount})`,
    `Add at least two named story exports to ${storyPath} (e.g. Default and an edge case).`
  );
}
const pkgForBuildStorybook = read('package.json');
let hasBuildStorybookScript = false;
try {
  const pkgJson = JSON.parse(pkgForBuildStorybook);
  hasBuildStorybookScript = typeof pkgJson.scripts?.['build-storybook'] === 'string';
} catch {
  hasBuildStorybookScript = false;
}
check(
  'E2.4',
  hasBuildStorybookScript,
  'package.json has a "build-storybook" script',
  'Add a "build-storybook": "storybook build" script to package.json.'
);

// ---------------------------------------------------------------------------
console.log('\nExercise 3 — Accessibility');
// Strip comments first: a file that merely *mentions* jsx-a11y in a comment
// must not satisfy the check. The shipped header does exactly that.
const stripComments = (src: string): string =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const eslintConfig = stripComments(read('eslint.config.js'));
const requiredNonA11yRules = ['complexity', 'max-lines', 'no-explicit-any', 'react-hooks'];
check(
  'E3.1',
  /jsx-a11y/.test(eslintConfig) && requiredNonA11yRules.every((rule) => eslintConfig.includes(rule)),
  'eslint.config.js adds jsx-a11y and keeps the existing complexity/max-lines/no-explicit-any/react-hooks rules',
  'Add eslint-plugin-jsx-a11y to eslint.config.js without removing the existing rules (see ASSIGNMENT.md, Exercise 3).'
);
const a11yRules = ['alt-text', 'label-has-associated-control', 'click-events-have-key-events', 'no-static-element-interactions'];
const a11yRulesEnforced = a11yRules.every((rule) => new RegExp(`['"]jsx-a11y/${rule}['"]\\s*:\\s*['"]error['"]`).test(eslintConfig));
check(
  'E3.2',
  a11yRulesEnforced,
  `eslint.config.js sets ${a11yRules.map((r) => `jsx-a11y/${r}`).join(', ')} to "error"`,
  'Set each of those jsx-a11y rules to "error" (not "warn") in eslint.config.js.'
);
const a11ySpec = read('tests/e2e/a11y.spec.ts');
check(
  'E3.3',
  existsSync(join(root, 'tests/e2e/a11y.spec.ts')) && a11ySpec.includes('AxeBuilder'),
  'tests/e2e/a11y.spec.ts exists and uses AxeBuilder',
  'Write a Playwright + @axe-core/playwright test at tests/e2e/a11y.spec.ts (see ASSIGNMENT.md, Exercise 3).'
);
// Gate on the scan existing: an absent file has no .withTags to violate and
// no disableRules to find, so both checks would hand out free passes.
const a11ySpecExists = existsSync(join(root, 'tests/e2e/a11y.spec.ts'));
const withTagsMatches = [...a11ySpec.matchAll(/\.withTags\(\s*\[([^\]]*)\]\s*\)/g)];
const allTagsIncludeBestPractice = withTagsMatches.every((m) => /best-practice/.test(m[1]));
check(
  'E3.4',
  a11ySpecExists && allTagsIncludeBestPractice,
  'every .withTags([...]) call in a11y.spec.ts includes "best-practice"',
  'Include "best-practice" in the tag list passed to .withTags(...), or omit .withTags entirely to run the default ruleset.'
);
const disablesLandmarks = /disableRules\(\s*\[[^\]]*(landmark-one-main|region)[^\]]*\]\s*\)/.test(a11ySpec);
check(
  'E3.5',
  a11ySpecExists && !disablesLandmarks,
  'a11y.spec.ts does not disable landmark-one-main or region rules',
  'Fix the landmark structure instead of disabling landmark-one-main/region in disableRules(...).'
);
function findFiles(dir: string, out: string[] = []): string[] {
  const full = join(root, dir);
  if (!existsSync(full)) return out;
  for (const entry of readdirSync(full)) {
    const rel = join(dir, entry);
    const stat = statSync(join(root, rel));
    if (stat.isDirectory()) findFiles(rel, out);
    else out.push(rel);
  }
  return out;
}
const srcFiles = findFiles('src');
const disableComments = srcFiles.filter((f) => {
  const content = read(f);
  return /eslint-disable[^\n]*jsx-a11y/.test(content);
});
check(
  'E3.6',
  disableComments.length === 0,
  'no file under src/ contains an eslint-disable comment mentioning jsx-a11y',
  `Fix the underlying accessibility issue instead of suppressing it${disableComments.length ? ` (found in: ${disableComments.join(', ')})` : ''}.`
);
const dashboardTsx = read('src/components/Dashboard.tsx');
check(
  'E3.7',
  /<main/.test(dashboardTsx),
  'src/components/Dashboard.tsx contains a <main> landmark',
  'Wrap the dashboard content in a <main> element.'
);
const panelTsx = read('src/components/Panel.tsx');
check(
  'E3.8',
  /aria-label/.test(panelTsx) || /aria-labelledby/.test(panelTsx),
  'src/components/Panel.tsx has an aria-label or aria-labelledby',
  'Add aria-label or aria-labelledby to Panel.tsx so it announces its purpose.'
);
const stylesCss = read('src/styles.css');
const crewRow = stylesCss.match(/\.crew-row\s*\{[^}]*\}/)?.[0] ?? '';
const crewRowDimmed = /opacity:\s*0?\.[0-8]\d*/.test(crewRow);
check(
  'E3.9',
  crewRow.length > 0 && !crewRowDimmed,
  '.crew-row no longer dims text below the contrast threshold',
  'axe reports color-contrast 3.12:1 on off-duty crew rows. The --muted token is fine on its own; opacity: 0.65 composites it to #5f677a. Convey off-duty state without dropping contrast (see ASSIGNMENT.md, Exercise 3).'
);

// ---------------------------------------------------------------------------
console.log('\nExercise 4 — End-to-End Tests');
check(
  'E4.1',
  existsSync(join(root, 'playwright.config.ts')),
  'playwright.config.ts exists',
  'Run `npm init playwright@latest` (or hand-write playwright.config.ts) (see ASSIGNMENT.md, Exercise 4).'
);
const e2eDir = join(root, 'tests/e2e');
const e2eSpecs = existsSync(e2eDir)
  ? readdirSync(e2eDir).filter((f) => f.endsWith('.spec.ts') && f !== 'a11y.spec.ts' && f !== 'storybook-a11y.spec.ts')
  : [];
check(
  'E4.2',
  e2eSpecs.length >= 4,
  `>= 4 Playwright specs under tests/e2e/ excluding a11y specs (found ${e2eSpecs.length})`,
  'Write end-to-end specs covering the dashboard flows in ASSIGNMENT.md, Exercise 4 (at least 4, beyond the a11y specs).'
);
const acknowledgeSpecFiles = existsSync(e2eDir)
  ? readdirSync(e2eDir).filter((f) => f.endsWith('.spec.ts') && /acknowledge/i.test(f))
  : [];
const specFrIds = [...spec.matchAll(/FR-\d+/g)].map((m) => m[0]);
const acknowledgeSpecHasSharedFr = acknowledgeSpecFiles.some((f) => {
  const content = read(join('tests/e2e', f));
  const frIds = [...content.matchAll(/FR-\d+/g)].map((m) => m[0]);
  return frIds.some((id) => specFrIds.includes(id));
});
check(
  'E4.3',
  acknowledgeSpecHasSharedFr,
  'a tests/e2e/*acknowledge*.spec.ts references an FR-N that also appears in the spec',
  `Reference the relevant FR-N (from ${specDir}/spec.md) in a comment in your acknowledge e2e spec, so the test traces back to the requirement.`
);

// ---------------------------------------------------------------------------
console.log('\nExercise 5 — Architecture Decision Record');
const adrDir = join(root, 'docs/adr');
const adrFiles = existsSync(adrDir) ? readdirSync(adrDir).filter((f) => /^0001-.*\.md$/.test(f)) : [];
const adr = adrFiles.length > 0 ? read(join('docs/adr', adrFiles[0])) : '';
check(
  'E5.1',
  adrFiles.length > 0 && lineCount(adr) >= 20 && adr.includes('## Decision') && adr.includes('## Consequences'),
  'docs/adr/0001-*.md exists (>= 20 lines) with "## Decision" and "## Consequences" sections',
  'Write an ADR at docs/adr/0001-<slug>.md with "## Decision" and "## Consequences" sections (see ASSIGNMENT.md, Exercise 5).'
);

// ---------------------------------------------------------------------------
console.log('\nExercise 6 — react-doctor');
check(
  'E6.1',
  existsSync(join(root, 'docs/react-doctor-report.md')) && lineCount(read('docs/react-doctor-report.md')) >= 20,
  'docs/react-doctor-report.md exists (>= 20 non-empty lines)',
  'Run /doctor and save its output to docs/react-doctor-report.md (see ASSIGNMENT.md, Exercise 6).'
);

// ---------------------------------------------------------------------------
console.log('');
if (failures > 0) {
  console.log(`${failures} check(s) failing, ${passes} passing.`);
  console.log('This is expected on the starting repo — work through ASSIGNMENT.md.\n');
  process.exit(1);
}
console.log(`All ${passes} structural checks pass. 🚀\n`);
