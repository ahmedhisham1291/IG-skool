// Where and how big the username sits over the video. It is a deterrent mark, not text to read:
// small, plain and faint (colors.watermark), in a corner of the picture that changes every 10
// seconds (the choice of corner is in packages/shared). Pure functions; the component applies
// them.
import { WATERMARK_CAPTION_BAND, WATERMARK_CORNERS, type WatermarkCorner } from '@ig-skool/shared';
import type { Box, Size } from './playback';

/** The name's size and line on the phone, before the device text size. */
export const WATERMARK_FONT_SIZE = 11;
export const WATERMARK_LINE_HEIGHT = 14;
/** The device text size is followed up to 130%: 14.3 points at most, still a small mark. It
 * never goes below 11 points, where it would stop naming anyone. */
export const WATERMARK_MAX_FONT_SCALE = 1.3;
/** Room between the name and the edges of the picture. */
export const WATERMARK_INSET = 12;
/** Height of the bar of the native player's controls along the bottom (AVKit, Media3). */
export const CONTROLS_BAR = 44;

export function watermarkScale(fontScale: number): number {
  if (!Number.isFinite(fontScale)) return 1;
  return Math.min(WATERMARK_MAX_FONT_SCALE, Math.max(1, fontScale));
}

/** The widest the name may be: the picture less the inset on both sides. */
export function watermarkMaxWidth(picture: Size): number {
  return Math.max(0, picture.width - 2 * WATERMARK_INSET);
}

/** How much to shrink a name whose width at full size is wider than allowed, never below
 * `floor` (the share of the full size that is 11 points). */
export function fitScale(fullWidth: number, maxWidth: number, floor = 0): number {
  if (fullWidth <= 0 || maxWidth <= 0) return 1;
  return Math.max(floor, Math.min(1, maxWidth / fullWidth));
}

/** Room kept under the bottom corners: the burnt-in caption band or the controls, and the inset. */
export function bottomClearance(picture: Size): number {
  return Math.max(WATERMARK_CAPTION_BAND * picture.height, CONTROLS_BAR) + WATERMARK_INSET;
}

/** The name's box in a corner of the picture. A picture too short for both rows keeps the top. */
export function cornerBox(corner: WatermarkCorner, picture: Box, label: Size): Box {
  const left = corner.endsWith('Left')
    ? picture.left + WATERMARK_INSET
    : picture.left + picture.width - WATERMARK_INSET - label.width;
  const top = corner.startsWith('top')
    ? picture.top + WATERMARK_INSET
    : Math.max(
        picture.top + WATERMARK_INSET,
        picture.top + picture.height - bottomClearance(picture) - label.height,
      );
  return { left: Math.max(picture.left, left), top, width: label.width, height: label.height };
}

function overlaps(a: Box, b: Box): boolean {
  return (
    a.left < b.left + b.width &&
    b.left < a.left + a.width &&
    a.top < b.top + b.height &&
    b.top < a.top + a.height
  );
}

/** The corners whose box stays clear of the controls drawn over the picture. */
export function allowedCorners(
  picture: Box,
  label: Size,
  avoid: readonly Box[],
): WatermarkCorner[] {
  return WATERMARK_CORNERS.filter(
    (corner) => !avoid.some((area) => overlaps(cornerBox(corner, picture, label), area)),
  );
}
