// From app_settings rows to the settings the page edits, and back. Missing or malformed rows
// read as the product defaults. Feature switches are written public: the apps read them.

import {
  EXAM_DEFAULTS,
  FEATURE_DEFAULTS,
  FEATURE_NAMES,
  SETTING_KEYS,
  featureKey,
  readFeatureSwitches,
  examMaxAttemptsSchema,
  examTimeLimitSchema,
  guardianConsentSchema,
  type AdminSettings,
  type Json,
} from '@ig-skool/shared';
import { z } from 'zod';

export const DEFAULT_SETTINGS: AdminSettings = {
  free_period: true,
  features: { ...FEATURE_DEFAULTS },
  exam_time_limit_s: EXAM_DEFAULTS.time_limit_s,
  exam_max_attempts: EXAM_DEFAULTS.max_attempts,
  guardian_consent: { version: '', text: '' },
};

function read<T>(value: unknown, schema: z.ZodType<T>, fallback: T): T {
  const parsed = schema.safeParse(value);
  return parsed.success ? parsed.data : fallback;
}

export function settingsFromRows(rows: ReadonlyArray<{ key: string; value: Json }>): AdminSettings {
  const by = new Map(rows.map((row) => [row.key, row.value]));
  const d = DEFAULT_SETTINGS;
  return {
    free_period: read(by.get(SETTING_KEYS.freePeriod), z.boolean(), d.free_period),
    features: { ...readFeatureSwitches(rows) },
    exam_time_limit_s: read(
      by.get(SETTING_KEYS.examTimeLimit),
      examTimeLimitSchema,
      d.exam_time_limit_s,
    ),
    exam_max_attempts: read(
      by.get(SETTING_KEYS.examMaxAttempts),
      examMaxAttemptsSchema,
      d.exam_max_attempts,
    ),
    guardian_consent: read(
      by.get(SETTING_KEYS.guardianConsent),
      guardianConsentSchema,
      d.guardian_consent,
    ),
  };
}

/** Every key the settings page reads. */
export const SETTINGS_PAGE_KEYS: string[] = [
  ...Object.values(SETTING_KEYS),
  ...FEATURE_NAMES.map(featureKey),
];

export function rowsFromSettings(settings: AdminSettings) {
  return [
    { key: SETTING_KEYS.freePeriod, value: settings.free_period, is_public: true },
    ...FEATURE_NAMES.map((name) => ({
      key: featureKey(name),
      value: settings.features[name],
      is_public: true,
    })),
    { key: SETTING_KEYS.examTimeLimit, value: settings.exam_time_limit_s, is_public: false },
    { key: SETTING_KEYS.examMaxAttempts, value: settings.exam_max_attempts, is_public: false },
    { key: SETTING_KEYS.guardianConsent, value: settings.guardian_consent, is_public: true },
  ];
}
