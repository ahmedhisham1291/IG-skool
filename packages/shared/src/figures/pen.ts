// The pen every drawing uses: it collects lines, outlines, discs and texts into a scene.
import { type Box, crosses, EDGE_MARGIN, overlap, type Segment, textBox } from './boxes.ts';
import { findFraction } from './plain-text.ts';
import {
  type DrawOptions,
  type Point,
  type Scene,
  type SceneItem,
  type TextItem,
  textWidth,
  type Tone,
} from './scene.ts';

const round = (n: number) => Math.round(n * 100) / 100;
const xy = (p: Point) => `${round(p[0])} ${round(p[1])}`;

export interface LineStyle {
  tone?: Tone;
  w?: number;
  dash?: string;
  fill?: Tone;
}
export interface TextStyle {
  size?: number;
  tone?: Tone;
  anchor?: 'start' | 'middle' | 'end';
  weight?: 400 | 500;
  halo?: boolean;
  turn?: number;
  role?: TextItem['role'];
}

/** Collects items; `font` is the label size after the device's setting. */
export class Pen {
  readonly items: SceneItem[] = [];
  readonly font: number;
  readonly o: DrawOptions;
  constructor(o: DrawOptions) {
    this.o = o;
    this.font = Math.round(13 * o.fontScale * 10) / 10;
  }
  path(d: string, s: LineStyle = {}) {
    this.items.push({
      t: 'path',
      d,
      stroke: s.tone ?? 'ink',
      fill: s.fill ?? 'none',
      w: s.w ?? 1.5,
      ...(s.dash ? { dash: s.dash } : {}),
    });
  }
  line(a: Point, b: Point, s?: LineStyle) {
    this.path(`M${xy(a)}L${xy(b)}`, s);
  }
  poly(points: readonly Point[], s?: LineStyle) {
    this.path(`M${points.map(xy).join('L')}`, s);
  }
  shape(points: readonly Point[], s?: LineStyle) {
    this.path(`M${points.map(xy).join('L')}Z`, s);
  }
  rect(x: number, y: number, w: number, h: number, s?: LineStyle) {
    this.shape(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      s,
    );
  }
  disc(p: Point, r: number, s: LineStyle = {}) {
    this.items.push({
      t: 'disc',
      x: round(p[0]),
      y: round(p[1]),
      r: round(r),
      stroke: s.tone ?? 'ink',
      fill: s.fill ?? 'ink',
      w: s.w ?? 1.5,
    });
  }
  /** An arc of a circle; angles in degrees, anticlockwise from the right, as in the books. */
  arc(c: Point, r: number, from: number, to: number, s?: LineStyle, close?: 'pie' | 'chord') {
    const at = (a: number): Point => [
      c[0] + r * Math.cos((a * Math.PI) / 180),
      c[1] - r * Math.sin((a * Math.PI) / 180),
    ];
    const big = Math.abs(to - from) > 180 ? 1 : 0;
    const d = `M${xy(at(from))}A${round(r)} ${round(r)} 0 ${big} ${to > from ? 0 : 1} ${xy(at(to))}`;
    this.path(close === 'pie' ? `${d}L${xy(c)}Z` : close === 'chord' ? `${d}Z` : d, s);
  }
  arrow(a: Point, b: Point, s: LineStyle = {}, size = 7) {
    const q = Math.atan2(b[1] - a[1], b[0] - a[0]);
    this.line(a, b, s);
    const wing = (t: number): Point => [
      b[0] - size * Math.cos(q + t),
      b[1] - size * Math.sin(q + t),
    ];
    this.shape([b, wing(0.42), wing(-0.42)], {
      tone: s.tone ?? 'ink',
      fill: s.tone ?? 'ink',
      w: 0.5,
    });
  }
  /** Text centred on `y`. A fraction such as `3 3/4 m` is stacked, as the books print it. */
  text(p: Point, text: string, s: TextStyle = {}) {
    const f = s.turn ? null : findFraction(text);
    if (!f) {
      this.plain(p, text, s);
      return;
    }
    const size = s.size ?? this.font;
    const small = size * 0.82;
    const [head, tail] = [text.slice(0, f.start), text.slice(f.end)];
    const wide = Math.max(textWidth(f.top, small), textWidth(f.bottom, small)) + 2;
    const total = textWidth(text, size);
    const rest = { ...s, anchor: 'start' as const };
    let x = p[0] - (s.anchor === 'start' ? 0 : s.anchor === 'end' ? total : total / 2);
    if (head) {
      this.plain([x, p[1]], head.trimEnd(), rest);
      x += textWidth(head.trimEnd(), size) + 1;
    }
    this.plain([x + wide / 2, p[1] - small * 0.62], f.top, {
      ...s,
      size: small,
      anchor: 'middle',
    });
    this.plain([x + wide / 2, p[1] + small * 0.66], f.bottom, {
      ...s,
      size: small,
      anchor: 'middle',
    });
    this.line([x, p[1]], [x + wide, p[1]], { tone: s.tone ?? 'ink', w: 1 });
    if (tail) this.plain([x + wide + 2, p[1]], tail, rest);
  }
  private plain(p: Point, text: string, s: TextStyle) {
    this.items.push({
      t: 'text',
      x: round(p[0]),
      y: round(p[1]),
      text,
      size: s.size ?? this.font,
      tone: s.tone ?? 'ink',
      anchor: s.anchor ?? 'middle',
      weight: s.weight ?? 400,
      halo: s.halo ?? false,
      ...(s.role ? { role: s.role } : {}),
      ...(s.turn ? { turn: s.turn } : {}),
      ...(/^[a-z]°?$/.test(text) ? { italic: true } : {}),
    });
  }
  /** The boxes of the texts so far. */
  boxes(): Box[] {
    return this.items.flatMap((i) => (i.t === 'text' && i.text ? [textBox(i)] : []));
  }
  /**
   * A name beside a point, where it is clear of the texts so far, of `lines` and of the edges;
   * `best` is the direction with the most room, in degrees.
   */
  beside(p: Point, text: string, best: number, lines: readonly Segment[] = []) {
    const w = textWidth(text, this.font);
    const [taken, W] = [this.boxes(), this.o.width];
    const mark = { x0: p[0] - 5, x1: p[0] + 5, y0: p[1] - 5, y1: p[1] + 5 };
    let found: { price: number; at: Point } | null = null;
    for (const gap of [6, 11, 18])
      for (let turn = 0; turn <= 180; turn += 22.5)
        for (const d of turn % 180 === 0 ? [best + turn] : [best + turn, best - turn]) {
          const [c, s] = [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];
          const free = p[0] + c * (w / 2 + gap);
          const x = Math.max(w / 2 + EDGE_MARGIN, Math.min(W - w / 2 - EDGE_MARGIN, free));
          const at: Point = [x, p[1] - s * (this.font * 0.5 + gap)];
          const box = textBox({ x, y: at[1], text, size: this.font, anchor: 'middle' });
          const price =
            (overlap(box, mark) ? 500 : 0) +
            taken.filter((b) => overlap(b, box, 4)).length * 200 +
            lines.filter((l) => crosses(l, box, 1)).length * 40 +
            turn / 10 +
            gap / 2 +
            Math.abs(x - free) / 10;
          if (!found || price < found.price) found = { price, at };
        }
    if (found) this.text(found.at, text, { weight: 500, halo: true, role: 'name' });
  }
  scene(height: number, width = this.o.width): Scene {
    // No text is ever cut: the frame grows up or down to hold each one.
    const texts = this.items.flatMap((i) => (i.t === 'text' && !i.turn ? [i] : []));
    const top = Math.floor(Math.min(0, ...texts.map((i) => i.y - i.size * 0.75)));
    const bottom = Math.ceil(Math.max(height, ...texts.map((i) => i.y + i.size * 0.75)));
    return { width: Math.ceil(width), top, height: bottom - top, items: this.items };
  }
}
