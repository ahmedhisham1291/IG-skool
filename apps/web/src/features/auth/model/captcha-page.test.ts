// @vitest-environment jsdom
import { parseCaptchaMessage } from '@ig-skool/shared';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { captchaPage, captchaScript } from './captcha-page';

type Options = Record<string, (value?: string) => void>;

const KEY = '1x00000000000000000000AA';
const renderWidget = vi.fn<(el: HTMLElement, options: Options) => string>(() => 'widget');
const postMessage = vi.fn<(raw: string) => void>();

beforeEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '<div id="check"></div>';
  vi.stubGlobal('ReactNativeWebView', { postMessage });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const posted = () => postMessage.mock.calls.map(([raw]) => parseCaptchaMessage(raw));
const message = (type: string, extra = {}) => ({ source: 'igs-captcha', type, ...extra });

/** Runs the page's own script as the browser would, up to Cloudflare's script. */
function open(): HTMLScriptElement {
  window.eval(captchaScript(KEY));
  return document.head.querySelector('script')!;
}

function widgetOptions(): Options {
  const script = open();
  vi.stubGlobal('turnstile', { render: renderWidget });
  script.dispatchEvent(new Event('load'));
  return renderWidget.mock.calls[0]![1];
}

it('renders the widget with the key and hands each pass to the app', () => {
  const options = widgetOptions();
  expect(renderWidget.mock.calls[0]![0]).toBe(document.getElementById('check'));
  expect(options).toMatchObject({ sitekey: KEY, appearance: 'interaction-only' });
  options.callback?.('a pass');
  expect(posted()).toEqual([message('token', { token: 'a pass' })]);
});

it("takes the app's own key from the address, and only something shaped like one", () => {
  const keyFor = (search: string) => {
    window.history.replaceState(null, '', `/captcha${search}`);
    renderWidget.mockClear();
    document.head.innerHTML = '';
    return widgetOptions().sitekey;
  };
  expect(keyFor('?sitekey=0x4AAAAAAA_app-key')).toBe('0x4AAAAAAA_app-key');
  expect(keyFor('?sitekey=%22%3E%3Cscript%3E')).toBe(KEY);
  expect(keyFor('?sitekey=short')).toBe(KEY);
  expect(keyFor('')).toBe(KEY);
});

it('tells the app when Cloudflare asks for a tap and when it is done', () => {
  const options = widgetOptions();
  options['before-interactive-callback']?.();
  options['after-interactive-callback']?.();
  expect(posted()).toEqual([message('interactive'), message('tapped')]);
});

it("passes Cloudflare's number for a failed check on, and only a number", () => {
  const options = widgetOptions();
  const refuse = (code: string) => {
    for (let i = 0; i < 3; i++) options['error-callback']?.(code);
  };
  refuse('600010');
  refuse('<b>x</b>');
  expect(posted()).toEqual([
    message('reason', { code: '600010' }),
    message('expired'),
    message('expired'),
  ]);
});

it('leaves two refusals to the next try, so a check that then passes is no failure', () => {
  const options = widgetOptions();
  options['error-callback']?.('600010');
  options['error-callback']?.('600010');
  expect(posted()).toEqual([]);
});

it('reports a tap that never came, an expiry and a script that did not load', () => {
  const options = widgetOptions();
  options['timeout-callback']?.();
  options['expired-callback']?.();
  document.head.innerHTML = '';
  open().dispatchEvent(new Event('error'));
  expect(posted()).toEqual(Array(3).fill(message('expired')));
});

it('is a small page whose every script and style carries the nonce', () => {
  const html = captchaPage({ siteKey: KEY, nonce: 'a+b/c==' });
  expect(html.length).toBeLessThan(4000);
  expect(html.match(/<(script|style)\b/g)).toHaveLength(2);
  expect(html.match(/<(script|style) nonce="a\+b\/c=="/g)).toHaveLength(2);
  expect(captchaPage({ siteKey: KEY, nonce: '"><script>' })).not.toContain('"><script>');
});

it('says that no check is needed while Turnstile is off', () => {
  const html = captchaPage({ siteKey: null, nonce: 'n' });
  expect(html).toContain('No robot check is needed here.');
  expect(html).not.toContain('<script');
});
