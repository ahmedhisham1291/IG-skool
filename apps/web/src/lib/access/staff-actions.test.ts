import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// A server action answers a POST to any page, so a parent on /family can send a staff action's
// id. Every staff feature must therefore reach the database through staffClient(), which refuses
// a parent (web-user.test.ts), and never make its own client (docs/adr/0122).
const root = join(import.meta.dirname, '../../features');
/** Sign-in actions run before anyone is known; the parent area (its Plan page too) has its own client. */
const NOT_STAFF = ['auth', 'parent', 'billing', 'front', 'legal'];

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

const staffFiles = readdirSync(root)
  .filter((feature) => !NOT_STAFF.includes(feature))
  .flatMap((feature) => sources(join(root, feature)));
const read = (path: string) => ({
  name: relative(root, path).replaceAll('\\', '/'),
  text: readFileSync(path, 'utf8'),
});

describe('staff features', () => {
  it('never use the parent client or the role-less person', () => {
    const wrong = staffFiles
      .map(read)
      .filter(({ text }) => /parentClient|getCurrentParent|getCurrentWebUser/.test(text));
    expect(wrong.map((f) => f.name)).toEqual([]);
  });

  it('make no Supabase client of their own, but for the content reads and its guarded session', () => {
    const own = staffFiles
      .map(read)
      .filter(({ text }) => /createSupabaseServerClient\(/.test(text));
    expect(own.map((f) => f.name).sort()).toEqual([
      'content/api/queries.ts',
      'content/api/session.ts',
    ]);
    // The reads run under the caller's row-level security, on pages the layouts guard. They are
    // not server actions, so no browser can call them.
    for (const { text } of own) expect(text).not.toContain("'use server'");
    const session = own.find((f) => f.name === 'content/api/session.ts');
    expect(session?.text).toContain('getCurrentStaff()');
  });
});
