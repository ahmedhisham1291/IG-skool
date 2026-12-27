// The overlap check (docs/adr/0135, "Legible"): a figure is drawn as wide as on a 360-point phone
// and as on a tablet, at the normal, a middle and a large text size, and no text may lie on another, leave the frame, or, for a
// number on an axis, stand in a drawn line.
import { drawFigure } from './draw/index.ts';
import { crosses, EDGE_MARGIN, overlap, type Segment, textBox } from './boxes.ts';
import type { Scene } from './scene.ts';
import type { DrawnFigure } from './schema/drawn.ts';

/** The column of a question on a 360-point phone. */
export const CHECK_WIDTH = 312;
/** A tablet's column: drawn wider, a figure is only longer lines and more white. */
const WIDEST = 512;
const CHECK_WIDTHS = [CHECK_WIDTH, WIDEST] as const;
export const CHECK_SCALES = [1, 1.3, 1.6] as const;

/**
 * A figure for a column on a screen: always drawn between the widths and the text sizes of the
 * check below, then scaled to the column. So a narrow column never pushes texts together, and the largest
 * device text sizes (above 160%) stay legible; the apps' full-screen picture enlarges it further.
 */
export function fitFigure(f: DrawnFigure, column: number, fontScale: number) {
  const width = Math.min(Math.max(column, CHECK_WIDTH), WIDEST);
  const text = Math.min(Math.max(fontScale, 1), Math.max(...CHECK_SCALES));
  return { ...drawFigure(f, { width, fontScale: text }), scale: Math.min(1, column / width) };
}

/** White between the name of a place and any other text, in points. */
const NAME_GAP = 2;

/** The straight lines of a scene that carry the figure: not the grid, the axes or a white. */
function carried(scene: Scene): Segment[] {
  return scene.items.flatMap((i): Segment[] => {
    if (i.t !== 'path' || i.w < 1.75 || !['second', 'accent'].includes(i.stroke)) return [];
    const points = [...i.d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(
      (m) => [Number(m[1]), Number(m[2])] as const,
    );
    return points.slice(1).map((q, k): Segment => [points[k] ?? q, q]);
  });
}

function sceneProblems(scene: Scene): string[] {
  const out: string[] = [];
  const texts = scene.items.flatMap((i) => (i.t === 'text' ? [{ i, box: textBox(i) }] : []));
  const lines = carried(scene);
  texts.forEach(({ i, box }, k) => {
    // Beside the side edges stands the card's padding; the frame grows up and down for a text.
    const edge = i.role === 'name' ? EDGE_MARGIN - 1 : 0;
    if (box.x0 < edge - 0.5 || box.x1 > scene.width - edge + 0.5)
      out.push(`"${i.text}" runs to the edge`);
    if (i.role === 'tick' && lines.some((l) => crosses(l, box)))
      out.push(`a line runs through the number "${i.text}"`);
    for (const other of texts.slice(k + 1)) {
      const gap = i.role === 'name' || other.i.role === 'name' ? NAME_GAP : 0;
      if (overlap(box, other.box, gap)) out.push(`"${i.text}" lies on "${other.i.text}"`);
    }
  });
  return out;
}

/** Every text that cannot be read, at each width and size; empty when the figure is legible. */
export function layoutProblems(f: DrawnFigure): string[] {
  return CHECK_WIDTHS.flatMap((width) =>
    CHECK_SCALES.flatMap((fontScale) =>
      drawFigure(f, { width, fontScale }).panels.flatMap((p) =>
        sceneProblems(p.scene).map(
          (problem) =>
            `${width} wide at ${fontScale * 100}% text size${p.label ? `, ${p.label}` : ''}: ${problem}`,
        ),
      ),
    ),
  );
}
