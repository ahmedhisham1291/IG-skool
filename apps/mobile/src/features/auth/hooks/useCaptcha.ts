// The Turnstile pass of one form. While Turnstile is off (no site key or web address), every
// request goes without one. The widget loads only when a request asks for a pass (`withPass`), so
// nobody waits for it, or sees it, while filling in a form (docs/adr/0150). `useEarlyPass` fetches the
// first pass out of sight as a screen opens, so that the press need not wait for it; when that fails
// nobody is told, and the press fetches one as usual.
// A widget that does not load is loaded again by itself a few times, then `failure` offers Retry.
// One that loads and never answers offers it after PASS_TIMEOUT_MS, or after TAP_TIMEOUT_MS once
// Cloudflare has asked the person for a tap: no endless spinner. While that long time runs, the
// widget may hang after the tap, so `slow` offers a fresh one beside it after PASS_TIMEOUT_MS.
// A pass that Retry fetched and nobody used in PASS_LIFE_MS is thrown away.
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
  /** Changes with each fresh widget (each pass works once). */
  round: number;
  /** A pass is being fetched, so the widget is loaded. */
  loading: boolean;
  setToken: (token: string | null) => void;
  /** The pass was used: it is dropped, and no widget loads until the next request asks. */
  renew: () => void;
  /** Retry: a fresh widget now. */
  reload: () => void;
  /** Forgets a request that still waits for its pass; a pass at hand or on its way is kept. */
  cancel: () => void;
  /** Fetches a pass nobody waits for yet, if none is at hand. */
  warm: () => void;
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
  /** Cloudflare's number for the check that is about to fail. */
  because: (reason: string) => void;
  /** Runs with a pass: now, or as soon as the widget has one. The latest call wins. */
  withPass: (run: (token: string | undefined) => void) => void;
  /** A call of `withPass` waits for the widget. */
  waiting: boolean;
}

/** The pause before each round that follows a failed one; after the last, the person decides. */
const ROUND_PAUSES_MS = [1_000, 2_000, 4_000];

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

function shownFailure(
  code: ErrorCode,
  blockedAddress: string | null,
  reason: string | null,
): ShownError {
  const words = strings.auth.captcha;
  const message = code === 'network' || code === 'unavailable' ? words.failed : words.stuck;
  const shown = showError(new AppError(code, 'captcha'), { message });
  // Signed out, no log leaves the phone (docs/adr/0105), so the screen names what was refused.
  if (blockedAddress) return { ...shown, help: words.blocked(blockedAddress) };
  return reason ? { ...shown, help: words.reason(reason) } : shown;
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
  const [wanted, setWanted] = useState(false);
  const [failure, setFailure] = useState<ShownError | null>(null);
  const blockedAddress = useRef<string | null>(null);
  const reason = useRef<string | null>(null);
  const failures = useRef(0);
  /** The widget was loaded ahead: its failure is nobody's yet. */
  const early = useRef(false);
  const nextRound = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queued = useRef<((token: string | undefined) => void) | null>(null);
  const startOver = useCallback(() => {
    if (nextRound.current) clearTimeout(nextRound.current);
    nextRound.current = null;
    failures.current = 0;
    blockedAddress.current = null;
    reason.current = null;
    setFailure(null);
  }, []);
  useEffect(() => startOver, [startOver]);
  const setToken = useCallback(
    (next: string | null) => {
      if (next) startOver();
      const run = queued.current;
      if (!next || !run) return setTokenState(next);
      // Used at once, so it is never kept for a second request.
      setWanted(false);
      queued.current = null;
      setWaiting(false);
      run(next);
    },
    [startOver],
  );
  const load = useCallback(() => {
    startOver();
    setTokenState(null);
    setWanted(true);
    setRound((n) => n + 1);
  }, [startOver]);
  const reload = useCallback(() => {
    early.current = false;
    load();
  }, [load]);
  const warm = useCallback(() => {
    if (!stable || queued.current) return;
    early.current = true;
    load();
  }, [stable, load]);
  const renew = useCallback(() => {
    setTokenState(null);
    // Another request may wait for a pass of its own already: its widget goes on.
    if (!queued.current) setWanted(false);
  }, []);
  const cancel = useCallback(() => {
    queued.current = null;
    setWaiting(false);
    setFailure(null);
    // The widget goes on for the next press, and nobody waits for it now.
    early.current = true;
  }, []);
  const giveUp = useCallback((code: ErrorCode) => {
    if (nextRound.current) clearTimeout(nextRound.current);
    nextRound.current = null;
    // What waited for a pass is let go, so its button is a button again; nothing typed is lost.
    queued.current = null;
    setWaiting(false);
    if (early.current) return setWanted(false);
    setFailure(shownFailure(code, blockedAddress.current, reason.current));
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
  const because = useCallback((code: string) => {
    reason.current = code;
    logger.error('captcha.refused', { reason: code });
  }, []);
  const isOn = stable !== null;
  const isWaitingForPass = isOn && wanted && token === null && failure === null;
  const needsTap = isWaitingForPass && tapRound === round;
  const limit = needsTap ? TAP_TIMEOUT_MS : PASS_TIMEOUT_MS;
  useEffect(() => {
    if (!isWaitingForPass) return;
    const timer = setTimeout(() => giveUp('captcha_unavailable'), limit);
    return () => clearTimeout(timer);
    // `waiting`: the time counts again from the press for a widget loaded ahead.
  }, [isWaitingForPass, round, limit, waiting, giveUp]);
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
    if (!stable) return run(undefined);
    if (token) {
      setTokenState(null);
      setWanted(false);
      return run(token);
    }
    queued.current = run;
    early.current = false;
    setWaiting(true);
    // Between two rounds nothing loads: the press does not sit out that pause.
    if (!wanted || failure || nextRound.current) reload();
  };
  return {
    config: stable,
    token: stable && token ? token : undefined,
    ready,
    round,
    loading: isWaitingForPass,
    setToken,
    renew,
    reload,
    cancel,
    warm,
    fail,
    asksForTap,
    tapped,
    needsTap,
    slow: needsTap && slowRound === round,
    failure,
    blocked,
    because,
    withPass,
    waiting,
  };
}

/** Fetches the first pass as the screen opens, once. For the screens a person comes to in order to send. */
export function useEarlyPass({ warm }: Captcha): void {
  useEffect(() => warm(), [warm]);
}
