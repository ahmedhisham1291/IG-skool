// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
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
  vi.stubGlobal('turnstile', { render: renderWidget, reset: vi.fn(), remove: vi.fn() });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const cases: [string, ReactElement, () => void, string][] = [
  [
    'sign in',
    <SignInForm key="in" action={action} siteKey={SITE_KEY} forgotHref="/forgot" />,
    () => {
      type(t.signIn.email, 'parent@example.com');
      type(t.signIn.password, 'any words here');
      fireEvent.click(screen.getByRole('button', { name: t.signIn.submit }));
    },
    t.signIn.captchaWait,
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
    t.reset.captchaWait,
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
    t.emailCode.captchaWait,
  ],
];

it.each(cases)('%s: asks for the tap instead of a wait', async (_name, form, send, wait) => {
  render(form);
  await waitFor(() => expect(renderWidget).toHaveBeenCalledTimes(1));
  const widget = renderWidget.mock.calls[0]![1];
  send();
  expect(await screen.findByText(wait)).toBeTruthy();
  act(() => widget['before-interactive-callback']?.());
  expect(screen.getByText(TAP)).toBeTruthy();
  expect(screen.queryByText(wait)).toBeNull();
  // The tap did not come: the widget starts over.
  act(() => widget['timeout-callback']?.());
  expect(screen.getByText(wait)).toBeTruthy();
  expect(screen.queryByText(TAP)).toBeNull();
});
