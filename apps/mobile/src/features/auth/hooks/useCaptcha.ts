// The Turnstile pass of one form. While Turnstile is off (no site key or web address), `ready`
// is always true and `token` stays undefined, so every request goes without one.
// A widget that does not load is loaded again by itself a few times, then `failed` offers Retry.
import { useCallback, useEffect, useRef, useState } from 'react';
import { env } from '@/lib/env';
import { captchaConfig, type CaptchaConfig } from '../model/captcha';

export interface Captcha {
  config: CaptchaConfig | null;
  /** The pass to send now, or undefined. */
  token: string | undefined;
  /** A request may go: Turnstile is off, or a pass is waiting. */
  ready: boolean;
  /** Changes after each `renew`, to load a fresh widget (each pass works once). */
  round: number;
  setToken: (token: string | null) => void;
  /** A fresh widget, after a pass was used or for Retry. */
  renew: () => void;
  /** The widget did not load or did not work: another round follows after a pause. */
  fail: () => void;
  /** It kept failing: nothing is loading, and Retry is offered. */
  failed: boolean;
  /** Runs with a pass: now, or as soon as the widget has one. The latest call wins. */
  withPass: (run: (token: string | undefined) => void) => void;
  /** A call of `withPass` waits for the widget. */
  waiting: boolean;
}

/** The pause before each round that follows a failed one; after the last, the person decides. */
const ROUND_PAUSES_MS = [3_000, 6_000, 12_000];

const APP_CAPTCHA = captchaConfig(env.webUrl, env.turnstile?.siteKey ?? null);

/** `config` is for tests and the gallery; the app uses its environment. */
export function useCaptcha(config: CaptchaConfig | null = APP_CAPTCHA): Captcha {
  const stable = config;
  const [token, setTokenState] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const failures = useRef(0);
  const nextRound = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queued = useRef<((token: string | undefined) => void) | null>(null);
  const startOver = useCallback(() => {
    if (nextRound.current) clearTimeout(nextRound.current);
    nextRound.current = null;
    failures.current = 0;
    setFailed(false);
  }, []);
  useEffect(() => startOver, [startOver]);
  const setToken = useCallback(
    (next: string | null) => {
      setTokenState(next);
      if (next) startOver();
      const run = queued.current;
      if (!next || !run) return;
      queued.current = null;
      setWaiting(false);
      run(next);
    },
    [startOver],
  );
  const renew = useCallback(() => {
    startOver();
    setTokenState(null);
    setRound((n) => n + 1);
  }, [startOver]);
  const fail = useCallback(() => {
    setTokenState(null);
    if (nextRound.current) return;
    const pause = ROUND_PAUSES_MS[failures.current];
    failures.current += 1;
    if (pause === undefined) {
      // What waited for a pass is let go, so its button is a button again; nothing typed is lost.
      queued.current = null;
      setWaiting(false);
      setFailed(true);
      return;
    }
    nextRound.current = setTimeout(() => {
      nextRound.current = null;
      setRound((n) => n + 1);
    }, pause);
  }, []);
  const ready = !stable || token !== null;
  const withPass = (run: (token: string | undefined) => void) => {
    if (ready) return run(stable && token ? token : undefined);
    queued.current = run;
    setWaiting(true);
    if (failed) renew();
  };
  return {
    config: stable,
    token: stable && token ? token : undefined,
    ready,
    round,
    setToken,
    renew,
    fail,
    failed,
    withPass,
    waiting,
  };
}
