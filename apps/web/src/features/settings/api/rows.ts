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

type Plan =
  | { stale: true }
  | { stale: false; rows: ReturnType<typeof rowsFromSettings>; result: AdminSettings };

/**
 * What a save writes (docs/adr/0093): only the keys this page changed from what it loaded. A key
 * it would write that no longer holds the loaded value (another admin changed it) makes the save
 * stale, unless it already holds the wanted value. Keys this page did not change are left alone.
 */
export function planSave(
  loaded: AdminSettings,
  wanted: AdminSettings,
  current: AdminSettings,
): Plan {
  const json = (s: AdminSettings) =>
    new Map(rowsFromSettings(s).map((row) => [row.key, JSON.stringify(row.value)]));
  const [before, now] = [json(loaded), json(current)];
  const changed = rowsFromSettings(wanted).filter(
    (row) => before.get(row.key) !== JSON.stringify(row.value),
  );
  const rows = changed.filter((row) => now.get(row.key) !== JSON.stringify(row.value));
  if (rows.some((row) => now.get(row.key) !== before.get(row.key))) return { stale: true };
  const written = new Map(changed.map((row) => [row.key, row.value]));
  const result = settingsFromRows(
    rowsFromSettings(current).map((row) => ({
      key: row.key,
      value: written.get(row.key) ?? row.value,
    })),
  );
  return { stale: false, rows, result };
}
