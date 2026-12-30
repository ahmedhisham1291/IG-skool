// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { PASS_TIMEOUT_MS } from '../hooks/use-step-captcha';
import { EmailCodeStep } from './email-code-step';
import { ResetRequestForm } from './reset-request-form';
import { SignInForm } from './sign-in-form';

type Options = Record<string, (token?: string) => void>;

const SITE_KEY = '1x00000000000000000000AA';
const TAP = 'Tick the box to show you are not a robot.';
const t = strings.auth;
const renderWidget = vi.fn<(el: HTMLElement, options: Options) => string>(() => 'widget');
const action = vi.fn(async () => ({ ok: true as const, data: undefined }));

beforeEach(() => {
  // An iPhone or Safari, where nothing is loaded early.
  vi.stubGlobal('GestureEvent', class {});
  vi.stubGlobal('turnstile', { render: renderWidget, reset: vi.fn(), remove: vi.fn() });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const cases: [string, ReactElement, () => void][] = [
  [
    'sign in',
    <SignInForm key="in" action={action} siteKey={SITE_KEY} forgotHref="/forgot" />,
    () => {
      type(t.signIn.email, 'parent@example.com');
      type(t.signIn.password, 'any words here');
      fireEvent.click(screen.getByRole('button', { name: t.signIn.submit }));
    },
  ],
  [
    'ask for a reset code',
    <ResetRequestForm
      key="reset"
      action={action}
      siteKey={SITE_KEY}
      defaultEmail="parent@example.com"
      onSent={vi.fn()}
    />,
    () => fireEvent.click(screen.getByRole('button', { name: t.reset.submit })),
  ],
  [
    'confirm the email',
    <EmailCodeStep
      key="code"
      email="parent@example.com"
      confirm={action}
      resend={action}
      siteKey={SITE_KEY}
    />,
    () => {
      fireEvent.change(screen.getByRole('textbox'), { target: { value: '123456' } });
      const submit = screen.queryByRole('button', { name: t.emailCode.submit });
      if (submit) fireEvent.click(submit);
    },
  ],
];

const widgetOptions = (call = 0) => renderWidget.mock.calls[call]![1];

it.each(cases)(
  '%s: loads no check until the form is sent, then sends once',
  async (_n, form, send) => {
    render(form);
    await act(async () => undefined);
    expect(renderWidget).not.toHaveBeenCalled();
    send();
    await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(1));
    expect(widgetOptions()).toMatchObject({ appearance: 'interaction-only' });
    expect(action).not.toHaveBeenCalled();
    await act(async () => widgetOptions().callback?.('a pass'));
    expect(action).toHaveBeenCalledTimes(1);
    expect(action).toHaveBeenCalledWith(expect.objectContaining({ captchaToken: 'a pass' }));
    expect(screen.queryByTestId('turnstile')).toBeNull();
  },
);

it.each(cases)('%s: asks for the tap only when Cloudflare does', async (_name, form, send) => {
  render(form);
  send();
  await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(1));
  expect(screen.queryByText(TAP)).toBeNull();
  act(() => widgetOptions()['before-interactive-callback']?.());
  expect(screen.getByText(TAP)).toBeTruthy();
  // The tap did not come: the widget starts over.
  act(() => widgetOptions()['timeout-callback']?.());
  expect(screen.queryByText(TAP)).toBeNull();
});

it('elsewhere has the pass ready before the press, for one request', async () => {
  vi.unstubAllGlobals();
  vi.stubGlobal('turnstile', { render: renderWidget, remove: vi.fn() });
  const [, form, send] = cases[0]!;
  render(form);
  await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(1));
  await act(async () => widgetOptions().callback?.('an early pass'));
  expect(screen.queryByTestId('turnstile')).toBeNull();
  expect(action).not.toHaveBeenCalled();
  send();
  await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
  expect(action).toHaveBeenCalledWith(expect.objectContaining({ captchaToken: 'an early pass' }));
  expect(renderWidget).toHaveBeenCalledTimes(1);
});

it('gives the button back when the check never answers, and tries again on the next press', async () => {
  const [, form, send] = cases[0]!;
  render(form);
  vi.useFakeTimers();
  try {
    send();
    await act(async () => vi.advanceTimersByTimeAsync(100));
    expect(renderWidget).toHaveBeenCalledTimes(1);
    await act(async () => vi.advanceTimersByTimeAsync(PASS_TIMEOUT_MS));
    expect(screen.getByText(t.signIn.captchaStuck)).toBeTruthy();
    expect(screen.getByText(/RC-201/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: t.signIn.submit }));
    await act(async () => vi.advanceTimersByTimeAsync(100));
    expect(renderWidget).toHaveBeenCalledTimes(2);
    await act(async () => widgetOptions(1).callback?.('a pass'));
    expect(action).toHaveBeenCalledTimes(1);
  } finally {
    vi.useRealTimers();
  }
});
