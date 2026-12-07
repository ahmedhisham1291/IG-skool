import { describe, expect, it } from 'vitest';

import { adminSettingsSchema, consentNeedsNewVersion, guardianConsentSchema } from './settings.ts';

const consent = { version: 'v1', text: 'I agree.' };

describe('settings', () => {
  it('reads a full set of settings', () => {
    const value = {
      free_period: true,
      exam_time_limit_s: 1200,
      exam_max_attempts: 2,
      guardian_consent: consent,
    };
    expect(adminSettingsSchema.parse(value)).toEqual(value);
  });

  it('refuses limits outside the exam rules and unknown fields', () => {
    const base = { free_period: true, exam_max_attempts: 2, guardian_consent: consent };
    expect(adminSettingsSchema.safeParse({ ...base, exam_time_limit_s: 30 }).success).toBe(false);
    expect(
      adminSettingsSchema.safeParse({ ...base, exam_time_limit_s: 600, exam_max_attempts: 11 })
        .success,
    ).toBe(false);
    expect(guardianConsentSchema.safeParse({ ...consent, extra: 1 }).success).toBe(false);
    expect(guardianConsentSchema.safeParse({ version: ' ', text: 'x' }).success).toBe(false);
  });

  it('asks for a new version only when the words change', () => {
    expect(consentNeedsNewVersion(consent, { ...consent, text: 'Changed.' })).toBe(true);
    expect(consentNeedsNewVersion(consent, { version: 'v2', text: 'Changed.' })).toBe(false);
    expect(consentNeedsNewVersion(consent, { ...consent, text: ' I agree. ' })).toBe(false);
  });
});
