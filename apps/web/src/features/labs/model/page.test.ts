import { LAB_SLUGS } from '@ig-skool/shared';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { labPage } = await import('./page');

describe('labPage', () => {
  it('returns every bundled lab', () => {
    for (const slug of LAB_SLUGS) expect(labPage(slug)).toMatch(/^<!doctype html>/i);
  });
  it.each(['y8-no-such-lab', '__proto__', 'constructor', '../etc/passwd', ''])(
    'returns nothing for %s',
    (slug) => expect(labPage(slug)).toBeNull(),
  );
});
