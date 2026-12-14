// The colour of the username over the video. White drawn with a "difference" blend turns into the
// opposite of the picture under it: black over white, white over black, yellow over blue. Pure
// functions here; the component only applies them.

export type Rgb = readonly [number, number, number];

/** What is known about the picture under the name when the platform cannot blend. */
export type PictureTone = 'dark' | 'light';

/** The label follows the device text size between these, so it never shrinks below the label
 * style nor grows over the lesson. */
export const WATERMARK_MIN_FONT_SCALE = 1;
export const WATERMARK_MAX_FONT_SCALE = 1.5;
/** Room around the text for the hairline ring, on each side. */
export const WATERMARK_PAD = 2;
/** The ring: the outer half of a 2-point stroke, so 1 point outside each letter. */
export const WATERMARK_RING_STROKE = 2;

export function hexToRgb(hex: string): Rgb {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as Rgb;
}

export function rgbToHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0').toUpperCase()).join('')}`;
}

/** The CSS and Core Animation "difference" blend of an opaque source over a backdrop. */
export function difference(source: Rgb, backdrop: Rgb): Rgb {
  return [
    Math.abs(source[0] - backdrop[0]),
    Math.abs(source[1] - backdrop[1]),
    Math.abs(source[2] - backdrop[2]),
  ];
}

/** The name's colour over a picture: white, blended by difference, is the picture's inverse. */
export function invertedName(picture: Rgb): Rgb {
  return difference([255, 255, 255], picture);
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(rgb: Rgb): number {
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Whether the platform blends a view with the video under it. React Native's `mixBlendMode`
 * needs Android 10 (API 29); iOS and the web blend.
 */
export function canBlend(os: string, version: number | string): boolean {
  if (os === 'android') return Number(version) >= 29;
  return os === 'ios' || os === 'web';
}

/**
 * The fallback where nothing blends: the opposite of what is known to be under the name. Before
 * the first frame the player is dark; the lesson videos are drawn on light paper.
 */
export function fallbackTone(picture: PictureTone): 'onInk' | 'ink' {
  return picture === 'dark' ? 'onInk' : 'ink';
}

/** The label's size: the label style times the device text size, within the bounds above. */
export function watermarkFontSize(base: number, fontScale: number): number {
  const scale = Math.min(
    WATERMARK_MAX_FONT_SCALE,
    Math.max(WATERMARK_MIN_FONT_SCALE, Number.isFinite(fontScale) ? fontScale : 1),
  );
  return base * scale;
}

/** How much to shrink a name whose natural width (ring room included) is wider than allowed. */
export function fitScale(naturalWidth: number, maxWidth: number): number {
  const total = naturalWidth + 2 * WATERMARK_PAD;
  if (total <= 0 || maxWidth <= 0) return 1;
  return Math.min(1, maxWidth / total);
}
