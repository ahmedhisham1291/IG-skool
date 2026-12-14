// Screenshots and screen recording are blocked on every screen (CLAUDE.md, "Product rules").
// On iOS the app switcher shows a blur instead of the screen; Android's secure flag also hides
// the recent-apps preview.
//
// The module can refuse: on iOS while the app has no key window or the window is not attached
// to the screen yet, on Android while there is no activity. A later call can succeed, so a step
// that failed is tried again after a short, growing wait, a bounded number of times, and again
// each time the app comes to the front, until it holds (docs/adr/0079). Each failure is logged
// with an event name and the module's error code only.

import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { logger } from './logger';

const KEY = 'app';
const BLUR = 0.9;
/** The waits before each new try of a step that failed, after the first try. */
export const PROTECTION_RETRY_MS = [250, 500, 1000, 2000, 4000] as const;

interface Step {
  message: string;
  where: string;
  run: () => Promise<void>;
}

const steps: Record<'capture' | 'switcher', Step> = {
  capture: {
    message: 'Screen capture protection failed',
    where: 'preventScreenCapture',
    run: () => ScreenCapture.preventScreenCaptureAsync(KEY),
  },
  switcher: {
    message: 'App switcher protection failed',
    where: 'appSwitcherProtection',
    run: () => ScreenCapture.enableAppSwitcherProtectionAsync(BLUR),
  },
};

function errorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const { code } = error;
    if (typeof code === 'string') return code;
  }
  return 'unknown';
}

/** Applies the protection until every step holds; answers a function that stops trying. */
export function startScreenProtection(os: string = Platform.OS): () => void {
  if (os !== 'ios' && os !== 'android') return () => undefined;
  const pending = new Set<Step>(os === 'ios' ? [steps.capture, steps.switcher] : [steps.capture]);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  let stopped = false;

  async function tryPending(): Promise<void> {
    for (const step of [...pending]) {
      try {
        await step.run();
        pending.delete(step);
      } catch (error) {
        logger.error(step.message, { where: step.where, reason: errorCode(error) });
      }
    }
  }

  async function round(retry: number): Promise<void> {
    running = true;
    await tryPending();
    running = false;
    const wait = PROTECTION_RETRY_MS[retry];
    if (stopped || pending.size === 0 || wait === undefined) return;
    timer = setTimeout(() => void round(retry + 1), wait);
  }

  void round(0);
  const subscription = AppState.addEventListener('change', (state) => {
    if (state !== 'active' || stopped || running || pending.size === 0) return;
    clearTimeout(timer);
    void round(0);
  });
  return () => {
    stopped = true;
    clearTimeout(timer);
    subscription.remove();
  };
}

export function useScreenProtection(): void {
  useEffect(() => startScreenProtection(), []);
}
