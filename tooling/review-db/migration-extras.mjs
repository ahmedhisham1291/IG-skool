// Prints, in migration order, what supabase/migrations do outside the public schema or as data,
// which supabase/schema/public.sql does not hold: the triggers on auth.users, the policies on
// storage.objects, the cron jobs, and the rows of the settings tables (app_settings,
// consent_texts, plans, storage.buckets). Read from the migrations each time, so it cannot fall
// behind. Usage: node migration-extras.mjs <migrations dir> | psql -v ON_ERROR_STOP=1 ...
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SETTINGS = String.raw`(public\.(app_settings|consent_texts|plans)|storage\.buckets)\b`;
const KEEP = [
  new RegExp(String.raw`^(insert\s+into|update|delete\s+from)\s+` + SETTINGS, 'i'),
  /^(create|drop|alter)\s+(or\s+replace\s+|constraint\s+)?(trigger|policy)\b[^;]*?\bon\s+(auth|storage)\./i,
  /^select\s+cron\.(un)?schedule\b/i,
];
// The same writes inside a DO block or a CTE would be missed: stop instead.
const HIDDEN = new RegExp(
  String.raw`\b(insert\s+into|update|delete\s+from)\s+` +
    SETTINGS +
    String.raw`|\b(trigger|policy)\b[^;]*?\bon\s+(auth|storage)\.|\bcron\.(un)?schedule\b`,
  'i',
);

// Top-level statements, with comments dropped; quoted text and $tag$ bodies are kept whole.
function statements(sql) {
  const out = [];
  let cur = '';
  let i = 0;
  const skipTo = (open, close, keep) => {
    const e = sql.indexOf(close, i + open.length);
    if (e < 0) throw new Error('unterminated ' + open);
    if (keep) cur += sql.slice(i, e + close.length);
    i = e + close.length;
  };
  while (i < sql.length) {
    const two = sql.slice(i, i + 2);
    const tag = sql[i] === '$' ? /^\$[A-Za-z_]*\$/.exec(sql.slice(i)) : null;
    if (two === '--') skipTo(two, '\n', false);
    else if (two === '/*') skipTo(two, '*/', false);
    else if (sql[i] === "'" || sql[i] === '"') skipTo(sql[i], sql[i], true);
    else if (tag) skipTo(tag[0], tag[0], true);
    else if (sql[i] === ';') {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
      i += 1;
    } else cur += sql[i++];
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const dir = process.argv[2];
let missed = 0;
for (const file of readdirSync(dir)
  .filter((n) => n.endsWith('.sql'))
  .sort()) {
  for (const s of statements(readFileSync(join(dir, file), 'utf8'))) {
    if (KEEP.some((re) => re.test(s))) console.log(`-- ${file}\n${s};`);
    else if (/^(do|with|select|insert|update|delete|merge)\b/i.test(s) && HIDDEN.test(s)) {
      console.error(
        `migration-extras: not handled, add it to the patterns: ${file}: ${s.slice(0, 80)}`,
      );
      missed += 1;
    }
  }
}
if (missed) process.exit(1);
