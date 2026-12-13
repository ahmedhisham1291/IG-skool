import { describe, expect, it } from 'vitest';

import { isBundledLab, LAB_SLUGS, labSlugSchema, parseLabMessage } from './index.ts';

describe('lab slugs', () => {
  it('accepts y<year>-<lesson folder>', () => {
    expect(labSlugSchema.safeParse('y8-1-3-square-cube-roots').success).toBe(true);
    expect(labSlugSchema.safeParse('y12-limits').success).toBe(true);
  });
  it.each(['8-1-3', 'y6-a', 'y8-', 'y8-A', 'y8-a_b', 'y8--a', `y8-${'a'.repeat(80)}`])(
    'refuses %s',
    (slug) => expect(labSlugSchema.safeParse(slug).success).toBe(false),
  );
  it('knows the bundled labs', () => {
    expect(LAB_SLUGS).toContain('y8-1-3-square-cube-roots');
    for (const slug of LAB_SLUGS) expect(labSlugSchema.safeParse(slug).success).toBe(true);
    expect(isBundledLab('y8-1-3-square-cube-roots')).toBe(true);
    expect(isBundledLab('y8-no-such-lab')).toBe(false);
    expect(isBundledLab(null)).toBe(false);
  });
});

describe('parseLabMessage', () => {
  it('reads progress', () => {
    expect(parseLabMessage('{"type":"lab-progress","done":2,"total":6}')).toEqual({
      done: 2,
      total: 6,
    });
  });
  it.each([
    '{"type":"lab-progress","done":7,"total":6}',
    '{"type":"lab-progress","done":-1,"total":6}',
    '{"type":"lab-progress","done":1.5,"total":6}',
    '{"type":"lab-progress","done":0,"total":0}',
    '{"type":"lab-progress","done":1,"total":6,"url":"x"}',
    '{"type":"navigate","url":"https://example.com"}',
    '{"type":"height","value":3}',
    'not json',
    `{"type":"lab-progress","done":1,"total":6,"pad":"${'x'.repeat(300)}"}`,
  ])('refuses %s', (data) => expect(parseLabMessage(data)).toBeNull());
  it('refuses what is not text', () =>
    expect(parseLabMessage({ type: 'lab-progress' })).toBeNull());
});
