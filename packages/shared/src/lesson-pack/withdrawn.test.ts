import { describe, expect, it } from 'vitest';

import { contentPublishRequest, contentPublishResponse } from '../api/content-publish.ts';
import { parseLessonPack, type LessonPack } from './pack.ts';
import { checkUnitTestRefs, parseUnitTest } from './unit-test.ts';
import { WITHDRAWN_REASON_MAX, withdrawnSchema } from './withdrawn.ts';

const marker = { reason: 'Learner 8, section 7.6, page 160: not taught', date: '2026-12-26' };

const question = { type: 'numeric', stem_md: 'Two and two', answer_key: { value: 4 } };
const packText = (lesson: Record<string, unknown>) =>
  JSON.stringify({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: 'Reordering', ...lesson },
    questions: [
      { ref: 'q1', ...question },
      { ref: 'spare', ...question },
    ],
    quiz: { title: 'Quiz', questions: [{ ref: 'q1' }] },
  });
const testText = (extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    format: 'ig-skool/unit-test',
    version: 1,
    title: 'Chapter 7 exam',
    items: [{ lesson: '7-6-0b-reordering', ref: 'spare' }],
    ...extra,
  });

function packOf(lesson: Record<string, unknown>): LessonPack {
  const parsed = parseLessonPack(packText(lesson));
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.issues));
  return parsed.pack;
}

describe('the withdrawn marker (docs/adr/0129)', () => {
  it('sits in a lesson pack and in a unit test', () => {
    expect(packOf({ withdrawn: marker }).lesson.withdrawn).toEqual(marker);
    expect(packOf({}).lesson.withdrawn).toBeUndefined();
    const test = parseUnitTest(testText({ withdrawn: marker }));
    expect(test.ok && test.test.withdrawn).toEqual(marker);
  });

  it.each(['page 160', 'pages 160 to 165', 'p. 160', 'pp. 160-165'])('takes %s', (page) => {
    const reason = `Learner 8, section 7.6, ${page}: not taught`;
    expect(withdrawnSchema.safeParse({ ...marker, reason }).success).toBe(true);
  });

  it.each([
    ['no reason', { date: marker.date }],
    ['no date', { reason: marker.reason }],
    ['an empty reason', { ...marker, reason: '  ' }],
    ['a reason that names no page', { ...marker, reason: 'Not in the book' }],
    ['a reason too long', { ...marker, reason: `page 1 ${'x'.repeat(WITHDRAWN_REASON_MAX)}` }],
    ['a date that is not one', { ...marker, date: '2026-02-30' }],
    ['a time', { ...marker, date: '2026-12-26T10:00:00Z' }],
    ['an unknown field', { ...marker, by: 'someone' }],
    ['a bare true', true],
  ])('refuses %s', (_name, value) => {
    expect(withdrawnSchema.safeParse(value).success).toBe(false);
    expect(parseLessonPack(packText({ withdrawn: value })).ok).toBe(false);
    expect(parseUnitTest(testText({ withdrawn: value })).ok).toBe(false);
    const request = { kind: 'withdraw', source_key: 'year-8/07-fractions/7-6-0b-x' };
    expect(contentPublishRequest.safeParse({ ...request, withdrawn: value }).success).toBe(false);
  });

  it('keeps a unit test off the questions of a withdrawn lesson, unless it is withdrawn too', () => {
    const packs = new Map([['7-6-0b-reordering', packOf({ withdrawn: marker })]]);
    const refs = (text: string) => {
      const parsed = parseUnitTest(text);
      if (!parsed.ok) throw new Error('invalid test');
      return checkUnitTestRefs(parsed.test, packs);
    };
    expect(refs(testText())).toEqual([expect.stringContaining('the lesson is withdrawn')]);
    expect(refs(testText({ withdrawn: marker }))).toEqual([]);
  });

  it('reads the state of a function deployed before it as not withdrawn', () => {
    const state = {
      source_key: 'year-8/07-fractions/7-6-0b-x',
      lesson_id: '10000000-0000-4000-8000-000000000001',
      pack_hash: null,
      video_hash: null,
      captions_hash: null,
      lesson_status: 'draft',
      published_current: false,
      video: null,
    };
    const parsed = contentPublishResponse.parse({
      kind: 'state',
      video_enabled: false,
      sources: [state],
    });
    expect(parsed.kind === 'state' && parsed.sources[0]?.withdrawn).toBeNull();
  });
});
