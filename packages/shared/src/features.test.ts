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
      { key: 'feature.whatsapp_codes', value: true },
      { key: 'feature.mini_player', value: 'no' },
      { key: 'feature.unknown', value: true },
      { key: 'free_period', value: false },
    ]);
    expect(switches.attachments).toBe(false);
    expect(switches.whatsapp_codes).toBe(true);
    expect(switches.mini_player).toBe(FEATURE_DEFAULTS.mini_player);
    expect(Object.keys(switches).sort()).toEqual(Object.keys(FEATURE_DEFAULTS).sort());
  });

  it('keeps teachers and classes off by default (docs/adr/0124)', () => {
    expect(readFeatureSwitches([]).teachers).toBe(false);
    expect(readFeatureSwitches([{ key: 'feature.teachers', value: true }]).teachers).toBe(true);
  });

  it('keeps notifications and the weekly email on by default', () => {
    expect(FEATURE_DEFAULTS.notifications).toBe(true);
    expect(FEATURE_DEFAULTS.weekly_email).toBe(true);
    expect(
      readFeatureSwitches([{ key: 'feature.notifications', value: false }]).notifications,
    ).toBe(false);
  });

  it('is off when the switch is off or the service behind it is not configured', () => {
    const switches = readFeatureSwitches([{ key: 'feature.whatsapp_codes', value: true }]);
    expect(isFeatureOn(switches, 'whatsapp_codes')).toBe(true);
    expect(isFeatureOn(switches, 'whatsapp_codes', { requires: false })).toBe(false);
    expect(isFeatureOn(readFeatureSwitches([]), 'whatsapp_codes')).toBe(false);
  });
});
