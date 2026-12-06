import { describe, expect, it } from 'vitest';
import { presentValue, serviceConfig } from './env.ts';

describe('presentValue', () => {
  it('treats empty and blank values as missing', () => {
    expect(presentValue(undefined)).toBeUndefined();
    expect(presentValue('')).toBeUndefined();
    expect(presentValue('  ')).toBeUndefined();
    expect(presentValue(' x ')).toBe('x');
  });
});

describe('serviceConfig', () => {
  it('returns every value when all are present', () => {
    expect(serviceConfig({ url: 'https://a.test', key: 'k' })).toEqual({
      url: 'https://a.test',
      key: 'k',
    });
  });

  it('is null when any value is missing, so the feature is off', () => {
    expect(serviceConfig({ url: 'https://a.test', key: '' })).toBeNull();
    expect(serviceConfig({ url: undefined })).toBeNull();
  });
});
