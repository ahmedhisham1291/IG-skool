// The Turnstile pass of one form. While Turnstile is off (no site key or web address), `ready`
// is always true and `token` stays undefined, so every request goes without one.
import { useCallback, useState } from 'react';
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
}

const APP_CAPTCHA = captchaConfig(env.webUrl, env.turnstile?.siteKey ?? null);

/** `config` is for tests and the gallery; the app uses its environment. */
export function useCaptcha(config: CaptchaConfig | null = APP_CAPTCHA): Captcha {
  const stable = config;
  const [token, setTokenState] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const setToken = useCallback((next: string | null) => setTokenState(next), []);
  const renew = useCallback(() => {
    setTokenState(null);
    setRound((n) => n + 1);
  }, []);
  return {
    config: stable,
    token: stable && token ? token : undefined,
    ready: !stable || token !== null,
    round,
    setToken,
    renew,
  };
}
