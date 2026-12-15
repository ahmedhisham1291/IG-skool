// Proves that the real ESLint configs of both apps and packages/shared fail on boundary
// violations. Each fixture under fixtures/<target>/ is linted as if it sat at the same path
// inside the target package, with that package's own ESLint and eslint.config.mjs.

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, it } from 'node:test';

const repo = path.resolve(import.meta.dirname, '../../..');
const fixtures = path.join(import.meta.dirname, 'fixtures');

const TARGETS = {
  mobile: 'apps/mobile',
  web: 'apps/web',
  shared: 'packages/shared',
};

const EXPECTED = {
  'mobile/src/ui/Card.tsx': ['upward'],
  'mobile/src/features/lessons/screens/LessonScreen.tsx': ['dataAccess', 'featureInternals'],
  'mobile/src/features/home/screens/HomeScreen.tsx': [],
  'web/src/app/page.tsx': ['dataAccess', 'featureInternals'],
  'web/src/lib/session.ts': ['otherApp'],
  'web/src/features/home/components/Card.tsx': [],
  'web/src/features/home/screens/StaffScreen.tsx': ['serverData', 'serverData', 'serverData'],
  'web/src/app/staff/page.tsx': [],
  'shared/src/leak.ts': ['escape', 'platform'],
};

function filesUnder(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(fixtures, path.join(entry.parentPath, entry.name)))
    .map((rel) => rel.split(path.sep).join('/'));
}

const linters = new Map();
function linterFor(target) {
  if (!linters.has(target)) {
    const cwd = path.join(repo, TARGETS[target]);
    const { ESLint } = createRequire(path.join(cwd, 'package.json'))('eslint');
    linters.set(target, new ESLint({ cwd }));
  }
  return linters.get(target);
}

async function boundaryErrors(fixture) {
  const [target, ...rest] = fixture.split('/');
  const filePath = path.join(repo, TARGETS[target], ...rest);
  const code = readFileSync(path.join(fixtures, fixture), 'utf8');
  const [result] = await linterFor(target).lintText(code, { filePath });
  return result.messages
    .filter((m) => m.ruleId && m.ruleId.startsWith('@ig-skool/'))
    .map((m) => {
      assert.equal(m.severity, 2, `${fixture}: ${m.ruleId} must be an error`);
      return m.messageId;
    })
    .sort();
}

describe('boundary fixtures', () => {
  it('has an expectation for every fixture file', () => {
    assert.deepEqual(filesUnder(fixtures).sort(), Object.keys(EXPECTED).sort());
  });

  for (const [fixture, expected] of Object.entries(EXPECTED)) {
    it(`${fixture} -> ${expected.length ? expected.join(', ') : 'clean'}`, async () => {
      assert.deepEqual(await boundaryErrors(fixture), [...expected].sort());
    });
  }
});
