import { describe, expect, it } from 'vitest';

import {
  attemptItems,
  attemptMarks,
  drawQuestions,
  groupSlots,
  isPooled,
  neverRepeats,
  lastSeen,
  poolReport,
  type SlotItem,
  unevenSlots,
} from './index.ts';

/** A seeded source, so a failure can be replayed. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

/** `slots` slots of `alts` alternatives, slot n worth n marks, ids `s<n>a<k>`. */
function pool(slots: number, alts: number): SlotItem[] {
  const items: SlotItem[] = [];
  for (let n = 1; n <= slots; n++)
    for (let k = 1; k <= alts; k++)
      items.push({ id: `s${n}a${k}`, position: items.length, marks: n, slot: n });
  return items;
}

const legacy: SlotItem[] = [
  { id: 'q3', position: 2, marks: 3 },
  { id: 'q1', position: 0, marks: 1 },
  { id: 'q2', position: 1, marks: 2, slot: null },
];

describe('slots', () => {
  it('makes a question without a slot a slot of its own, in position order', () => {
    expect(groupSlots(legacy).map((s) => s.map((i) => i.id))).toEqual([['q1'], ['q2'], ['q3']]);
    expect(isPooled(legacy)).toBe(false);
    expect(attemptMarks(legacy)).toBe(6);
  });

  it('groups alternatives and counts one of each slot', () => {
    const items = pool(3, 2);
    expect(groupSlots(items)).toHaveLength(3);
    expect(isPooled(items)).toBe(true);
    expect(attemptMarks(items)).toBe(6);
  });

  it('finds a slot whose alternatives carry different marks', () => {
    const items = [...pool(2, 2), { id: 'odd', position: 9, marks: 5, slot: 2 }];
    expect(unevenSlots(items)).toEqual([2]);
  });
});

describe('neverRepeats', () => {
  const slot = (size: number, n: number) =>
    Array.from({ length: size }, (_, i) => ({ id: `${n}-${i}`, position: i, marks: 1, slot: n }));

  it('needs a question for each attempt in every slot', () => {
    expect(neverRepeats([...slot(4, 1), ...slot(5, 2)], 4)).toBe(true);
    expect(neverRepeats([...slot(4, 1), ...slot(3, 2)], 4)).toBe(false);
    expect(neverRepeats([...slot(4, 1), { id: 'alone', position: 9, marks: 1 }], 2)).toBe(false);
    expect(neverRepeats([], 1)).toBe(false);
  });
});

describe('drawQuestions', () => {
  it('leaves what the kid met elsewhere for last, before what this exam already asked', () => {
    const items = pool(1, 3);
    for (let seed = 1; seed <= 30; seed++) {
      const draw = (seen: [string, number][], met: [string, number][]) =>
        drawQuestions(items, new Map(seen), seeded(seed), new Map(met)).map((i) => i.id);
      expect(
        draw(
          [],
          [
            ['s1a1', 5],
            ['s1a3', 9],
          ],
        ),
      ).toEqual(['s1a2']);
      // All met: the one met longest ago.
      expect(
        draw(
          [],
          [
            ['s1a1', 5],
            ['s1a2', 2],
            ['s1a3', 9],
          ],
        ),
      ).toEqual(['s1a2']);
      // Asked by this exam already: only when nothing else is left, however recently the rest was met.
      expect(
        draw(
          [['s1a2', 1]],
          [
            ['s1a1', 5],
            ['s1a3', 9],
          ],
        ),
      ).toEqual(['s1a1']);
      expect(
        draw(
          [
            ['s1a1', 3],
            ['s1a2', 1],
            ['s1a3', 2],
          ],
          [['s1a2', 9]],
        ),
      ).toEqual(['s1a2']);
    }
  });

  it('keeps an assessment without alternatives whole and in order', () => {
    const drawn = drawQuestions(legacy, new Map(), seeded(1));
    expect(drawn.map((i) => i.id)).toEqual(['q1', 'q2', 'q3']);
  });

  it('takes one question per slot, so every attempt has the same total', () => {
    const items = pool(8, 3);
    for (let seed = 1; seed <= 50; seed++) {
      const drawn = drawQuestions(items, new Map(), seeded(seed));
      expect(new Set(drawn.map((i) => i.slot)).size).toBe(8);
      expect(drawn.reduce((s, i) => s + i.marks, 0)).toBe(36);
    }
  });

  it('gives a second attempt no question of the first when every slot has two', () => {
    const items = pool(10, 2);
    for (let seed = 1; seed <= 50; seed++) {
      const random = seeded(seed);
      const first = drawQuestions(items, new Map(), random);
      const seen = lastSeen([
        { started_at: '2026-12-20T10:00:00Z', question_ids: first.map((i) => i.id) },
      ]);
      const second = drawQuestions(items, seen, random);
      const firstIds = new Set(first.map((i) => i.id));
      expect(second.some((i) => firstIds.has(i.id))).toBe(false);
    }
  });

  it('takes the least recently seen question once a slot is used up', () => {
    const items = pool(1, 2);
    const seen = lastSeen([
      { started_at: '2026-12-20T10:00:00Z', question_ids: ['s1a1'] },
      { started_at: '2026-12-20T11:00:00Z', question_ids: ['s1a2'] },
    ]);
    expect(drawQuestions(items, seen, seeded(3)).map((i) => i.id)).toEqual(['s1a1']);
  });

  it('shuffles the order of the slots of a pool', () => {
    const items = pool(8, 2);
    const orders = new Set(
      Array.from({ length: 20 }, (_, seed) =>
        drawQuestions(items, new Map(), seeded(seed + 1))
          .map((i) => i.slot)
          .join(','),
      ),
    );
    expect(orders.size).toBeGreaterThan(1);
  });
});

describe('attemptItems', () => {
  it('returns the drawn questions in the drawn order, without removed ones', () => {
    const items = pool(3, 2);
    expect(attemptItems(items, ['s3a2', 'gone', 's1a1']).map((i) => i.id)).toEqual([
      's3a2',
      's1a1',
    ]);
  });

  it('returns every question for an attempt that recorded no draw', () => {
    expect(attemptItems(legacy, null).map((i) => i.id)).toEqual(['q1', 'q2', 'q3']);
  });
});

describe('poolReport', () => {
  it('accepts an assessment without slots as it is', () => {
    const report = poolReport(legacy, 'quiz');
    expect(report).toMatchObject({ pooled: false, slots: 3, marks: 6, problems: [] });
  });

  it('refuses a pooled quiz slot with one question and warns below three', () => {
    const third = { id: 's1a3', position: 98, marks: 1, slot: 1 };
    const items = [...pool(9, 2), third, { id: 'alone', position: 99, marks: 1 }];
    const report = poolReport(items, 'quiz');
    expect(report.problems).toEqual(['"alone" has 1 question(s); a quiz slot needs at least 2']);
    expect(report.warnings).toHaveLength(8);
  });

  it('lets a question of a small bank come back, so that the quiz still shows 10', () => {
    const items = [...pool(9, 2), { id: 'alone', position: 99, marks: 1 }];
    expect(poolReport(items, 'quiz')).toMatchObject({ slots: 10, problems: [] });
  });

  it('holds a quiz to 10 questions a try, or all it has', () => {
    const shown = (n: number) => `the quiz shows ${n} questions a try; it must show 10`;
    expect(poolReport(pool(8, 2), 'quiz').problems).toEqual([shown(8)]);
    expect(poolReport(pool(11, 1), 'quiz').problems).toEqual([shown(11)]);
    expect(poolReport(pool(4, 1), 'quiz').problems).toEqual([]);
  });

  it('checks a chapter exam: four alternatives for its four attempts, 40 marks', () => {
    const items = Array.from({ length: 20 }, (_, n) =>
      [1, 2, 3, 4].map((k) => ({ id: `e${n}-${k}`, position: n * 4 + k, marks: 2, slot: n + 1 })),
    ).flat();
    expect(poolReport(items, 'chapterExam')).toMatchObject({
      pooled: true,
      marks: 40,
      problems: [],
      warnings: [],
    });
    const two = items.filter((_, i) => i % 4 < 2);
    expect(poolReport(two, 'chapterExam').problems).toHaveLength(20);
    expect(poolReport(two, 'trainingExam').problems).toEqual([]);
  });

  it('refuses uneven marks in a slot', () => {
    const items = [...pool(2, 2), { id: 'odd', position: 9, marks: 5, slot: 2 }];
    expect(poolReport(items, 'chapterExam').problems[0]).toMatch(/slot 2/);
  });
});
