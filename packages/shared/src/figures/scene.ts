// What a figure is drawn with: a short list of lines, outlines, discs and texts in points, with
// colour names instead of colours. The phone app and the web panel each turn it into their own SVG
// elements; nothing else knows how a figure looks.

export type Tone =
  | 'ink'
  | 'muted'
  | 'grid'
  | 'axis'
  | 'accent'
  | 'second'
  | 'paper'
  | 'fill1'
  | 'fill2'
  | 'fill3'
  | 'fill4'
  | 'fill5'
  | 'none';

export type Point = readonly [number, number];

export type SceneItem =
  | { t: 'path'; d: string; stroke: Tone; fill: Tone; w: number; dash?: string }
  | { t: 'disc'; x: number; y: number; r: number; stroke: Tone; fill: Tone; w: number }
  | {
      t: 'text';
      x: number;
      y: number;
      text: string;
      size: number;
      tone: Tone;
      anchor: 'start' | 'middle' | 'end';
      weight: 400 | 500;
      halo: boolean;
      turn?: number;
      /** A letter that stands for a number, as the stem's maths shows it. */
      italic?: boolean;
      /** What the text is, for the overlap check: the name of a place or a number on an axis. */
      role?: 'name' | 'tick';
    };
export type TextItem = Extract<SceneItem, { t: 'text' }>;

/** `top` is where the picture starts, 0 or above it (negative) when a text needs the room. */
export interface Scene {
  width: number;
  top: number;
  height: number;
  items: SceneItem[];
}

export interface DrawOptions {
  /** The width of the column, in points. */
  width: number;
  /** The device's text size setting, 1 to 2. */
  fontScale: number;
}

/** A number as the books print it: a real minus sign and no float noise. */
export function num(n: number): string {
  return String(Math.round(n * 1e6) / 1e6).replace('-', '\u2212');
}

// Widths of Inter's letters as a share of the size, a little generous so that text never clips.
export const FRACTION = /(\d+)\/(\d+)/;

export function textWidth(text: string, size: number): number {
  const f = FRACTION.exec(text);
  if (f) {
    const top = Math.max((f[1] ?? '').length, (f[2] ?? '').length) * 0.61 * 0.82 * size + 4;
    return (
      textWidth(text.slice(0, f.index).trimEnd(), size) +
      top +
      textWidth(text.slice(f.index + f[0].length), size)
    );
  }
  let w = 0;
  for (const c of text) {
    if ("il.,:;|'!".includes(c)) w += 0.3;
    else if (' \u00a0ftrjI()[]/'.includes(c)) w += 0.38;
    else if ('mwMW%'.includes(c)) w += 0.92;
    else if (/[A-Z]/.test(c)) w += 0.7;
    else w += 0.61;
  }
  return w * size;
}

const UNIT =
  /(\d) (?=(?:°|%|[mck]?m[²³23]?|k?g|mg|m?l|s|h|min|hours?|minutes?|seconds?|days?|years?|km\/h|m\/s|litres?|dollars?|degrees?|°[CF])(?![\p{L}\d]))/gu;
/** Holds each number to its unit with a space that never breaks (docs/adr/0135, open point 3). */
export const holdUnits = (text: string): string => text.replace(UNIT, '$1\u00a0');

/** Breaks a text into lines no wider than `max`, between words; a unit stays with its number. */
export function wrap(text: string, size: number, max: number): string[] {
  const lines: string[] = [];
  for (const word of holdUnits(text).split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && textWidth(`${last} ${word}`, size) <= max)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}
