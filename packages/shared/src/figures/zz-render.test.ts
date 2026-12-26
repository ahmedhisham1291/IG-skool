import { readFileSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { checkQuestionKeys, authoredQuestionSchema, type PackQuestion } from '../lesson-pack/index.ts';
import { drawFigure, figureSchema, textWidth } from './index.ts';
it('renders', () => {
  const all = JSON.parse(readFileSync('../../docs/question-figures/examples.json', 'utf8')) as Record<string, Record<string, unknown>[]>;
  const out: unknown[] = [];
  const problems: string[] = [];
  const qs: PackQuestion[] = [];
  for (const [kind, list] of Object.entries(all)) for (const d of list) {
    const { ref, figure, solution_figure, figure_check, figure_reads_answer: _r, ...body } = d as Record<string, unknown> & { ref: string };
    const p = authoredQuestionSchema.safeParse(body);
    if (!p.success) problems.push(`${ref}: ${p.error.message}`); else qs.push({ ref, ...p.data });
    const o: Record<string, unknown> = { kind, ref, body };
    for (const [k, fig] of [['figure', figure], ['solution', solution_figure]] as const) {
      if (!fig) continue;
      const f = figureSchema.safeParse(fig);
      if (!f.success) { problems.push(`${ref}.${k}: ${f.error.message}`); continue; }
      o[k] = drawFigure(f.data, { width: 312, fontScale: 1 });
      if (k === 'figure') { o.big = drawFigure(f.data, { width: 312, fontScale: 1.6 }); o.f = f.data; }
      const text = JSON.stringify(o[k]);
      if (text.includes('null,') && /"[xywd]":null/.test(text)) problems.push(`${ref}: NaN`);
    }
    out.push(o); void figure_check;
  }
  problems.push(...checkQuestionKeys(qs));
  const hits: string[] = [];
  for (const o of out as { ref: string }[]) for (const k of ['figure', 'solution', 'big'] as const) for (const p of ((o as unknown as Record<string, ReturnType<typeof drawFigure>>)[k]?.panels ?? [])) {
    const b = p.scene.items.flatMap((i) => { if (i.t !== 'text' || i.turn || !i.text) return []; const w = textWidth(i.text, i.size) * 0.9; const x = i.x - (i.anchor === 'middle' ? w / 2 : i.anchor === 'end' ? w : 0); return [{ s: i.text, x, r: x + w, y: i.y - i.size * 0.36, b: i.y + i.size * 0.36 }]; });
    b.forEach((q, i) => { if (q.x < -2 || q.r > p.scene.width + 2) hits.push(`${o.ref}/${k}: "${q.s}" leaves the frame`); b.slice(i + 1).forEach((t) => { if (q.x < t.r && t.x < q.r && q.y < t.b && t.y < q.b) hits.push(`${o.ref}/${k}: "${q.s}" on "${t.s}"`); }); });
  }
  writeFileSync('/tmp/w251-figures/hits.txt', `OVERLAPS ${hits.length}\n${hits.join('\n')}`);
  writeFileSync('/tmp/w251-figures/scenes.json', JSON.stringify(out));
  expect(problems).toEqual([]);
});
