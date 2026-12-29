// The Turnstile pass of one form. While Turnstile is off (no site key or web address), `ready`
// is always true and `token` stays undefined, so every request goes without one.
// A widget that does not load is loaded again by itself a few times, then `failure` offers Retry.
// One that loads and never answers offers it after PASS_TIMEOUT_MS, or after TAP_TIMEOUT_MS once
// Cloudflare has asked the person for a tap: no endless spinner. While that long time runs, the
// widget may hang after the tap, so `slow` offers a fresh one beside it after PASS_TIMEOUT_MS.
// A pass that was not used in PASS_LIFE_MS is thrown away for a new one.
import { AppError, type ErrorCode, type ShownError } from '@ig-skool/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { env } from '@/lib/env';
import { showError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { strings } from '@/strings';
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
  fail: (code: ErrorCode) => void;
  /** Cloudflare asks the person for a tap: this round gets the time a person needs. */
  asksForTap: () => void;
  /** The tap is done: the short time limit counts again, from now. */
  tapped: () => void;
  /** That tap has not come yet, so the caption asks for it. */
  needsTap: boolean;
  /** The tap was asked for a while ago and no pass came: a fresh widget is offered beside it. */
  slow: boolean;
  /** It kept failing or never answered: nothing is loading, and Retry is offered with this. */
  failure: ShownError | null;
  /** A frame inside the page was refused; `address` is a scheme and host only. */
  blocked: (address: string) => void;
  /** Runs with a pass: now, or as soon as the widget has one. The latest call wins. */
  withPass: (run: (token: string | undefined) => void) => void;
  /** A call of `withPass` waits for the widget. */
  waiting: boolean;
}

/** The pause before each round that follows a failed one; after the last, the person decides. */
const ROUND_PAUSES_MS = [3_000, 6_000, 12_000];

/** How long one widget may take before Retry is offered. */
export const PASS_TIMEOUT_MS = 25_000;

/**
 * The same once a tap is asked for. Cloudflare reports a tap that never comes well before this;
 * this limit is for a widget that stops talking.
 */
export const TAP_TIMEOUT_MS = 300_000;

/**
 * Cloudflare takes a pass for 5 minutes. The page says when one expires, but not while the phone
 * holds it still in the background, so the app keeps its own, shorter count.
 */
export const PASS_LIFE_MS = 270_000;

function shownFailure(code: ErrorCode, blockedAddress: string | null): ShownError {
  const words = strings.auth.captcha;
  const message = code === 'network' || code === 'unavailable' ? words.failed : words.stuck;
  const shown = showError(new AppError(code, 'captcha'), { message });
  // Signed out, no log leaves the phone (docs/adr/0105), so the screen names what was refused.
  return blockedAddress ? { ...shown, help: words.blocked(blockedAddress) } : shown;
}

const APP_CAPTCHA = captchaConfig(env.webUrl, env.turnstile?.siteKey ?? null);

/** `config` is for tests and the gallery; the app uses its environment. */
export function useCaptcha(config: CaptchaConfig | null = APP_CAPTCHA): Captcha {
  const stable = config;
  const [token, setTokenState] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [tapRound, setTapRound] = useState<number | null>(null);
  const [slowRound, setSlowRound] = useState<number | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [failure, setFailure] = useState<ShownError | null>(null);
  const blockedAddress = useRef<string | null>(null);
  const failures = useRef(0);
  const nextRound = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queued = useRef<((token: string | undefined) => void) | null>(null);
  const startOver = useCallback(() => {
    if (nextRound.current) clearTimeout(nextRound.current);
    nextRound.current = null;
    failures.current = 0;
    blockedAddress.current = null;
    setFailure(null);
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
  const giveUp = useCallback((code: ErrorCode) => {
    if (nextRound.current) clearTimeout(nextRound.current);
    nextRound.current = null;
    // What waited for a pass is let go, so its button is a button again; nothing typed is lost.
    queued.current = null;
    setWaiting(false);
    setFailure(shownFailure(code, blockedAddress.current));
  }, []);
  const fail = useCallback(
    (code: ErrorCode) => {
      setTokenState(null);
      setTapRound(null);
      if (nextRound.current) return;
      const pause = ROUND_PAUSES_MS[failures.current];
      failures.current += 1;
      if (pause === undefined) return giveUp(code);
      nextRound.current = setTimeout(() => {
        nextRound.current = null;
        setRound((n) => n + 1);
      }, pause);
    },
    [giveUp],
  );
  const asksForTap = useCallback(() => setTapRound(round), [round]);
  const tapped = useCallback(() => setTapRound(null), []);
  const blocked = useCallback((address: string) => {
    blockedAddress.current = address;
    logger.error('captcha.frame_blocked', { where: address });
  }, []);
  const isOn = stable !== null;
  const isWaitingForPass = isOn && token === null && failure === null;
  const needsTap = isWaitingForPass && tapRound === round;
  const limit = needsTap ? TAP_TIMEOUT_MS : PASS_TIMEOUT_MS;
  useEffect(() => {
    if (!isWaitingForPass) return;
    const timer = setTimeout(() => giveUp('captcha_unavailable'), limit);
    return () => clearTimeout(timer);
  }, [isWaitingForPass, round, limit, giveUp]);
  useEffect(() => {
    if (!needsTap) return;
    const timer = setTimeout(() => setSlowRound(round), PASS_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [needsTap, round]);
  useEffect(() => {
    if (token === null) return;
    const timer = setTimeout(renew, PASS_LIFE_MS);
    return () => clearTimeout(timer);
  }, [token, renew]);
  const ready = !stable || token !== null;
  const withPass = (run: (token: string | undefined) => void) => {
    if (ready) return run(stable && token ? token : undefined);
    queued.current = run;
    setWaiting(true);
    if (failure) renew();
  };
  return {
    config: stable,
    token: stable && token ? token : undefined,
    ready,
    round,
    setToken,
    renew,
    fail,
    asksForTap,
    tapped,
    needsTap,
    slow: needsTap && slowRound === round,
    failure,
    blocked,
    withPass,
    waiting,
  };
}
