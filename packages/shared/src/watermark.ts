// The corner the viewer's name moves to over a lesson video, every 10 seconds, in the phone app
// and the panel's preview. Always a corner, never the middle; never the same corner twice in a
// row, and the next one is drawn at random so a recording cannot predict where the name will be.

export const WATERMARK_CORNERS = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const;
export type WatermarkCorner = (typeof WATERMARK_CORNERS)[number];

/** The name moves to a new corner this often. */
export const WATERMARK_MOVE_MS = 10_000;

/** Lesson videos burn their captions into the bottom tenth of the frame (tooling/lesson-video). */
export const WATERMARK_CAPTION_BAND = 0.1;

/**
 * A corner other than `current`, chosen with `random` (0 to 1) among `allowed`. When `current`
 * is the only one allowed it stays; when none is allowed, every corner is.
 */
export function nextWatermarkCorner(
  current: WatermarkCorner | null,
  random: () => number,
  allowed: readonly WatermarkCorner[] = WATERMARK_CORNERS,
): WatermarkCorner {
  const pool = allowed.length > 0 ? allowed : WATERMARK_CORNERS;
  const others = pool.filter((c) => c !== current);
  const choices = others.length > 0 ? others : pool;
  const index = Math.min(choices.length - 1, Math.floor(Math.max(0, random()) * choices.length));
  return choices[index] ?? 'topLeft';
}
