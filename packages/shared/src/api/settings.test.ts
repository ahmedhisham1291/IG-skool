import { describe, expect, it } from 'vitest';

import { FEATURE_DEFAULTS } from '../features.ts';
import {
  adminSettingsSchema,
  consentNeedsNewVersion,
  featureSwitchesSchema,
  guardianConsentSchema,
} from './settings.ts';

const consent = { version: 'v1', text: 'I agree.' };

describe('settings', () => {
  it('reads a full set of settings', () => {
    const value = {
      free_period: true,
      features: { ...FEATURE_DEFAULTS },
      exam_time_limit_s: 1200,
      exam_max_attempts: 2,
      guardian_consent: consent,
    };
    expect(adminSettingsSchema.parse(value)).toEqual(value);
  });

  it('refuses limits outside the exam rules and unknown fields', () => {
    const base = {
      free_period: true,
      features: { ...FEATURE_DEFAULTS },
      exam_max_attempts: 2,
      guardian_consent: consent,
    };
    expect(adminSettingsSchema.safeParse({ ...base, exam_time_limit_s: 30 }).success).toBe(false);
    expect(
      adminSettingsSchema.safeParse({ ...base, exam_time_limit_s: 600, exam_max_attempts: 11 })
        .success,
    ).toBe(false);
    expect(guardianConsentSchema.safeParse({ ...consent, extra: 1 }).success).toBe(false);
    expect(guardianConsentSchema.safeParse({ version: ' ', text: 'x' }).success).toBe(false);
  });

  it('takes every feature switch as true or false and refuses an unknown one', () => {
    expect(featureSwitchesSchema.parse(FEATURE_DEFAULTS)).toEqual(FEATURE_DEFAULTS);
    expect(featureSwitchesSchema.safeParse({ ...FEATURE_DEFAULTS, unknown: true }).success).toBe(
      false,
    );
    expect(
      featureSwitchesSchema.safeParse({ ...FEATURE_DEFAULTS, notifications: 'no' }).success,
    ).toBe(false);
    const partial: Record<string, boolean> = { ...FEATURE_DEFAULTS };
    delete partial.weekly_email;
    expect(featureSwitchesSchema.safeParse(partial).success).toBe(false);
  });

  it('asks for a new version only when the words change', () => {
    expect(consentNeedsNewVersion(consent, { ...consent, text: 'Changed.' })).toBe(true);
    expect(consentNeedsNewVersion(consent, { version: 'v2', text: 'Changed.' })).toBe(false);
    expect(consentNeedsNewVersion(consent, { ...consent, text: ' I agree. ' })).toBe(false);
  });
});
