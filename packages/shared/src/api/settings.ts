// The app_settings keys an admin edits in the web panel (W19), and their shapes. SQL checks the
// same shapes when a value is written (check_app_setting); the apps parse what they read here.
import { z } from 'zod';

import { FEATURE_NAMES, type FeatureName } from '../features.ts';
import { MAX_ATTEMPTS_MAX, TIME_LIMIT_MAX_S, TIME_LIMIT_MIN_S } from '../lesson-pack/pack.ts';

export const SETTING_KEYS = {
  freePeriod: 'free_period',
  examTimeLimit: 'exam.default_time_limit_s',
  examMaxAttempts: 'exam.default_max_attempts',
  guardianConsent: 'consent.guardian',
} as const;

export const CONSENT_VERSION_MAX = 40;
export const CONSENT_TEXT_MAX = 20_000;

/** The guardian consent text parents accept before adding a kid. Public: the phone app reads it. */
export const guardianConsentSchema = z.strictObject({
  version: z.string().trim().min(1).max(CONSENT_VERSION_MAX),
  text: z.string().trim().min(1).max(CONSENT_TEXT_MAX),
});
export type GuardianConsent = z.infer<typeof guardianConsentSchema>;

export const examTimeLimitSchema = z.number().int().min(TIME_LIMIT_MIN_S).max(TIME_LIMIT_MAX_S);
export const examMaxAttemptsSchema = z.number().int().min(1).max(MAX_ATTEMPTS_MAX);

/** Every feature switch as true or false; an unknown switch is refused. */
export const featureSwitchesSchema = z.strictObject(
  Object.fromEntries(FEATURE_NAMES.map((name) => [name, z.boolean()])) as Record<
    FeatureName,
    z.ZodBoolean
  >,
);

/** Everything the settings page edits, as stored. */
export const adminSettingsSchema = z.strictObject({
  free_period: z.boolean(),
  features: featureSwitchesSchema,
  exam_time_limit_s: examTimeLimitSchema,
  exam_max_attempts: examMaxAttemptsSchema,
  guardian_consent: guardianConsentSchema,
});
export type AdminSettings = z.infer<typeof adminSettingsSchema>;

/** Parents accept a version: changed words need a new version. */
export function consentNeedsNewVersion(before: GuardianConsent, after: GuardianConsent): boolean {
  return before.text.trim() !== after.text.trim() && before.version.trim() === after.version.trim();
}
