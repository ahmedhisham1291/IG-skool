// The sample questions that both apps' galleries draw (figureSamples.generated.json, one copy in each): one worked
// example of each of the 24 kinds and one with panels, in the drawn form a phone gets. After a change
// to the examples or the drawn form, write the file anew with `pnpm vitest run samples -u`.
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { goodPack, RAW } from '../../test/figures.ts';
import { attemptQuestion } from '../api/attempts.ts';
import { repeatable } from './compile/index.ts';
import { readDrawnFigure } from './client.ts';
import { fitFigure } from './layout.ts';
import { legibleFigure } from './pack-fields.ts';
import { singleFigureSchema } from './schema/index.ts';

const APPS = '../../../../apps';
const COPIES = [
  `${APPS}/mobile/src/features/assessments/screens/figureSamples.generated.json`,
  `${APPS}/web/src/ui/gallery/figureSamples.generated.json`,
];

const kinds = singleFigureSchema.options.map((o) => o.shape.kind.value);
const kindOf = (q: (typeof RAW)[number]) => (q.figure as { kind?: string } | undefined)?.kind;

const samples = () => {
  const chosen = kinds.map((kind) => {
    const found = RAW.find((q) => kindOf(q) === kind);
    if (!found) throw new Error(`No example of ${kind}`);
    return found;
  });
  const panels = RAW.find((q) => 'panels' in ((q.figure ?? {}) as object));
  const { questions } = goodPack(panels ? [...chosen, panels] : chosen);
  return questions.map((q, i) => ({
    kind: kinds[i] ?? 'panels',
    question: {
      question_id: `00000000-0000-4000-8000-${String(135_000 + i).padStart(12, '0')}`,
      position: i + 1,
      type: q.type,
      stem_md: q.stem_md,
      options: q.type === 'mcq' ? q.options : null,
      marks: q.marks,
      calculator: q.calculator,
      image_path: null,
      image_url: null,
      image_expires_at: null,
      figure: q.figure && legibleFigure(q.figure, repeatable()),
    },
    solution_md: q.solution_md,
    solution_figure: q.solution_figure ? legibleFigure(q.solution_figure, repeatable()) : null,
  }));
};

describe('the sample figures of the galleries', () => {
  it('are the worked examples, as a phone gets them', async () => {
    const all = samples();
    expect(all).toHaveLength(25);
    for (const s of all) {
      expect(attemptQuestion.parse(s.question)).toEqual(s.question);
      expect(readDrawnFigure(s.question.figure)).not.toBeNull();
    }
    const lines = all.map((s) => JSON.stringify(s)).join(',\n');
    for (const copy of COPIES) await expect(`[\n${lines}\n]\n`).toMatchFileSnapshot(copy);
  });
});

describe('an app that is older than the server', () => {
  const [sample] = samples();
  if (!sample) throw new Error('no sample');

  it('from before figures opens an attempt that carries one, and leaves it out', () => {
    // What the apps before W352 read: the same schema without the field.
    const before = z.object(attemptQuestion.omit({ figure: true }).shape);
    const { figure, ...rest } = sample.question;
    expect(figure).toBeDefined();
    expect(before.parse(sample.question)).toEqual(rest);
  });
  it('reads a newer figure, or a newer version, as one it cannot draw, and the question stays', () => {
    for (const figure of [
      { v: 1, figure: { kind: 'hologram', size: 3 } },
      { v: 2, figure: { kind: 'bricks', rows: [[null], ['2', '5']] } },
    ]) {
      const read = attemptQuestion.parse({ ...sample.question, figure });
      expect(read.figure).toEqual({ unknown: true });
      expect(read.stem_md).toBe(sample.question.stem_md);
    }
  });
});

describe('fitFigure', () => {
  const figure = readDrawnFigure(samples()[0]?.question.figure);
  if (!figure) throw new Error('no sample');
  const width = (column: number, fontScale = 1) => {
    const { panels, scale } = fitFigure(figure, column, fontScale);
    return { width: panels[0]?.scene.width, scale };
  };

  it('draws a phone column as the check does, and scales a narrower one down', () => {
    expect(width(312)).toEqual({ width: 312, scale: 1 });
    expect(width(288)).toEqual({ width: 312, scale: 288 / 312 });
  });
  it('stops growing at a tablet column', () => {
    expect(width(900)).toEqual({ width: 512, scale: 1 });
  });
  it('keeps the text to the sizes the check has seen', () => {
    expect(fitFigure(figure, 312, 2)).toEqual(fitFigure(figure, 312, 1.6));
    expect(fitFigure(figure, 312, 0.8)).toEqual(fitFigure(figure, 312, 1));
  });
});
