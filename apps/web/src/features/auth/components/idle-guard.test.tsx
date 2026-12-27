// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { getRedirectError } from 'next/dist/client/components/redirect';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { IdleGuard } from './idle-guard';

const MINUTE = 60_000;
const LIMIT = 30 * MINUTE;
const css = readFileSync(resolve(import.meta.dirname, '../../../app/globals.css'), 'utf8');

beforeEach(() => {
  vi.useFakeTimers();
  // The page's own rule, so that the test sees what a person sees.
  const style = document.createElement('style');
  style.textContent = /html\[data-idle-expired\][^}]*\}/.exec(css)?.[0] ?? '';
  document.head.append(style);
});
afterEach(() => {
  cleanup();
  document.head.replaceChildren();
  vi.useRealTimers();
});

const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
const offline = () => Promise.reject(new TypeError('Failed to fetch'));

function open(signOut: (reason?: unknown) => Promise<void>) {
  const page = () => (
    <>
      <p>Omar, 80%</p>
      <IdleGuard
        timeoutMs={LIMIT}
        warningMs={2 * MINUTE}
        pingMs={5 * MINUTE}
        keepAlive={vi.fn(async () => undefined)}
        signOut={signOut}
      />
    </>
  );
  const view = render(page());
  /** Whether a person can still read the page behind the guard. */
  const readable = () => getComputedStyle(view.container).display !== 'none';
  return { ...view, readable, refresh: () => view.rerender(page()) };
}

// E-26: a laptop that wakes before its network kept the children's names on screen for good.
describe('the idle limit', () => {
  it('leaves the page alone before the limit', async () => {
    const signOut = vi.fn(offline);
    const { readable } = open(signOut);
    await wait(LIMIT - 5000);
    expect(readable()).toBe(true);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(signOut).not.toHaveBeenCalled();
  });

  it('hides the page at once and tries the sign-out until it goes through', async () => {
    const signOut = vi.fn<(reason?: unknown) => Promise<void>>(offline);
    const { readable, refresh } = open(signOut);
    await wait(LIMIT + 1000);
    expect(readable()).toBe(false);
    expect(screen.getByRole('heading', { name: strings.idle.expiredTitle })).toBeTruthy();
    expect(screen.getByRole('link', { name: strings.idle.toSignIn }).getAttribute('href')).toBe(
      '/sign-in?reason=idle',
    );
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledWith('idle');

    // Neither time, nor moving the mouse, nor another tab, nor fresh data brings the page back.
    await wait(MINUTE);
    const tries = signOut.mock.calls.length;
    expect(tries).toBeGreaterThan(3);
    fireEvent.pointerDown(document.body);
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'igs:last-activity', newValue: String(Date.now()) }),
    );
    refresh();
    await wait(1000);
    expect(readable()).toBe(false);

    // The network is back: tried at once, and not again after it went through.
    const unhandled = vi.fn((event: unknown) => event);
    process.on('unhandledRejection', unhandled);
    signOut.mockImplementation(() =>
      Promise.reject(getRedirectError('/sign-in?reason=idle', 'push' as never)),
    );
    const before = signOut.mock.calls.length;
    await act(async () => window.dispatchEvent(new Event('online')));
    expect(signOut).toHaveBeenCalledTimes(before + 1);
    await wait(5 * MINUTE);
    expect(signOut).toHaveBeenCalledTimes(before + 1);
    process.off('unhandledRejection', unhandled);
  });

  it('shows the next page once this one is left', async () => {
    const { unmount } = open(vi.fn(offline));
    await wait(LIMIT + 1000);
    unmount();
    expect(document.documentElement.hasAttribute('data-idle-expired')).toBe(false);
    expect(screen.queryByRole('heading')).toBeNull();
  });
});
