// The settings form: what the admin types, and how it becomes the stored settings. The limits
// and the consent rule come from packages/shared.

import {
  CONSENT_TEXT_MAX,
  CONSENT_VERSION_MAX,
  MAX_ATTEMPTS_MAX,
  TIME_LIMIT_MAX_S,
  TIME_LIMIT_MIN_S,
  featureSwitchesSchema,
  toAsciiDigits,
  type AdminSettings,
} from '@ig-skool/shared';
import { z } from 'zod';

import { strings } from '@/strings';

const t = strings.settings;
/** A whole number in range; Arabic-Indic digits are read as 0-9. */
const whole = (min: number, max: number, message: string) =>
  z
    .string()
    .transform((v) => toAsciiDigits(v.trim()))
    .pipe(
      z
        .string()
        .regex(/^\d{1,4}$/, message)
        .refine((v) => Number(v) >= min && Number(v) <= max, message),
    );

export const settingsFormSchema = z.object({
  freePeriod: z.boolean(),
  features: featureSwitchesSchema,
  minutes: whole(TIME_LIMIT_MIN_S / 60, TIME_LIMIT_MAX_S / 60, t.exams.minutesError),
  attempts: whole(1, MAX_ATTEMPTS_MAX, t.exams.attemptsError),
  version: z
    .string()
    .trim()
    .min(1, t.consent.versionError)
    .max(CONSENT_VERSION_MAX, t.consent.versionError),
  text: z.string().trim().min(1, t.consent.textError).max(CONSENT_TEXT_MAX, t.consent.textError),
});
export type SettingsForm = z.infer<typeof settingsFormSchema>;

const minutesOf = (limitS: number) => String(Math.round(limitS / 60));

export function toForm(settings: AdminSettings): SettingsForm {
  return {
    freePeriod: settings.free_period,
    features: { ...settings.features },
    minutes: minutesOf(settings.exam_time_limit_s),
    attempts: String(settings.exam_max_attempts),
    version: settings.guardian_consent.version,
    text: settings.guardian_consent.text,
  };
}

/**
 * The settings the form says, against `base`, what it was filled from: minutes it still shows as
 * loaded keep the stored seconds, so a limit that is not whole minutes (possible only through SQL)
 * is not counted as a change.
 */
export function fromForm(form: SettingsForm, base: AdminSettings): AdminSettings {
  const minutes = form.minutes.trim();
  return {
    free_period: form.freePeriod,
    features: { ...form.features },
    exam_time_limit_s:
      minutes === minutesOf(base.exam_time_limit_s) ? base.exam_time_limit_s : Number(minutes) * 60,
    exam_max_attempts: Number(form.attempts.trim()),
    guardian_consent: { version: form.version.trim(), text: form.text.trim() },
  };
}
