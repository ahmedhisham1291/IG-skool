// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { getRedirectError } from 'next/dist/client/components/redirect';
import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import type { AuthResult } from '../model/failures';
import { SetupFlow } from './setup-flow';
import { VerifyForm } from './verify-form';

const CODE = '123456';
const caught = vi.fn();

/** Stands in for the error page and for Next.js' own redirect boundary. */
class Boundary extends React.Component<{ children: React.ReactNode }, { gone: boolean }> {
  override state = { gone: false };
  static getDerivedStateFromError() {
    return { gone: true };
  }
  override componentDidCatch(error: unknown) {
    caught(error);
  }
  override render() {
    return this.state.gone ? <p>The page is gone</p> : this.props.children;
  }
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  caught.mockClear();
});

const codeField = () => screen.getByRole('textbox') as HTMLInputElement;
const typeCode = async () => {
  await act(async () => {
    fireEvent.change(codeField(), { target: { value: CODE } });
  });
};
const redirect = () => getRedirectError('/admin/content', 'push' as never);

describe('the second-step code (E-25)', () => {
  const verify = (verifyCode: () => Promise<AuthResult>) =>
    render(
      <Boundary>
        <VerifyForm methods={[{ kind: 'totp' }]} sendCode={vi.fn()} verifyCode={verifyCode} />
      </Boundary>,
    );

  it('says that there is no connection and keeps the typed code', async () => {
    verify(() => Promise.reject(new TypeError('Failed to fetch')));
    await typeCode();
    expect(screen.queryByText('The page is gone')).toBeNull();
    expect(screen.getByText(strings.auth.failures.network)).toBeTruthy();
    expect(codeField().value).toBe(CODE);
  });

  it('does not blame the connection when our server did not answer', async () => {
    verify(() => Promise.reject(new Error('An unexpected response was received')));
    await typeCode();
    expect(screen.getByText(strings.auth.failures.unavailable)).toBeTruthy();
  });

  it('still leaves for the panel when the code is right', async () => {
    verify(() => Promise.reject(redirect()));
    await typeCode();
    expect(caught).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toBe('The page is gone');
  });
});

describe('setting up the second step', () => {
  const setup = (finish: () => Promise<AuthResult>, onDone?: () => void) =>
    render(
      <Boundary>
        <SetupFlow
          whatsappOn={false}
          actions={{ startTotp: vi.fn(), startPhone: vi.fn(), finish }}
          initial={{
            step: 'totp',
            totp: { qrCode: 'data:image/svg+xml,', secret: 'sample words' },
          }}
          onDone={onDone}
        />
      </Boundary>,
    );

  it('shows no failure while a right code opens the next page', async () => {
    setup(() => Promise.reject(redirect()));
    await typeCode();
    expect(document.body.textContent).not.toContain(strings.auth.failures.unavailable);
    expect(caught).toHaveBeenCalledTimes(1);
  });

  it('says that there is no connection, and tells the page when it is done', async () => {
    setup(() => Promise.reject(new TypeError('Failed to fetch')));
    await typeCode();
    expect(screen.getByText(strings.auth.failures.network)).toBeTruthy();
    cleanup();
    const onDone = vi.fn();
    setup(async () => ({ ok: true, data: undefined }), onDone);
    await typeCode();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
