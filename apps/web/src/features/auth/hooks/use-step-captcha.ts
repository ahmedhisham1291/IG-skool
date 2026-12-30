'use client';

// The Turnstile pass of one request (adr 0026, 0136). While Turnstile is off (no site key) every
// request goes without one. The widget is on the page only while a request waits for its pass
// (docs/adr/0150), so its work never holds up someone who is typing. Where that work does not hold up
// the page (any browser but WebKit, so not on an iPhone), `early` fetches the first pass as the form
// opens, and the press need not wait for it.

import * as React from 'react';

/** How long one widget may take before the button works again, and once a tap is asked for. */
export const PASS_TIMEOUT_MS = 25_000;
export const TAP_TIMEOUT_MS = 300_000;
/** Cloudflare takes a pass for 5 minutes; one kept longer than this is not used. */
export const PASS_LIFE_MS = 270_000;

/** Safari, and every browser of an iPhone: Turnstile stalls the page there while it works. */
const isWebKit = () => 'GestureEvent' in window;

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
  /** The widget is on the page: a call waits for it, or it was loaded early. */
  loading: boolean;
}

export function useStepCaptcha(
  siteKey: string | null,
  { early = false }: { early?: boolean } = {},
): StepCaptcha {
  const [needsTap, setNeedsTap] = React.useState(false);
  const [waiting, setWaiting] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [warming, setWarming] = React.useState(false);
  const queued = React.useRef<((token: string | undefined) => void) | null>(null);
  const kept = React.useRef<{ token: string; at: number } | null>(null);
  React.useEffect(() => {
    if (!early || !siteKey || isWebKit()) return;
    // After the form is drawn and usable.
    const timer = setTimeout(() => setWarming(true), 0);
    return () => clearTimeout(timer);
  }, [early, siteKey]);
  const setToken = React.useCallback((next: string | null) => {
    setNeedsTap(false);
    const run = queued.current;
    // Without a pass the widget tries again by itself, within the time limit below.
    if (!next) return;
    setWarming(false);
    if (!run) {
      kept.current = { token: next, at: Date.now() };
      return;
    }
    queued.current = null;
    setWaiting(false);
    run(next);
  }, []);
  const giveUp = React.useCallback(() => {
    setWarming(false);
    // Loaded early and nobody waits for it: the press tries again.
    if (!queued.current) return;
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
      const pass = kept.current;
      kept.current = null;
      if (pass && Date.now() - pass.at < PASS_LIFE_MS) return run(pass.token);
      queued.current = run;
      setFailed(false);
      setWaiting(true);
    },
    [siteKey],
  );
  const limit = needsTap ? TAP_TIMEOUT_MS : PASS_TIMEOUT_MS;
  React.useEffect(() => {
    if (!waiting && !warming) return;
    const timer = setTimeout(giveUp, limit);
    return () => clearTimeout(timer);
  }, [waiting, warming, limit, giveUp]);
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
    loading: waiting || warming,
  };
}
