// E-23: every action the server writes to the audit log falls in one area of the filter, or an
// admin who filters by area misses it and is not told. The names are read from the sources: each
// `insert into audit_log` of the migrations and each `audit(...)` call of the Edge Functions.

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { AUDIT_AREAS } from './audit-filters';

const supabase = resolve(import.meta.dirname, '../../../../../../supabase');

interface Site {
  where: string;
  /** Such as `user.` of `user.deactivate`, or of 'user.' || lower(tg_op). */
  prefixes: string[];
}

/** The first part of each quoted `area.action`, the action itself possibly built at run time. */
const prefixesIn = (text: string) =>
  [...text.matchAll(/(['"`])([a-z][a-z_]*\.)[a-z_]*(?:\$\{[^}]*\})?\1/g)].map((m) => m[2]!);

const sqlSites = (): Site[] =>
  readdirSync(join(supabase, 'migrations'))
    .filter((file) => file.endsWith('.sql'))
    .flatMap((file) => {
      const sql = readFileSync(join(supabase, 'migrations', file), 'utf8').replace(/--.*$/gm, '');
      return [...sql.matchAll(/insert\s+into\s+(?:public\.)?audit_log\b[^;]*;/gi)].map((m) => ({
        where: file,
        prefixes: prefixesIn(m[0]),
      }));
    });

/** The call that starts at `open`, its opening bracket, up to the bracket that closes it. */
function callText(source: string, open: number): string {
  let depth = 0;
  for (let at = open; at < source.length; at += 1) {
    if (source[at] === '(') depth += 1;
    if (source[at] === ')') depth -= 1;
    if (depth === 0) return source.slice(open, at + 1);
  }
  return source.slice(open);
}

const functionSites = (): Site[] =>
  readdirSync(join(supabase, 'functions'), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.ts') && !/test|e2e/.test(file))
    .flatMap((file) => {
      const source = readFileSync(join(supabase, 'functions', file), 'utf8');
      return [...source.matchAll(/\baudit\(/g)].flatMap((m): Site[] => {
        const call = callText(source, m.index + m[0].length - 1);
        // The helpers themselves: their declaration, and the entry they pass on.
        if (/\baction: string\b|\bentry: AuditEntry\b|\baction,\s/.test(call)) return [];
        // `action: NAMES[outcome]`: the names stand in that constant of the same file.
        const constant = /\baction: ([A-Z_]+)\b/.exec(call)?.[1];
        const declared = constant && new RegExp(`const ${constant}\\b[^;]*;`).exec(source)?.[0];
        return [{ where: file, prefixes: prefixesIn(declared || call) }];
      });
    });

describe('the areas of the audit log', () => {
  const sites = [...sqlSites(), ...functionSites()];
  const written = [...new Set(sites.flatMap((site) => site.prefixes))].sort();
  const areas = Object.values(AUDIT_AREAS).flat() as string[];

  it('reads an action name at every place that writes to the log', () => {
    expect(sites.filter((site) => site.prefixes.length === 0)).toEqual([]);
    // A few from each source, so a reader that finds nothing cannot pass.
    expect(written).toEqual(
      expect.arrayContaining(['account.', 'kid.', 'parent.', 'plans.', 'two_step.', 'video.']),
    );
  });

  it('hold every action the server writes, each in one area', () => {
    expect(written.filter((prefix) => !areas.includes(prefix))).toEqual([]);
    expect(new Set(areas).size).toBe(areas.length);
  });
});
