import { describe, expect, it } from 'vitest';
import { FEATURE_DEFAULTS, featureKey, isFeatureOn, readFeatureSwitches } from './features.ts';

describe('feature switches', () => {
  it('names the app_settings key', () => {
    expect(featureKey('attachments')).toBe('feature.attachments');
  });

  it('uses the defaults when nothing is stored', () => {
    expect(readFeatureSwitches([])).toEqual(FEATURE_DEFAULTS);
  });

  it('reads boolean values of feature keys only', () => {
    const switches = readFeatureSwitches([
      { key: 'feature.attachments', value: false },
      { key: 'feature.weekly_email', value: true },
      { key: 'feature.notifications', value: 'no' },
      { key: 'feature.unknown', value: true },
      { key: 'free_period', value: false },
    ]);
    expect(switches.attachments).toBe(false);
    expect(switches.weekly_email).toBe(true);
    expect(switches.notifications).toBe(FEATURE_DEFAULTS.notifications);
    expect(Object.keys(switches).sort()).toEqual(Object.keys(FEATURE_DEFAULTS).sort());
  });

  it('is off when the switch is off or the service behind it is not configured', () => {
    const switches = readFeatureSwitches([{ key: 'feature.whatsapp_codes', value: true }]);
    expect(isFeatureOn(switches, 'whatsapp_codes')).toBe(true);
    expect(isFeatureOn(switches, 'whatsapp_codes', { requires: false })).toBe(false);
    expect(isFeatureOn(readFeatureSwitches([]), 'whatsapp_codes')).toBe(false);
  });
});
