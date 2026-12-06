import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { strings } from '@/strings';
import { userMessage } from './errors';
import { logger } from './logger';

describe('userMessage', () => {
  const sink = vi.fn();
  beforeEach(() => {
    sink.mockReset();
    logger.setSink(sink);
  });

  it('picks the message for a known code without logging', () => {
    expect(userMessage(new AppError('forbidden'))).toBe(strings.errors.forbidden);
    expect(sink).not.toHaveBeenCalled();
  });

  it('logs an unknown error and shows the generic message', () => {
    expect(userMessage(new Error('boom'))).toBe(strings.errors.internal);
    expect(sink).toHaveBeenCalledTimes(1);
  });
});
