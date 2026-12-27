import { AppError } from '@ig-skool/shared';
import { strings } from '../../strings';
import { showError } from '../errors';
import { logger } from '../logger';

describe('showError', () => {
  const sink = jest.fn();
  beforeEach(() => {
    sink.mockReset();
    logger.setSink(sink);
  });

  it('picks the words and the code of a known error without logging', () => {
    expect(showError(new AppError('rate_limited'))).toEqual({
      message: strings.errors.rate_limited,
      code: 'GE-106',
    });
    expect(sink).not.toHaveBeenCalled();
  });

  it('says how long to wait when the server does', () => {
    const error = new AppError('rate_limited', 'x', { retryAfterS: 200 });
    expect(showError(error).message).toBe(strings.errorNotes.waitMinutes(4));
  });

  it('logs an unknown error once, with the reference the person sees', () => {
    const error = new TypeError('boom at mona@example.com');
    const shown = showError(error);
    expect(shown.message).toBe(strings.errors.internal);
    expect(shown.code).toMatch(/^SV-203-[A-Z]{6}$/);
    expect(showError(error)).toEqual(shown);
    expect(sink.mock.calls).toEqual([
      [
        'error.shown',
        { reason: 'internal', shown: 'SV-203', ref: shown.code.slice(7), name: 'TypeError' },
      ],
    ]);
  });

  it('keeps words of the screen with the code of the error', () => {
    const shown = showError(new AppError('forbidden'), { message: 'Not for you.' });
    expect(shown).toEqual({ message: 'Not for you.', code: 'GE-104' });
  });
});
