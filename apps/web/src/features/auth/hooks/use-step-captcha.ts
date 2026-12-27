'use client';

// The Turnstile pass of a code's send or check (adr 0026, 0136). While Turnstile is off (no site key),
// `ready` is always true and `token` stays undefined. Each pass works once: `renew` after a try.

import * as React from 'react';

export interface StepCaptcha {
  siteKey: string | null;
  token: string | undefined;
  ready: boolean;
  round: number;
  setToken: (token: string | null) => void;
  /** Cloudflare asks the person for a tap. */
  asksForTap: () => void;
  /** That tap has not come yet; a pass, a failure or a new round ends it. */
  needsTap: boolean;
  renew: () => void;
  /** Runs with a pass: now, or as soon as the widget has one. The latest call wins. */
  withPass: (run: (token: string | undefined) => void) => void;
  /** A call of `withPass` waits for the widget. */
  waiting: boolean;
}

export function useStepCaptcha(siteKey: string | null): StepCaptcha {
  const [token, setTokenState] = React.useState<string | null>(null);
  const [needsTap, setNeedsTap] = React.useState(false);
  const [waiting, setWaiting] = React.useState(false);
  const queued = React.useRef<((token: string | undefined) => void) | null>(null);
  const [round, setRound] = React.useState(0);
  const renew = React.useCallback(() => {
    if (!siteKey) return;
    setTokenState(null);
    setRound((n) => n + 1);
  }, [siteKey]);
  const setToken = React.useCallback((next: string | null) => {
    setTokenState(next);
    setNeedsTap(false);
    const run = queued.current;
    if (!next || !run) return;
    queued.current = null;
    setWaiting(false);
    run(next);
  }, []);
  const asksForTap = React.useCallback(() => setNeedsTap(true), []);
  const ready = !siteKey || token !== null;
  const withPass = (run: (token: string | undefined) => void) => {
    if (ready) return run(siteKey && token ? token : undefined);
    queued.current = run;
    setWaiting(true);
  };
  return {
    siteKey,
    token: siteKey && token ? token : undefined,
    ready,
    round,
    setToken,
    asksForTap,
    needsTap,
    renew,
    withPass,
    waiting,
  };
}
