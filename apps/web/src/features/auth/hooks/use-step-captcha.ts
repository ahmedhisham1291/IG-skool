'use client';

// The Turnstile pass of one request (adr 0026, 0136). While Turnstile is off (no site key) every
// request goes without one. The widget is on the page only while a request waits for its pass
// (docs/adr/0150), so its work never holds up someone who is typing. Each pass is used at once.

import * as React from 'react';

/** How long one widget may take before the button works again, and once a tap is asked for. */
export const PASS_TIMEOUT_MS = 25_000;
export const TAP_TIMEOUT_MS = 300_000;

export interface StepCaptcha {
  siteKey: string | null;
  setToken: (token: string | null) => void;
  /** Cloudflare asks the person for a tap. */
  asksForTap: () => void;
  /** The tap is done: the short time limit counts again. */
  tapped: () => void;
  /** That tap has not come yet; a pass, a failure or the tap ends it. */
  needsTap: boolean;
  /** The widget did not load. */
  giveUp: () => void;
  /** It did not load or did not answer; the next `withPass` tries again. */
  failed: boolean;
  /** Runs with a pass: at once while Turnstile is off, or as soon as the widget has one. */
  withPass: (run: (token: string | undefined) => void) => void;
  /** A call of `withPass` waits for the widget. */
  waiting: boolean;
}

export function useStepCaptcha(siteKey: string | null): StepCaptcha {
  const [needsTap, setNeedsTap] = React.useState(false);
  const [waiting, setWaiting] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const queued = React.useRef<((token: string | undefined) => void) | null>(null);
  const setToken = React.useCallback((next: string | null) => {
    setNeedsTap(false);
    const run = queued.current;
    // Without a pass the widget tries again by itself, within the time limit below.
    if (!next || !run) return;
    queued.current = null;
    setWaiting(false);
    run(next);
  }, []);
  const giveUp = React.useCallback(() => {
    queued.current = null;
    setWaiting(false);
    setNeedsTap(false);
    setFailed(true);
  }, []);
  const asksForTap = React.useCallback(() => setNeedsTap(true), []);
  const tapped = React.useCallback(() => setNeedsTap(false), []);
  const withPass = React.useCallback(
    (run: (token: string | undefined) => void) => {
      if (!siteKey) return run(undefined);
      queued.current = run;
      setFailed(false);
      setWaiting(true);
    },
    [siteKey],
  );
  const limit = needsTap ? TAP_TIMEOUT_MS : PASS_TIMEOUT_MS;
  React.useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(giveUp, limit);
    return () => clearTimeout(timer);
  }, [waiting, limit, giveUp]);
  return {
    siteKey,
    setToken,
    asksForTap,
    tapped,
    needsTap,
    giveUp,
    failed,
    withPass,
    waiting,
  };
}
