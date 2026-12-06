import { AppError } from '@ig-skool/shared';
import { strings } from '../../strings';
import { userMessage } from '../errors';
import { logger } from '../logger';

describe('userMessage', () => {
  const sink = jest.fn();
  beforeEach(() => {
    sink.mockReset();
    logger.setSink(sink);
  });

  it('picks the message for a known code without logging', () => {
    expect(userMessage(new AppError('rate_limited'))).toBe(strings.errors.rate_limited);
    expect(sink).not.toHaveBeenCalled();
  });

  it('logs an unknown error and shows the generic message', () => {
    expect(userMessage(new TypeError('boom'))).toBe(strings.errors.internal);
    expect(sink).toHaveBeenCalledTimes(1);
  });
});
