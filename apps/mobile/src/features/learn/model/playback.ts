// Rules of the player that need no device: when to ask for new tokens, where to resume, the
// speeds, the captions cycle and where the username floats. Pure, so every case is tested.

/** Ask for new tokens this long before they stop working. */
export const TOKEN_REFRESH_MARGIN_MS = 10 * 60_000;
/** The username moves to a new spot this often. */
export const WATERMARK_MOVE_MS = 10_000;
/** Speeds the player offers, in the order a tap cycles through them. save-progress accepts
 * watched time up to twice real time, so 2 is the fastest. */
export const SPEEDS = [1, 1.25, 1.5, 2, 0.75] as const;
export const MAX_SPEED = 2;

/** Milliseconds until the tokens should be renewed; 0 when that is now. */
export function refreshDelayMs(expiresAt: string, nowMs: number): number {
  const expires = Date.parse(expiresAt);
  if (Number.isNaN(expires)) return 0;
  return Math.max(0, expires - nowMs - TOKEN_REFRESH_MARGIN_MS);
}

export function needsRefresh(expiresAt: string, nowMs: number): boolean {
  return refreshDelayMs(expiresAt, nowMs) === 0;
}

/** Below this the lesson starts from the beginning. */
const RESUME_MIN_S = 5;
/** Close to the end: start again rather than resume on the credits. */
const RESUME_END_GAP_S = 10;
/** Resume a little earlier than the saved point, so the sentence is heard again. */
const RESUME_REWIND_S = 3;

/** Where the player starts: the saved position, a few seconds earlier, or 0. */
export function resumePosition(lastPositionS: number, durationS: number | null): number {
  if (lastPositionS < RESUME_MIN_S) return 0;
  if (durationS !== null && lastPositionS >= durationS - RESUME_END_GAP_S) return 0;
  return Math.max(0, Math.floor(lastPositionS - RESUME_REWIND_S));
}

export function nextSpeed(current: number): number {
  const index = SPEEDS.findIndex((s) => s === current);
  return SPEEDS[(index + 1) % SPEEDS.length] ?? 1;
}

/** "1×", "1.25×". */
export function speedLabel(rate: number): string {
  return `${rate}×`;
}

/** Off, then each track in turn, then off again. Returns the index to select, or null for off. */
export function nextCaption(count: number, current: number | null): number | null {
  if (count === 0) return null;
  if (current === null) return 0;
  return current + 1 < count ? current + 1 : null;
}

export interface Spot {
  /** Share of the room left around the label, from the left and from the top, 0 to 1. */
  x: number;
  y: number;
}

/** Spots inside the frame that avoid the native controls along the bottom edge. */
const SPOTS: readonly Spot[] = [
  { x: 0.06, y: 0.08 },
  { x: 0.62, y: 0.52 },
  { x: 0.3, y: 0.3 },
  { x: 0.66, y: 0.1 },
  { x: 0.08, y: 0.56 },
  { x: 0.44, y: 0.18 },
];

/** Where the username sits after `step` moves. It never stays in the same spot twice. */
export function watermarkSpot(step: number): Spot {
  const i = ((Math.floor(step) % SPOTS.length) + SPOTS.length) % SPOTS.length;
  return SPOTS[i] ?? { x: 0.06, y: 0.08 };
}

/** The lesson videos are 16:9. */
export const VIDEO_ASPECT = 16 / 9;
/** Room kept between the username and the edge of the picture. */
export const WATERMARK_INSET = 8;

export interface Size {
  width: number;
  height: number;
}

export interface Box extends Size {
  left: number;
  top: number;
}

/** The picture inside a box when it is fitted whole (`contentFit="contain"`), bars aside. */
export function pictureBox(frame: Size, aspect: number = VIDEO_ASPECT): Box {
  const width = Math.max(0, frame.width);
  const height = Math.max(0, frame.height);
  if (width === 0 || height === 0) return { left: 0, top: 0, width, height };
  if (width / height > aspect) {
    const w = height * aspect;
    return { left: (width - w) / 2, top: 0, width: w, height };
  }
  const h = width / aspect;
  return { left: 0, top: (height - h) / 2, width, height: h };
}

/**
 * The username's top-left corner after `step` moves. The spot is a share of the room left once
 * the label is placed, so the whole label stays inside the picture whatever its length.
 */
export function watermarkOrigin(
  step: number,
  picture: Box,
  label: Size,
): Pick<Box, 'left' | 'top'> {
  const spot = watermarkSpot(step);
  const roomX = Math.max(0, picture.width - 2 * WATERMARK_INSET - label.width);
  const roomY = Math.max(0, picture.height - 2 * WATERMARK_INSET - label.height);
  return {
    left: picture.left + WATERMARK_INSET + spot.x * roomX,
    top: picture.top + WATERMARK_INSET + spot.y * roomY,
  };
}

/** The widest the label may be: the picture less the inset on both sides. */
export function watermarkMaxWidth(picture: Size): number {
  return Math.max(0, picture.width - 2 * WATERMARK_INSET);
}

export interface SourcePlan {
  /** Seconds to seek to once the new source is ready. */
  seekTo: number;
  /** Start playing once ready. */
  play: boolean;
}

/**
 * What to do when a stream URL arrives. The first one resumes from the saved position and waits
 * for a tap; a renewed one continues from where the player is, playing if it was.
 */
export function planSource(input: {
  first: boolean;
  lastPositionS: number;
  durationS: number | null;
  currentTime: number;
  playing: boolean;
}): SourcePlan {
  if (input.first) {
    return { seekTo: resumePosition(input.lastPositionS, input.durationS), play: false };
  }
  return { seekTo: Math.max(0, input.currentTime), play: input.playing };
}

/** Size and turn of the landscape stage inside a window. */
export function stageFor(width: number, height: number) {
  if (width >= height) return { width, height, left: 0, top: 0, rotate: '0deg' };
  return {
    width: height,
    height: width,
    left: (width - height) / 2,
    top: (height - width) / 2,
    rotate: '90deg',
  };
}
