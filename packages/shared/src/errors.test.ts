import { describe, expect, it } from 'vitest';
import {
  AppError,
  ERROR_CODES,
  fromErrorBody,
  isDbUnreached,
  toAppError,
  toErrorBody,
} from './errors.ts';

describe('AppError', () => {
  it('carries a code and the matching status', () => {
    const error = new AppError('rate_limited', 'too many tries');
    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe('rate_limited');
    expect(error.status).toBe(429);
    expect(error.message).toBe('too many tries');
  });

  it('has a status for every code', () => {
    for (const code of ERROR_CODES) expect(new AppError(code).status).toBeGreaterThanOrEqual(400);
  });
});

describe('isDbUnreached', () => {
  it('is an error without a code, or with a connection code of the Data API', () => {
    for (const code of [undefined, null, '', 'PGRST000', 'PGRST003']) {
      expect(isDbUnreached(code)).toBe(true);
    }
    for (const code of ['42501', 'XX000', 'PGRST116', 'PGRST301']) {
      expect(isDbUnreached(code)).toBe(false);
    }
  });
});

describe('toErrorBody', () => {
  it('carries how long a lock lasts, and the apps read it back', () => {
    const body = toErrorBody(new AppError('email_code_locked', undefined, { retryAfterS: 840 }));
    expect(body.error.retry_after_s).toBe(840);
    expect(fromErrorBody(body).retryAfterS).toBe(840);
    const odd = { error: { code: 'email_code_locked', message: '', retry_after_s: -1 } };
    expect(fromErrorBody(odd).retryAfterS).toBeUndefined();
  });

  it('keeps the code and message of an AppError', () => {
    expect(toErrorBody(new AppError('forbidden', 'not your kid'))).toEqual({
      error: { code: 'forbidden', message: 'not your kid' },
    });
  });

  it('hides the details of any other error', () => {
    expect(toErrorBody(new Error('relation "secret" does not exist'))).toEqual({
      error: { code: 'internal', message: 'internal' },
    });
  });
});

describe('fromErrorBody', () => {
  it('reads a function failure body', () => {
    const error = fromErrorBody({ error: { code: 'not_found', message: 'no lesson' } });
    expect(error.code).toBe('not_found');
    expect(error.message).toBe('no lesson');
  });

  it('turns unknown shapes and codes into internal', () => {
    expect(fromErrorBody({ error: { code: 'teapot' } }).code).toBe('internal');
    expect(fromErrorBody('oops').code).toBe('internal');
    expect(fromErrorBody(null).cause).toBeNull();
  });
});

describe('toAppError', () => {
  it('returns an AppError unchanged', () => {
    const error = new AppError('conflict');
    expect(toAppError(error)).toBe(error);
  });

  it('wraps anything else as internal and keeps the cause', () => {
    const cause = new TypeError('boom');
    const error = toAppError(cause);
    expect(error.code).toBe('internal');
    expect(error.cause).toBe(cause);
  });
});
