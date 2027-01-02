import { describe, expect, it } from 'vitest';

import {
  headEnd,
  isBundledLab,
  LAB_SLUGS,
  labSlugSchema,
  parseLabMessage,
  withLabFonts,
} from './index.ts';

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
  it('reads which questions are finished, when they add up', () => {
    const read = (tasks: unknown) =>
      parseLabMessage(JSON.stringify({ type: 'lab-progress', done: 2, total: 4, tasks }));
    expect(read('0110')).toEqual({ done: 2, total: 4, tasks: '0110' });
    for (const bad of ['011', '0111', '01x1', '', 110]) expect(read(bad)).toBeNull();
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

describe('withLabFonts', () => {
  const css = "@font-face{font-family:'Jost'}";
  it('puts the fonts first in the head', () => {
    expect(withLabFonts('<html><head lang="en"><title>x</title></head></html>', css)).toBe(
      `<html><head lang="en"><style>${css}</style><title>x</title></head></html>`,
    );
  });
  it('adds them in front of a page with no head', () => {
    expect(withLabFonts('<p>x</p>', css)).toBe(`<style>${css}</style><p>x</p>`);
  });
  it('leaves the page alone with no fonts or with CSS that would close the style', () => {
    expect(withLabFonts('<head></head>', '')).toBe('<head></head>');
    expect(withLabFonts('<head></head>', 'a{}</style><script>1</script>')).toBe('<head></head>');
  });
});

describe('headEnd', () => {
  it('finds the end of the head tag, with or without attributes', () => {
    expect(headEnd('<html><head>')).toBe(12);
    expect(headEnd('<HEAD lang="en">x')).toBe(16);
    expect(headEnd('<header><head>')).toBe(14);
    expect(headEnd('<p>no head</p>')).toBe(-1);
    expect(headEnd('<head lang="en"')).toBe(-1);
  });
  it('stays fast on a long hostile page', () => {
    const hostile = '<head '.repeat(100_000);
    const start = Date.now();
    expect(headEnd(hostile)).toBe(-1);
    expect(withLabFonts(hostile, 'a{}')).toBe(`<style>a{}</style>${hostile}`);
    expect(Date.now() - start).toBeLessThan(500);
  });
});
