// Writes supabase/schema/public.sql from the log of a CI `db` job whose schema snapshot differed
// (W37): the job prints the new dump, gzipped and in base64, between two marker lines.
// Usage: gh api repos/<owner>/<repo>/actions/jobs/<job id>/logs | node tooling/schema-snapshot/from-log.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';

const lines = readFileSync(0, 'utf8').split('\n');
// Each log line starts with a timestamp and a space; the marker lines also appear in the echoed
// script, so only lines that are the marker alone count.
const body = lines.map((line) => line.replace(/^\S+Z /, '').trimEnd());
const begin = body.findLastIndex((l) => l === 'SCHEMA-SNAPSHOT-BEGIN');
const end = body.findLastIndex((l) => l === 'SCHEMA-SNAPSHOT-END');
if (begin < 0 || end <= begin) {
  console.error('No schema snapshot in this log.');
  process.exit(1);
}
const sql = gunzipSync(Buffer.from(body.slice(begin + 1, end).join(''), 'base64'));
const target = join(resolve(import.meta.dirname, '..', '..'), 'supabase', 'schema', 'public.sql');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, sql);
console.log(`Wrote ${sql.length} bytes to supabase/schema/public.sql`);
