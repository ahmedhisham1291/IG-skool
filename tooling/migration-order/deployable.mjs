// Before `supabase db push` on a hosted project (scripts/lib/hosted.sh, push_schema): may this
// checkout's migrations follow what the project has applied? Refuses when a new file does not sort
// after the last applied version, and when the project has applied a version this checkout does not
// hold (a merged migration that was renamed or deleted), so nothing is pushed half-way.
//   APPLIED='[{"version":"20261226180100"}]' node tooling/migration-order/deployable.mjs production
import { readdirSync } from 'node:fs';

const DIR = 'supabase/migrations';
const version = (file) => file.split('_')[0];

/** What stands in the way of the push, in words; empty when nothing does. */
export function obstacles(files, applied) {
  const here = files.filter((f) => f.endsWith('.sql')).sort();
  const known = new Set(here.map(version));
  const done = new Set(applied);
  const last = [...applied].sort().at(-1);
  const early = here.filter(
    (f) => !done.has(version(f)) && last !== undefined && version(f) < last,
  );
  const gone = applied.filter((v) => !known.has(v)).sort();
  return [
    ...early.map(
      (f) =>
        `${DIR}/${f} is new but sorts before ${last}, the last migration applied there. Give it a greater number in a pull request (docs/OPERATIONS.md, "Migration order").`,
    ),
    ...gone.map(
      (v) =>
        `Migration ${v} is applied there and no file here has that number: it was renamed or deleted after it was applied. Bring the file back under its old name; do not repair the database by hand.`,
    ),
  ];
}

if (process.argv[1] === import.meta.filename) {
  const target = process.argv[2] ?? 'hosted';
  const applied = JSON.parse(process.env.APPLIED ?? '').map((row) => String(row.version));
  const lines = obstacles(readdirSync(DIR), applied);
  for (const line of lines) {
    console.log(`::error title=Migration order (${target})::${line} Nothing was changed.`);
  }
  if (lines.length === 0) console.log(`migration-order.deployable ${target}`);
  process.exit(lines.length === 0 ? 0 : 1);
}
