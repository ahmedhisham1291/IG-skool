// WCAG contrast of a colour laid over a picture, for the watermark's tests and gallery.

type Rgb = readonly [number, number, number];

/** `#RRGGBB` or `rgba(r,g,b,a)` over an opaque `#RRGGBB`. */
export function composite(color: string, under: string): Rgb {
  const base = hex(under);
  const rgba = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(color.replace(/\s/g, ''));
  if (!rgba) return hex(color);
  const a = Number(rgba[4]);
  return [0, 1, 2].map((i) => a * Number(rgba[i + 1]) + (1 - a) * base[i]!) as unknown as Rgb;
}

function hex(color: string): Rgb {
  const h = color.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as Rgb;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast of `color` drawn over `under`, 1 to 21. */
export function contrastOver(color: string, under: string): number {
  const top = luminance(composite(color, under));
  const bottom = luminance(hex(under));
  return (Math.max(top, bottom) + 0.05) / (Math.min(top, bottom) + 0.05);
}
