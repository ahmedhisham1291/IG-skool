// Time that has passed on this phone, without trusting its date and time: many phones are set an
// hour or so off by hand, and their clock can be moved while the app runs (docs/adr/0142).

export interface DeviceTime {
  /** Monotonic milliseconds (performance.now()). */
  mono: number;
  /** Wall-clock milliseconds (Date.now()). */
  wall: number;
}

export function deviceTime(): DeviceTime {
  const mono = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return { mono, wall: Date.now() };
}

/**
 * Milliseconds passed since `at`. The monotonic clock cannot be moved but may stop while the phone
 * sleeps; the wall clock runs on but may be moved. The larger one counts, so something with a
 * time limit is never shown for longer than it lives.
 */
export function elapsedMs(at: DeviceTime, now: DeviceTime): number {
  return Math.max(now.mono - at.mono, now.wall - at.wall, 0);
}
