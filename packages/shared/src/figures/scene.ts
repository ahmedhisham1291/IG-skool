// What a figure is drawn with: a short list of lines, outlines, discs and texts in points, with
// colour names instead of colours. The phone app and the web panel each turn it into their own SVG
// elements; nothing else knows how a figure looks.

export type Tone =
  | 'ink' | 'muted' | 'grid' | 'axis' | 'accent' | 'second' | 'paper'
  | 'fill1' | 'fill2' | 'fill3' | 'fill4' | 'fill5' | 'none';

export type Point = readonly [number, number];

export type SceneItem =
  | { t: 'path'; d: string; stroke: Tone; fill: Tone; w: number; dash?: string }
  | { t: 'disc'; x: number; y: number; r: number; stroke: Tone; fill: Tone; w: number }
  | {
      t: 'text'; x: number; y: number; text: string; size: number; tone: Tone;
      anchor: 'start' | 'middle' | 'end'; weight: 400 | 500; halo: boolean; turn?: number;
      /** A letter that stands for a number, as the stem's maths shows it. */
      italic?: boolean;
    };

/** `top` is where the picture starts, 0 or above it (negative) when a text needs the room. */
export interface Scene { width: number; top: number; height: number; items: SceneItem[] }

export interface DrawOptions {
  /** The width of the column, in points. */
  width: number;
  /** The device's text size setting, 1 to 2. */
  fontScale: number;
}

const round = (n: number) => Math.round(n * 100) / 100;
const xy = (p: Point) => `${round(p[0])} ${round(p[1])}`;

/** A number as the books print it: a real minus sign and no float noise. */
export function num(n: number): string {
  return String(Math.round(n * 1e6) / 1e6).replace('-', '\u2212');
}

// Widths of Inter's letters as a share of the size, a little generous so that text never clips.
const FRACTION = /(\d+)\/(\d+)/;

export function textWidth(text: string, size: number): number {
  const f = FRACTION.exec(text);
  if (f) {
    const top = Math.max((f[1] ?? '').length, (f[2] ?? '').length) * 0.61 * 0.82 * size + 4;
    return textWidth(text.slice(0, f.index).trimEnd(), size) + top + textWidth(text.slice(f.index + f[0].length), size);
  }
  let w = 0;
  for (const c of text) {
    if ("il.,:;|'!".includes(c)) w += 0.3;
    else if (' ftrjI()[]/'.includes(c)) w += 0.38;
    else if ('mwMW%'.includes(c)) w += 0.92;
    else if (/[A-Z]/.test(c)) w += 0.7;
    else w += 0.61;
  }
  return w * size;
}

/** Breaks a text into lines no wider than `max`, between words. */
export function wrap(text: string, size: number, max: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && textWidth(`${last} ${word}`, size) <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

export interface LineStyle { tone?: Tone; w?: number; dash?: string; fill?: Tone }
export interface TextStyle {
  size?: number; tone?: Tone; anchor?: 'start' | 'middle' | 'end';
  weight?: 400 | 500; halo?: boolean; turn?: number;
}

/** Collects items; `font` is the label size after the device's setting. */
export class Pen {
  readonly items: SceneItem[] = [];
  readonly font: number;
  constructor(readonly o: DrawOptions) {
    this.font = Math.round(13 * o.fontScale * 10) / 10;
  }
  path(d: string, s: LineStyle = {}) {
    this.items.push({ t: 'path', d, stroke: s.tone ?? 'ink', fill: s.fill ?? 'none', w: s.w ?? 1.5, ...(s.dash ? { dash: s.dash } : {}) });
  }
  line(a: Point, b: Point, s?: LineStyle) { this.path(`M${xy(a)}L${xy(b)}`, s); }
  poly(points: readonly Point[], s?: LineStyle) { this.path(`M${points.map(xy).join('L')}`, s); }
  shape(points: readonly Point[], s?: LineStyle) { this.path(`M${points.map(xy).join('L')}Z`, s); }
  rect(x: number, y: number, w: number, h: number, s?: LineStyle) {
    this.shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], s);
  }
  disc(p: Point, r: number, s: LineStyle = {}) {
    this.items.push({ t: 'disc', x: round(p[0]), y: round(p[1]), r: round(r), stroke: s.tone ?? 'ink', fill: s.fill ?? 'ink', w: s.w ?? 1.5 });
  }
  /** An arc of a circle; angles in degrees, anticlockwise from the right, as in the books. */
  arc(c: Point, r: number, from: number, to: number, s?: LineStyle, close?: 'pie' | 'chord') {
    const at = (a: number): Point => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];
    const big = Math.abs(to - from) > 180 ? 1 : 0;
    const d = `M${xy(at(from))}A${round(r)} ${round(r)} 0 ${big} ${to > from ? 0 : 1} ${xy(at(to))}`;
    this.path(close === 'pie' ? `${d}L${xy(c)}Z` : close === 'chord' ? `${d}Z` : d, s);
  }
  arrow(a: Point, b: Point, s: LineStyle = {}, size = 7) {
    const q = Math.atan2(b[1] - a[1], b[0] - a[0]);
    this.line(a, b, s);
    const wing = (t: number): Point => [b[0] - size * Math.cos(q + t), b[1] - size * Math.sin(q + t)];
    this.shape([b, wing(0.42), wing(-0.42)], { tone: s.tone ?? 'ink', fill: s.tone ?? 'ink', w: 0.5 });
  }
  /** Text centred on `y`. A fraction such as `3 3/4 m` is stacked, as the books print it. */
  text(p: Point, text: string, s: TextStyle = {}) {
    const f = s.turn ? null : FRACTION.exec(text);
    if (!f) { this.plain(p, text, s); return; }
    const size = s.size ?? this.font;
    const small = size * 0.82;
    const [head, tail] = [text.slice(0, f.index), text.slice(f.index + f[0].length)];
    const wide = Math.max(textWidth(f[1] ?? '', small), textWidth(f[2] ?? '', small)) + 2;
    const total = textWidth(text, size);
    const rest = { ...s, anchor: 'start' as const };
    let x = p[0] - (s.anchor === 'start' ? 0 : s.anchor === 'end' ? total : total / 2);
    if (head) { this.plain([x, p[1]], head.trimEnd(), rest); x += textWidth(head.trimEnd(), size) + 1; }
    this.plain([x + wide / 2, p[1] - small * 0.62], f[1] ?? '', { ...s, size: small, anchor: 'middle' });
    this.plain([x + wide / 2, p[1] + small * 0.66], f[2] ?? '', { ...s, size: small, anchor: 'middle' });
    this.line([x, p[1]], [x + wide, p[1]], { tone: s.tone ?? 'ink', w: 1 });
    if (tail) this.plain([x + wide + 2, p[1]], tail, rest);
  }
  private plain(p: Point, text: string, s: TextStyle) {
    this.items.push({
      t: 'text', x: round(p[0]), y: round(p[1]), text, size: s.size ?? this.font, tone: s.tone ?? 'ink',
      anchor: s.anchor ?? 'middle', weight: s.weight ?? 400, halo: s.halo ?? false,
      ...(s.turn ? { turn: s.turn } : {}), ...(/^[a-z]°?$/.test(text) ? { italic: true } : {}),
    });
  }
  /** A name beside a point, in the direction with the most room. */
  beside(p: Point, text: string, direction: number, gap = 7) {
    const [c, s] = [Math.cos((direction * Math.PI) / 180), Math.sin((direction * Math.PI) / 180)];
    const w = textWidth(text, this.font);
    const x = p[0] + c * (w / 2 + gap);
    this.text([Math.max(w / 2 + 1, Math.min(this.o.width - w / 2 - 1, x)), p[1] - s * (this.font * 0.5 + gap)], text, { weight: 500, halo: true });
  }
  scene(height: number, width = this.o.width): Scene {
    // No text is ever cut: the frame grows up or down to hold each one.
    const texts = this.items.flatMap((i) => (i.t === 'text' && !i.turn ? [i] : []));
    const top = Math.floor(Math.min(0, ...texts.map((i) => i.y - i.size * 0.75)));
    const bottom = Math.ceil(Math.max(height, ...texts.map((i) => i.y + i.size * 0.75)));
    return { width: Math.ceil(width), top, height: bottom - top, items: this.items };
  }
}
