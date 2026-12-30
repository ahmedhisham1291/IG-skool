// @vitest-environment jsdom
import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { CaptchaBridge } from './captcha-bridge';

type Options = Record<string, (token?: string) => void>;

const renderWidget = vi.fn<(el: HTMLElement, options: Options) => string>(() => 'widget');
const postMessage = vi.fn();

beforeEach(() => {
  vi.stubGlobal('turnstile', { render: renderWidget, reset: vi.fn(), remove: vi.fn() });
  vi.stubGlobal('ReactNativeWebView', { postMessage });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

async function widgetOptions(): Promise<Options> {
  render(<CaptchaBridge siteKey="1x00000000000000000000AA" />);
  await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(1));
  return renderWidget.mock.calls[0]![1];
}

const posted = () => postMessage.mock.calls.map(([raw]) => JSON.parse(raw as string));

it('tells the phone app when Cloudflare asks for a tap', async () => {
  const options = await widgetOptions();
  options['before-interactive-callback']?.();
  expect(posted()).toEqual([{ source: 'igs-captcha', type: 'interactive' }]);
});

it('tells the phone app when the tap is done, so its short time limit counts again', async () => {
  const options = await widgetOptions();
  options['after-interactive-callback']?.();
  expect(posted()).toEqual([{ source: 'igs-captcha', type: 'tapped' }]);
});

it("passes Cloudflare's number for a failed check on, and only a number", async () => {
  const options = await widgetOptions();
  const refuse = (code: string) => {
    for (let i = 0; i < 3; i++) options['error-callback']?.(code);
  };
  refuse('600010');
  refuse('<b>x</b>');
  expect(posted()).toEqual([
    { source: 'igs-captcha', type: 'reason', code: '600010' },
    { source: 'igs-captcha', type: 'expired' },
    { source: 'igs-captcha', type: 'expired' },
  ]);
});

it('leaves two refusals to the next try, so a check that then passes is no failure', async () => {
  const options = await widgetOptions();
  options['error-callback']?.('600010');
  options['error-callback']?.('600010');
  expect(posted()).toEqual([]);
  options.callback?.('a pass');
  expect(posted()).toEqual([{ source: 'igs-captcha', type: 'token', token: 'a pass' }]);
});

it('reports a tap that never came like an expiry or an error, so the app can offer Retry', async () => {
  const options = await widgetOptions();
  for (const name of ['timeout-callback', 'expired-callback']) options[name]?.();
  expect(posted()).toEqual(Array(2).fill({ source: 'igs-captcha', type: 'expired' }));
});
