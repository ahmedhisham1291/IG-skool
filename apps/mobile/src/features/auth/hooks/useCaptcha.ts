// The Turnstile pass of one form. While Turnstile is off (no site key or web address), `ready`
// is always true and `token` stays undefined, so every request goes without one.
import { useCallback, useRef, useState } from 'react';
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
  renew: () => void;
  /** Runs with a pass: now, or as soon as the widget has one. The latest call wins. */
  withPass: (run: (token: string | undefined) => void) => void;
  /** A call of `withPass` waits for the widget. */
  waiting: boolean;
}

const APP_CAPTCHA = captchaConfig(env.webUrl, env.turnstile?.siteKey ?? null);

/** `config` is for tests and the gallery; the app uses its environment. */
export function useCaptcha(config: CaptchaConfig | null = APP_CAPTCHA): Captcha {
  const stable = config;
  const [token, setTokenState] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const queued = useRef<((token: string | undefined) => void) | null>(null);
  const setToken = useCallback((next: string | null) => {
    setTokenState(next);
    const run = queued.current;
    if (!next || !run) return;
    queued.current = null;
    setWaiting(false);
    run(next);
  }, []);
  const renew = useCallback(() => {
    setTokenState(null);
    setRound((n) => n + 1);
  }, []);
  const ready = !stable || token !== null;
  const withPass = (run: (token: string | undefined) => void) => {
    if (ready) return run(stable && token ? token : undefined);
    queued.current = run;
    setWaiting(true);
  };
  return {
    config: stable,
    token: stable && token ? token : undefined,
    ready,
    round,
    setToken,
    renew,
    withPass,
    waiting,
  };
}
