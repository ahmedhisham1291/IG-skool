// Fails when a name or code of an exam board's curriculum appears in anything a user, a parent,
// a teacher or a store reviewer sees (CLAUDE.md, Product rules; W40). "IG" and "IG Skool" are
// allowed. Internal engineering documents (CLAUDE.md, docs/adr, docs/WORK_ITEMS.md,
// docs/LESSON_PACK.md, content/**/README.md) may name the curriculum and are not checked.
//   node tooling/brand-guard/check.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

/** Words that must not be shown. "Checkpoint" only as the test's name, which is capitalised. */
export const FORBIDDEN = [/cambridge/i, /igcse/i, /\bCheckpoint\b/, /\b(?:0862|0580|9709)\b/];

/** Files and folders that hold user-facing or store-facing text (lesson packs and videos too). */
export const CHECKED = [
  'apps/mobile/src',
  'apps/mobile/app',
  'apps/mobile/app.config.ts',
  'apps/web/src',
  'docs/store',
  'supabase/functions',
  'supabase/seed.sql',
  'content',
  'tooling/lesson-video/src',
  'README.md',
];

/** Internal notes inside checked folders: a lesson folder's README is for content authors. */
const INTERNAL = /^content\/.*README\.md$/;

const TEXT = /\.(?:ts|tsx|mjs|js|json|md|sql|html|txt)$/;

/** The forbidden words found in a text, one entry per line and word. */
export function findForbidden(text) {
  const found = [];
  text.split('\n').forEach((line, index) => {
    for (const word of FORBIDDEN) {
      const match = word.exec(line);
      if (match) found.push({ line: index + 1, word: match[0] });
    }
  });
  return found;
}

function files(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) =>
    name === 'node_modules' ? [] : files(join(path, name)),
  );
}

export function check(root) {
  const problems = [];
  for (const entry of CHECKED) {
    for (const file of files(join(root, entry))) {
      if (!TEXT.test(file) || INTERNAL.test(relative(root, file))) continue;
      for (const hit of findForbidden(readFileSync(file, 'utf8')))
        problems.push(`${relative(root, file)}:${hit.line}: "${hit.word}"`);
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const problems = check(resolve(import.meta.dirname, '..', '..'));
  if (problems.length > 0) {
    console.error('Curriculum names in user-facing text (CLAUDE.md, Product rules):');
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log('brand-guard: no curriculum names in user-facing text');
}
