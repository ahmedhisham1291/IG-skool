import { AppError } from '@ig-skool/shared';
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';

import { callFunction } from '../functions';

const mockInvoke = jest.fn();
jest.mock('../supabase', () => ({
  supabase: { functions: { invoke: (...a: unknown[]) => mockInvoke(...a) } },
}));

const parse = (data: unknown) => data as { status: string };

describe('callFunction', () => {
  beforeEach(() => mockInvoke.mockReset());

  it('returns the parsed data of `{ data }`', async () => {
    mockInvoke.mockResolvedValue({ data: { data: { status: 'registered' } }, error: null });
    await expect(callFunction('kid-sign-out', { device_id: 'x' }, { parse })).resolves.toEqual({
      status: 'registered',
    });
    expect(mockInvoke).toHaveBeenCalledWith('kid-sign-out', { body: { device_id: 'x' } });
  });

  it('passes a timeout when one is given', async () => {
    mockInvoke.mockResolvedValue({ data: { data: { status: 'ok' } }, error: null });
    await callFunction('submit-attempt', { a: 1 }, { parse, timeoutMs: 20_000 });
    expect(mockInvoke).toHaveBeenCalledWith('submit-attempt', { body: { a: 1 }, timeout: 20_000 });
  });

  it('turns `{ error }` into an AppError with its code', async () => {
    const response = new Response(
      JSON.stringify({ error: { code: 'code_expired', message: 'x' } }),
      {
        status: 410,
      },
    );
    mockInvoke.mockResolvedValue({ data: null, error: new FunctionsHttpError(response) });
    await expect(callFunction('kid-sign-out', {}, { parse })).rejects.toMatchObject({
      code: 'code_expired',
    });
  });

  it('reads an answer of a fetch with a Response class of its own, as on a phone', async () => {
    const body = { error: { code: 'captcha_failed', message: 'captcha_failed' } };
    const response = { status: 400, headers: new Headers(), json: async () => body };
    expect(response).not.toBeInstanceOf(Response);
    mockInvoke.mockResolvedValue({ data: null, error: new FunctionsHttpError(response) });
    await expect(callFunction('email-code', {}, { parse })).rejects.toMatchObject({
      code: 'captcha_failed',
    });
  });

  it('reports a network failure as such', async () => {
    mockInvoke.mockResolvedValue({
      data: null,
      error: new FunctionsFetchError(new Error('offline')),
    });
    const error = await callFunction('x', {}, { parse }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).code).toBe('network');
  });

  it('reports a function that is missing or down as unavailable', async () => {
    const answers = [
      new Response(JSON.stringify({ code: 'NOT_FOUND', message: 'x' }), { status: 404 }),
      new Response('bad gateway', { status: 502 }),
    ];
    for (const response of answers) {
      mockInvoke.mockResolvedValue({ data: null, error: new FunctionsHttpError(response) });
      await expect(callFunction('email-code', {}, { parse })).rejects.toMatchObject({
        code: 'unavailable',
      });
    }
  });

  it('refuses an answer without `data`', async () => {
    mockInvoke.mockResolvedValue({ data: { status: 'registered' }, error: null });
    await expect(callFunction('x', {}, { parse })).rejects.toMatchObject({ code: 'internal' });
  });
});
