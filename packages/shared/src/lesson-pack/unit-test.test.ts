import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { checkQuestionKeys } from './key-check.ts';
import { type LessonPack, parseLessonPack } from './pack.ts';
import { checkUnitTestRefs, parseUnitTest } from './unit-test.ts';

const doc = readFileSync(new URL('../../../../docs/LESSON_PACK.md', import.meta.url), 'utf8');
const block = (heading: string) => {
  const match = new RegExp(`${heading}[\\s\\S]*?\`\`\`json\\n([\\s\\S]*?)\\n\`\`\``).exec(doc);
  if (!match?.[1]) throw new Error(`docs/LESSON_PACK.md has no ${heading}`);
  return match[1];
};
const exampleText = block('### Complete unit test example');
const example = () => JSON.parse(exampleText) as Record<string, unknown> & { items: unknown[] };

function pack(text: string): LessonPack {
  const parsed = parseLessonPack(text);
  if (!parsed.ok) throw new Error('invalid pack');
  return parsed.pack;
}
const circlePack = pack(block('## Complete example'));
const circumferencePack = pack(
  JSON.stringify({
    format: 'ig-skool/lesson-pack',
    version: 1,
    lesson: { title: 'Circumference' },
    questions: [
      { ref: 'c-quiz', type: 'numeric', stem_md: 'Two times three', answer_key: { value: 6 } },
      { ref: 'circumference-spare', type: 'numeric', stem_md: 'Four', answer_key: { value: 4 } },
    ],
    quiz: { title: 'Practice', questions: [{ ref: 'c-quiz' }] },
  }),
);
const packs = new Map([
  ['3-1-circumference', circumferencePack],
  ['3-2-area-of-a-circle', circlePack],
]);

const issues = (value: unknown) => {
  const parsed = parseUnitTest(JSON.stringify(value));
  return parsed.ok ? [] : parsed.issues;
};

describe('the documented unit test', () => {
  it('is valid, its refs are in the unit and its own keys pass the key check', () => {
    const parsed = parseUnitTest(exampleText);
    if (!parsed.ok) throw new Error(parsed.issues.join('; '));
    expect(parsed.test.items).toHaveLength(3);
    expect([parsed.test.time_limit_s, parsed.test.max_attempts]).toEqual([2700, 4]);
    expect(checkUnitTestRefs(parsed.test, packs)).toEqual([]);
    expect(checkQuestionKeys(parsed.test.questions ?? [])).toEqual([]);
  });
});

describe('parseUnitTest', () => {
  it('leaves the limits to the defaults and own questions out', () => {
    const parsed = parseUnitTest(
      JSON.stringify({
        ...example(),
        time_limit_s: undefined,
        max_attempts: undefined,
        questions: undefined,
        items: [{ lesson: '3-1-circumference', ref: 'circumference-spare' }],
      }),
    );
    expect(parsed.ok && parsed.test.time_limit_s).toBeUndefined();
  });

  it('refuses a question listed twice, an unknown own ref, an unused own question and unknown fields', () => {
    const e = example();
    expect(issues({ ...e, items: [...e.items, e.items[0]] })).toEqual([
      'items[3]: "3-1-circumference/circumference-spare" is listed twice',
    ]);
    expect(issues({ ...e, items: [...e.items, { ref: 'nope' }] })).toEqual([
      'items[3]: No own question has the ref "nope"',
    ]);
    expect(issues({ ...e, items: e.items.slice(0, 2) })).toEqual([
      'questions[0].ref: The question "u-sector" is in no item',
    ]);
    expect(issues({ ...e, colour: 'blue' }).length).toBeGreaterThan(0);
    expect(
      issues({ ...e, items: [{ lesson: 'x', ref: 'a', reuse: false }] }).length,
    ).toBeGreaterThan(0);
    expect(issues({ ...e, items: [] }).length).toBeGreaterThan(0);
    expect(issues({ ...e, time_limit_s: 30 }).length).toBeGreaterThan(0);
  });

  it('says when the file is not JSON or too large', () => {
    expect(parseUnitTest('{')).toEqual({ ok: false, reason: 'not_json', issues: [] });
    expect(parseUnitTest(' '.repeat(1_000_001))).toMatchObject({ reason: 'too_large' });
  });
});

describe('checkUnitTestRefs', () => {
  const test = (items: unknown[]) => {
    const parsed = parseUnitTest(JSON.stringify({ ...example(), questions: undefined, items }));
    if (!parsed.ok) throw new Error(parsed.issues.join('; '));
    return parsed.test;
  };

  it('refuses a quiz question, an exam question without reuse, an unknown ref and a folder outside the unit', () => {
    expect(
      checkUnitTestRefs(
        test([
          { lesson: '3-1-circumference', ref: 'c-quiz' },
          { lesson: '3-2-area-of-a-circle', ref: 'area-in-pi' },
          { lesson: '3-2-area-of-a-circle', ref: 'gone' },
          { lesson: '4-1-angles', ref: 'a' },
        ]),
        packs,
      ),
    ).toEqual([
      `items[0] 3-1-circumference/c-quiz: in the lesson's quiz, and a quiz question can never be in a unit test (an exam); use a spare or an own question`,
      `items[1] 3-2-area-of-a-circle/area-in-pi: in the lesson's exam; add "reuse": true to use it (publishing fails once a kid has finished that exam)`,
      'items[2] 3-2-area-of-a-circle/gone: no question with this ref in the pack',
      'items[3] 4-1-angles/a: no lesson folder 4-1-angles in this unit',
    ]);
  });

  it('takes a spare question, and an exam question with reuse', () => {
    expect(
      checkUnitTestRefs(
        test([
          { lesson: '3-1-circumference', ref: 'circumference-spare' },
          { lesson: '3-2-area-of-a-circle', ref: 'area-in-pi', reuse: true },
        ]),
        packs,
      ),
    ).toEqual([]);
  });

  it('refuses a quiz question even with reuse: the database never puts it in an exam', () => {
    expect(
      checkUnitTestRefs(test([{ lesson: '3-1-circumference', ref: 'c-quiz', reuse: true }]), packs),
    ).toEqual([
      `items[0] 3-1-circumference/c-quiz: in the lesson's quiz, and a quiz question can never be in a unit test (an exam); use a spare or an own question`,
    ]);
  });
});
