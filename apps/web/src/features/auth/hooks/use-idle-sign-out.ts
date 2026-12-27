'use client';

// Watches for activity in every open tab of the panel. Two minutes before the 30-minute limit it
// reports the "warning" phase; at the limit, "expired", which nothing undoes: the page is then on its
// way out (use-leave-when-idle.ts). While the user is active it pings the
// server now and then, so the server's own idle check (the proxy) agrees with the page.

import { useCallback, useEffect, useRef, useState } from 'react';

import { idlePhase, type IdlePhase } from '../model/idle-timer';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const;
const STORAGE_KEY = 'igs:last-activity';
const TICK_MS = 1000;
/** Mouse moves are frequent: count them at most this often. */
const THROTTLE_MS = 5000;

export interface IdleOptions {
  timeoutMs: number;
  warningMs: number;
  pingMs: number;
  onPing: () => void;
}

export function useIdleSignOut({ timeoutMs, warningMs, pingMs, onPing }: IdleOptions) {
  const lastActivity = useRef(0);
  const lastPing = useRef(0);
  const expired = useRef(false);
  // The page's own refresh brings a new function: it must not start the timer afresh.
  const ping = useRef(onPing);
  useEffect(() => {
    ping.current = onPing;
  });
  const [state, setState] = useState<{ phase: IdlePhase; remainingMs: number }>({
    phase: 'active',
    remainingMs: timeoutMs,
  });

  const markActive = useCallback(
    (at: number, share: boolean) => {
      lastActivity.current = Math.max(lastActivity.current, at);
      if (share) {
        try {
          window.localStorage.setItem(STORAGE_KEY, String(at));
        } catch {
          // Storage can be blocked; other tabs then keep their own timer.
        }
      }
      if (at - lastPing.current >= pingMs) {
        lastPing.current = at;
        ping.current();
      }
    },
    [pingMs],
  );

  useEffect(() => {
    const now = Date.now();
    lastActivity.current = now;
    lastPing.current = now;
    expired.current = false;
    let lastCounted = 0;

    function onActivity() {
      const at = Date.now();
      if (at - lastCounted < THROTTLE_MS) return;
      lastCounted = at;
      // Activity during the warning does not count: the user must choose "Stay signed in".
      const phase = idlePhase(lastActivity.current, at, timeoutMs, warningMs).phase;
      if (phase === 'active') markActive(at, true);
    }
    function onStorage(event: StorageEvent) {
      if (expired.current) return;
      if (event.key === STORAGE_KEY && event.newValue) markActive(Number(event.newValue), false);
    }
    function tick() {
      const next = idlePhase(lastActivity.current, Date.now(), timeoutMs, warningMs);
      setState((prev) =>
        prev.phase === next.phase &&
        Math.ceil(prev.remainingMs / 1000) === Math.ceil(next.remainingMs / 1000)
          ? prev
          : next,
      );
      if (next.phase === 'expired') expired.current = true;
    }

    for (const name of ACTIVITY_EVENTS)
      window.addEventListener(name, onActivity, { passive: true });
    window.addEventListener('mousemove', onActivity, { passive: true });
    window.addEventListener('storage', onStorage);
    const timer = window.setInterval(tick, TICK_MS);
    return () => {
      for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, onActivity);
      window.removeEventListener('mousemove', onActivity);
      window.removeEventListener('storage', onStorage);
      window.clearInterval(timer);
      // Next.js can keep a page it leaves and show it again later (cacheComponents): it then starts
      // afresh, or it would sign out whoever is signed in by that time.
      setState({ phase: 'active', remainingMs: timeoutMs });
    };
  }, [markActive, timeoutMs, warningMs]);

  /** "Stay signed in": counts as activity even during the warning, and tells the server. */
  const stay = useCallback(() => {
    const at = Date.now();
    lastPing.current = 0;
    markActive(at, true);
    setState({ phase: 'active', remainingMs: timeoutMs });
  }, [markActive, timeoutMs]);

  return { ...state, stay };
}
