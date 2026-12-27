import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { strings } from '@/strings';
import { codeOfThrow, shownCode, shownFailure } from './errors';
import { logger } from './logger';
import { failureOf } from './results';

const sink = vi.fn();
beforeEach(() => {
  sink.mockReset();
  logger.setSink(sink);
});

describe('failureOf', () => {
  it('keeps the code of a known error without logging', () => {
    expect(failureOf(new AppError('forbidden'))).toEqual({ ok: false, code: 'forbidden' });
    expect(sink).not.toHaveBeenCalled();
  });

  it('gives an unknown error a reference that is in the log, and nothing of its message', () => {
    const error = new TypeError('boom at mona@example.com');
    const failure = failureOf(error);
    expect(failure).toEqual({ ok: false, code: 'internal', ref: expect.any(String) });
    expect(sink.mock.calls).toEqual([
      ['error.shown', { reason: 'internal', shown: 'SV-203', ref: failure.ref, name: 'TypeError' }],
    ]);
    expect(shownCode(error)).toBe(`SV-203-${failure.ref}`);
    expect(sink).toHaveBeenCalledTimes(1);
  });
});

it('shownFailure gives the words and the code, or the words of the screen', () => {
  expect(shownFailure({ code: 'conflict' })).toEqual({
    message: strings.errors.conflict,
    code: 'GE-103',
  });
  expect(shownFailure({ code: 'internal', ref: 'KTRWMX' }, 'Not saved.')).toEqual({
    message: 'Not saved.',
    code: 'SV-203-KTRWMX',
  });
});

it('codeOfThrow blames the connection only when nothing was reached', () => {
  expect(codeOfThrow(new TypeError('Failed to fetch'))).toBe('network');
  expect(codeOfThrow(new Error('Server Action was not found'))).toBe('unavailable');
});
