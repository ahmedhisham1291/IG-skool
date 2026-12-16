// The exam countdown runs on the server's clock. start-attempt returns `server_now`; from then
// the app adds the time that has passed on the device. Two device clocks measure that time: the
// monotonic one (immune to the user changing the time, but it may stop while the phone sleeps)
// and the wall clock (which keeps running while the phone sleeps, but the user or the network
// can move it). The larger of the two is shown, so the timer never shows more time than the
// server will allow.
//
// The wall clock alone never ends an exam (D-21, docs/adr/0100): when the two clocks disagree by
// more than CLOCK_DRIFT_MS, the app asks the server for its time again (on return to the app, and
// before handing in an exam whose time looks up), and hands in by itself only when the server
// says the time is up or cannot be reached.

export interface DeviceTime {
  /** Monotonic milliseconds (performance.now()). */
  mono: number;
  /** Wall-clock milliseconds (Date.now()). */
  wall: number;
}

export interface ServerClock {
  serverAtMs: number;
  at: DeviceTime;
}

/** Ticks of the countdown come from here; tests pass their own. */
export function deviceTime(): DeviceTime {
  const mono = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return { mono, wall: Date.now() };
}

export function syncClock(serverNowIso: string, at: DeviceTime): ServerClock {
  const serverAtMs = Date.parse(serverNowIso);
  if (!Number.isFinite(serverAtMs)) throw new Error('server_now is not a time');
  return { serverAtMs, at };
}

/** The server's time now, as well as the app can know it. */
export function serverNow(clock: ServerClock, now: DeviceTime): number {
  const mono = now.mono - clock.at.mono;
  const wall = now.wall - clock.at.wall;
  return clock.serverAtMs + Math.max(mono, wall, 0);
}

/**
 * A sync taken around one request: the server's time is placed at the middle of the device times
 * before and after, so a slow answer does not move the clock by its whole length.
 */
export function syncAround(
  serverNowIso: string,
  before: DeviceTime,
  after: DeviceTime,
): ServerClock {
  return syncClock(serverNowIso, {
    mono: (before.mono + after.mono) / 2,
    wall: (before.wall + after.wall) / 2,
  });
}

/** The two device clocks may disagree by this much (rounding, scheduling) and still be trusted. */
export const CLOCK_DRIFT_MS = 5_000;

/**
 * Whether the device clocks still agree on the time passed since the sync. They part when the
 * wall clock is moved (by hand or by the network) or when the monotonic one stopped during sleep.
 */
export function clocksAgree(clock: ServerClock, now: DeviceTime): boolean {
  const mono = now.mono - clock.at.mono;
  const wall = now.wall - clock.at.wall;
  return Math.abs(wall - mono) <= CLOCK_DRIFT_MS;
}

/** Milliseconds left before the deadline; negative once it has passed. */
export function timeLeftMs(deadlineIso: string, clock: ServerClock, now: DeviceTime): number {
  return Date.parse(deadlineIso) - serverNow(clock, now);
}

/** The last minute turns the timer arc from sky to danger. */
export const LAST_MINUTE_MS = 60_000;

export function timerTone(leftMs: number): 'sky' | 'danger' {
  return leftMs <= LAST_MINUTE_MS ? 'danger' : 'sky';
}

/** Share of the time limit still left, 0 to 1: the arc empties as time runs. */
export function timeLeftShare(leftMs: number, totalMs: number): number {
  if (totalMs <= 0) return 0;
  return Math.min(1, Math.max(0, leftMs / totalMs));
}

/** "12:05", or "1:02:05" past an hour. Seconds round up, so 0:00 means time is up. */
export function formatClock(leftMs: number): string {
  const total = Math.max(0, Math.ceil(leftMs / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Whole minutes for a time limit: "20 minutes". */
export function minutesOf(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60));
}
