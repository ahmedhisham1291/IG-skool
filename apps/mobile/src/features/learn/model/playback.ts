// Rules of the player that need no device: when to ask for new tokens, where to resume, the
// speeds, the captions cycle and where the username floats. Pure, so every case is tested.
import { PLAYBACK_SPEEDS, PLAYBACK_TOKEN_TTL_S } from '@ig-skool/shared';

/** Ask for new tokens this long before they stop working. */
export const TOKEN_REFRESH_MARGIN_MS = 10 * 60_000;

/**
 * Milliseconds until the tokens should be renewed; 0 when that is now. Counted from their arrival,
 * both times by the phone's own clock, which may be hours off the server's (docs/adr/0142).
 */
export function refreshDelayMs(arrivedAtMs: number, nowMs: number): number {
  const lifetimeMs = PLAYBACK_TOKEN_TTL_S * 1000;
  return Math.max(0, arrivedAtMs + lifetimeMs - nowMs - TOKEN_REFRESH_MARGIN_MS);
}

export function needsRefresh(arrivedAtMs: number, nowMs: number): boolean {
  return refreshDelayMs(arrivedAtMs, nowMs) === 0;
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
  // The speeds and their order are the shared watch allowance (docs/adr/0031).
  const index = PLAYBACK_SPEEDS.findIndex((s) => s === current);
  return PLAYBACK_SPEEDS[(index + 1) % PLAYBACK_SPEEDS.length] ?? 1;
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

/** The lesson videos are 16:9. */
export const VIDEO_ASPECT = 16 / 9;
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

export interface SourcePlan {
  /** Seconds to seek to once the new source is ready. */
  seekTo: number;
  /** Start playing once ready. */
  play: boolean;
}

/**
 * What to do when a stream URL arrives. The first one resumes from the saved position and
 * starts by itself unless the kid has gone elsewhere (docs/adr/0151); a renewed one continues from where the player is, playing if it was.
 */
export function planSource(input: {
  first: boolean;
  /** The first stream may start by itself. */
  autoplay: boolean;
  lastPositionS: number;
  durationS: number | null;
  currentTime: number;
  playing: boolean;
}): SourcePlan {
  if (input.first) {
    return { seekTo: resumePosition(input.lastPositionS, input.durationS), play: input.autoplay };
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
