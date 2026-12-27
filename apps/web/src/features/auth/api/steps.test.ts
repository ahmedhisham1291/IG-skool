// G-35 (review of 27 Dec): a refused body names the number only where a number was sent.
import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ServerSupabase } from '@/lib/supabase/server';
import * as steps from './steps';

vi.mock('server-only', () => ({}));
vi.mock('./browser-id', () => ({ browserId: async () => 'browser one' }));
const callFunction = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/functions', () => ({ callFunction }));

const client = {} as ServerSupabase;
const PHONE = '+201000000000';
const TYPED = { email: 'mona@example.com', code: '123456' };

beforeEach(() => {
  callFunction.mockReset();
  callFunction.mockRejectedValue(new AppError('bad_request'));
});

describe('a body the function refuses', () => {
  it.each([
    ['phoneSignIn', () => steps.phoneSignIn(client, PHONE, 'a spaced phrase')],
    ['whatsappStart', () => steps.whatsappStart(client, PHONE)],
    ['a reset by number', () => steps.whatsappReset(client, { action: 'start', phone: PHONE })],
    [
      'the code of that reset',
      () => steps.whatsappReset(client, { action: 'verify', phone: PHONE, code: '123456' }),
    ],
  ])('%s sends a number, so it is about the number', async (_name, call) => {
    expect(await call()).toMatchObject({ ok: false, failure: 'phone_invalid' });
  });

  it.each([
    ['claimParentSession', () => steps.claimParentSession(client)],
    ['stepState', () => steps.stepState(client)],
    ['emailCodeStart', () => steps.emailCodeStart(client, 'sign_up', TYPED.email)],
    ['emailCodeCheck', () => steps.emailCodeCheck(client, 'reset', TYPED)],
    ['whatsappSend', () => steps.whatsappSend(client)],
    ['appStart', () => steps.appStart(client)],
    ['confirmMethod', () => steps.confirmMethod(client, 'whatsapp', '123456')],
    ['removeStep', () => steps.removeStep(client, 'whatsapp')],
    ['verifyMethod', () => steps.verifyMethod(client, 'totp', '123456')],
    [
      'the new password of a reset',
      () => steps.whatsappReset(client, { action: 'finish', ticket: 'a', password: 'a b c' }),
    ],
  ])('%s sends none, so it is a fault of ours', async (_name, call) => {
    expect(await call()).toMatchObject({ ok: false, failure: 'internal' });
  });
});
