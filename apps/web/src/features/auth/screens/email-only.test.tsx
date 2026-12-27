// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ConfirmLinkScreen } from './confirm-link-screen';
import { ResetPasswordScreen } from './reset-password-screen';
import { SetupScreen } from './setup-screen';
import { SignInScreen } from './sign-in-screen';
import { SignUpScreen } from './sign-up-screen';

// While WhatsApp is not offered (no Twilio secrets, or its switch off) parents use their email
// alone, and no page of the way in names WhatsApp (docs/adr/0131, 0132).
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));

afterEach(cleanup);

const ok = vi.fn(async () => ({ ok: true as const, data: undefined }));
const PASSWORD = 'Tall green river boats!';
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const noWhatsapp = () => expect(document.body.textContent).not.toMatch(/whatsapp/i);

describe('the way in by email alone', () => {
  it('asks for the email and the password twice, then for the code from the email', async () => {
    const signUp = vi.fn(async () => ({ ok: true as const, data: undefined }));
    render(
      <SignUpScreen configured siteKey={null} actions={{ signUp, confirm: ok, resend: ok }} />,
    );
    noWhatsapp();
    expect(document.querySelectorAll('input')).toHaveLength(3);
    type('Email', 'mona@example.com');
    type('Password', PASSWORD);
    type('Repeat password', `${PASSWORD}x`);
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(document.querySelector('[aria-invalid="true"]')).not.toBeNull());
    expect(signUp).not.toHaveBeenCalled();
    type('Repeat password', PASSWORD);
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByLabelText('6-digit code')).toBeTruthy();
    expect(signUp).toHaveBeenCalledWith({
      email: 'mona@example.com',
      password: PASSWORD,
      confirm: PASSWORD,
      captchaToken: undefined,
    });
    noWhatsapp();
  });

  it('signs in and resets by email', () => {
    render(<SignInScreen configured parents action={ok as never} />);
    expect(screen.getByLabelText('Email')).toBeTruthy();
    noWhatsapp();
    cleanup();
    render(<ResetPasswordScreen configured actions={{ request: ok, verify: ok } as never} />);
    expect(screen.getByLabelText('Email')).toBeTruthy();
    noWhatsapp();
  });

  it('welcomes an invited parent as a parent, with no word of a second step', () => {
    const link = { tokenHash: 'a1'.repeat(28), type: 'invite' as const };
    render(<ConfirmLinkScreen link={{ ...link, forParent: true }} action={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Your parent account' })).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/staff|second step|authenticator/i);
    cleanup();
    render(<ConfirmLinkScreen link={link} action={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Your staff account' })).toBeTruthy();
    expect(document.body.textContent).toMatch(/second step/i);
  });

  it('shows staff the authenticator app, with nothing to choose', async () => {
    const totp = { qr: 'data:image/svg+xml,', secret: 'words in groups' };
    render(
      <SetupScreen
        whatsappOn={false}
        signOut={async () => undefined}
        actions={{
          startTotp: vi.fn(async () => ({ ok: true, data: totp })) as never,
          startPhone: vi.fn(),
          finish: vi.fn(),
        }}
      />,
    );
    expect(await screen.findByLabelText('6-digit code')).toBeTruthy();
    expect(screen.queryAllByRole('radio')).toHaveLength(0);
    noWhatsapp();
  });
});
