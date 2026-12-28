// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { AUTH_FAILURES, FAILURE_KEYS, failureOfThrow, type AuthFailure } from '../model/failures';
import { SignInScreen } from '../screens/sign-in-screen';
import { ConfirmLinkScreen } from '../screens/confirm-link-screen';
import { CodeForm } from './code-form';
import { FailureNotice } from './failure-notice';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
  unstable_rethrow: () => undefined,
}));
afterEach(cleanup);

describe('FailureNotice', () => {
  it('shows the words, where to write, and the code with its reference', () => {
    render(
      <FailureNotice failure={{ ok: false, failure: 'captcha_unavailable', ref: 'KTRWMX' }} />,
    );
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain(strings.auth.failures.captcha_unavailable);
    expect(alert.textContent).toContain('support@ig-skool.com');
    expect(screen.getByText('Code: RC-201-KTRWMX')).toBeTruthy();
  });

  it('shows a code for every failure, and the address only where the fault is ours', () => {
    for (const failure of AUTH_FAILURES) {
      render(<FailureNotice failure={failure} />);
      expect(screen.getByText(/^Code: [A-Z]{2}-[12]\d\d$/)).toBeTruthy();
      const ours = screen.getByText(/^Code: /).textContent?.includes('-2') ?? false;
      expect(screen.queryByText(/support@ig-skool\.com/) !== null).toBe(ours);
      cleanup();
    }
    expect(Object.keys(FAILURE_KEYS)).toHaveLength(AUTH_FAILURES.length);
  });

  it('leads on, in place of the spent code or link, when only the account could not be read', async () => {
    const accepted = { ok: false, failure: 'unavailable', goOn: '/set-password' } as const;
    const link = { tokenHash: 'a link of this test', type: 'invite' } as const;
    render(<ConfirmLinkScreen link={link} action={async () => accepted} />);
    fireEvent.click(screen.getByRole('button', { name: strings.auth.confirm.submit }));
    const goOn = await screen.findByRole('link', { name: strings.auth.goOn.link });
    expect(goOn.getAttribute('href')).toBe('/set-password');
    expect(screen.getByText(strings.auth.failures.unavailable)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    cleanup();
    render(<CodeForm onSubmit={vi.fn()} pending={false} submitLabel="Go" failure={accepted} />);
    expect(screen.getByRole('link', { name: strings.auth.goOn.link })).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('a wrong email and a wrong password read the same', () => {
    const { container } = render(<FailureNotice failure="invalid_credentials" />);
    expect(container.textContent).toContain('Code: SI-101');
  });
});

describe('a sign-in that fails', () => {
  const submit = async (action: () => Promise<never>) => {
    render(<SignInScreen configured action={action} />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'mona@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'any words' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    return (await screen.findByText(/^Code: /)).textContent;
  };

  it('tells a lost connection from a server that did not answer the action', async () => {
    expect(await submit(() => Promise.reject(new TypeError('Failed to fetch')))).toBe(
      'Code: NT-101',
    );
    cleanup();
    const skew = new Error('An unexpected response was received from the server.');
    expect(await submit(() => Promise.reject(skew))).toBe('Code: SV-201');
    expect(failureOfThrow(skew).failure).toBe('unavailable' satisfies AuthFailure);
  });

  it('a session ended on another device has a code of its own', () => {
    render(<SignInScreen configured action={vi.fn()} reason="replaced" />);
    expect(screen.getByText('Code: SI-106')).toBeTruthy();
  });
});
