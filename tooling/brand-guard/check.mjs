// Fails when a name or code of an exam board's curriculum, or the owner's former trade name, appears in anything a user, a parent,
// a teacher or a store reviewer sees (CLAUDE.md, Product rules; W40). "IG" and "IG-Skool" are
// allowed. Internal engineering documents (CLAUDE.md, docs/adr, docs/WORK_ITEMS.md,
// docs/LESSON_PACK.md) may name the curriculum and are not checked. Everything under content/ is
// checked, its READMEs included (W44): lesson packs, notes, video scripts, captions and diagrams.
// The Auth emails (supabase/templates) are checked, and so are the migrations without their SQL
// comments: their strings hold the default guardian consent texts, and a merged migration's
// comment may name the curriculum (it is never shown and never edited).
//   node tooling/brand-guard/check.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

/**
 * Words that must not be shown. "Checkpoint" only as the test's name, which is capitalised. The
 * syllabus codes: course numbers, learning objective codes such as 8Ni.03 in any letter case and
 * with a dot or a hyphen (a tag like 8ni-03 shows in the panel), and "Stage 8" as the
 * curriculum's name for a school year.
 */
export const FORBIDDEN = [
  /cambridge/i,
  /igcse/i,
  /\bCheckpoint\b/,
  /\b(?:0862|0580|9709)\b/,
  /\b[1-9][a-z]{2,3}[.-]\d{2}\b/i,
  /\bStage [1-9]\b/,
];

/**
 * The owner's former trade name: IG-Skool is operated by a person (docs/adr/0126). Not looked for
 * in the migrations, whose merged consent texts hold it and are never edited.
 */
export const FORMER_NAME = /vehicle ?coders/i;

/**
 * Files and folders that hold user-facing or store-facing text: lesson packs, the video renderers
 * and the rich videos' cast (drawn into every video), and the lab kit (bundled into lesson labs).
 */
export const CHECKED = [
  'apps/mobile/src',
  'apps/mobile/app',
  'apps/mobile/app.config.ts',
  'apps/web/src',
  'docs/store',
  'supabase/functions',
  'supabase/seed.sql',
  'supabase/templates',
  'content',
  'tooling/lesson-video/src',
  'tooling/rich-video/src',
  'tooling/rich-video/cast',
  'tooling/labs/kit',
  'README.md',
];

const TEXT = /\.(?:ts|tsx|mjs|js|json|md|sql|html|txt|vtt|svg|css)$/;

/** Checked for their strings only: SQL comments are taken out first. */
export const CHECKED_WITHOUT_COMMENTS = ['supabase/migrations'];

/**
 * The SQL text with its `--` and `/* *\/` comments blanked and its line breaks kept, so line
 * numbers still match. Quoted strings ('...' with '' or, after E, a backslash escape) and
 * dollar-quoted bodies ($$...$$, $tag$...$tag$) are kept whole, comments inside bodies included.
 */
export function stripSqlComments(sql) {
  let out = '';
  let i = 0;
  while (i < sql.length) {
    const rest = sql.slice(i);
    if (rest.startsWith('--')) {
      const end = sql.indexOf('\n', i);
      i = end === -1 ? sql.length : end;
    } else if (rest.startsWith('/*')) {
      let depth = 0;
      do {
        const step = sql.startsWith('/*', i) ? 1 : sql.startsWith('*/', i) ? -1 : 0;
        if (step === 0 && sql[i] === '\n') out += '\n';
        depth += step;
        i += step === 0 ? 1 : 2;
      } while (depth > 0 && i < sql.length);
    } else if (sql[i] === "'") {
      const escapes = /[eE]$/.test(out) && !/\w[eE]$/.test(out);
      let j = i + 1;
      while (j < sql.length) {
        if (escapes && sql[j] === '\\') j += 2;
        else if (sql[j] === "'" && sql[j + 1] === "'") j += 2;
        else if (sql[j] === "'") break;
        else j += 1;
      }
      out += sql.slice(i, j + 1);
      i = j + 1;
    } else {
      const tag = /^\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/.exec(rest)?.[0];
      const end = tag ? sql.indexOf(tag, i + tag.length) : -1;
      const stop = tag ? (end === -1 ? sql.length : end + tag.length) : i + 1;
      out += sql.slice(i, stop);
      i = stop;
    }
  }
  return out;
}

/** The forbidden words found in a text, one entry per line and word. */
export function findForbidden(text, words = FORBIDDEN) {
  const found = [];
  text.split('\n').forEach((line, index) => {
    for (const word of words) {
      const match = word.exec(line);
      if (match) found.push({ line: index + 1, word: match[0] });
    }
  });
  return found;
}

function files(path) {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) =>
    name === 'node_modules' ? [] : files(join(path, name)),
  );
}

export function check(root) {
  const problems = [];
  const entries = [
    ...CHECKED.map((entry) => ({
      entry,
      read: (text) => text,
      words: [...FORBIDDEN, FORMER_NAME],
    })),
    ...CHECKED_WITHOUT_COMMENTS.map((entry) => ({
      entry,
      read: stripSqlComments,
      words: FORBIDDEN,
    })),
  ];
  for (const { entry, read, words } of entries) {
    for (const file of files(join(root, entry))) {
      if (!TEXT.test(file)) continue;
      for (const hit of findForbidden(read(readFileSync(file, 'utf8')), words))
        problems.push(`${relative(root, file)}:${hit.line}: "${hit.word}"`);
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const problems = check(resolve(import.meta.dirname, '..', '..'));
  if (problems.length > 0) {
    console.error('Names that must not be shown (CLAUDE.md, Product rules; docs/adr/0126):');
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log('brand-guard: no curriculum names and no former trade name in user-facing text');
}
