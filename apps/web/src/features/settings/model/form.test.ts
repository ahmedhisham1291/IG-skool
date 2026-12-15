import { FEATURE_DEFAULTS } from '@ig-skool/shared';
import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS, rowsFromSettings, settingsFromRows } from '../api/rows';
import { fromForm, settingsFormSchema, toForm } from './form';

const settings = {
  free_period: false,
  features: { ...FEATURE_DEFAULTS, notifications: false },
  exam_time_limit_s: 1500,
  exam_max_attempts: 3,
  guardian_consent: { version: 'v2', text: 'I agree.' },
};

describe('settings form', () => {
  it('goes to the form and back unchanged', () => {
    expect(toForm(settings)).toEqual({
      freePeriod: false,
      features: { ...FEATURE_DEFAULTS, notifications: false },
      minutes: '25',
      attempts: '3',
      version: 'v2',
      text: 'I agree.',
    });
    expect(fromForm(toForm(settings), settings)).toEqual(settings);
  });

  it('keeps a stored limit that is not whole minutes while the form still shows it', () => {
    const odd = { ...settings, exam_time_limit_s: 1830 };
    expect(fromForm(toForm(odd), odd)).toEqual(odd);
    expect(fromForm({ ...toForm(odd), minutes: '30' }, odd).exam_time_limit_s).toBe(1800);
  });

  it('refuses limits outside the exam rules', () => {
    const form = toForm(settings);
    expect(settingsFormSchema.safeParse({ ...form, minutes: '0' }).success).toBe(false);
    expect(settingsFormSchema.safeParse({ ...form, minutes: '241' }).success).toBe(false);
    expect(settingsFormSchema.safeParse({ ...form, minutes: '1.5' }).success).toBe(false);
    expect(settingsFormSchema.safeParse({ ...form, attempts: '11' }).success).toBe(false);
    expect(settingsFormSchema.safeParse({ ...form, version: '' }).success).toBe(false);
    expect(settingsFormSchema.safeParse(form).success).toBe(true);
  });

  it('reads limits typed with Arabic-Indic digits', () => {
    const typed = settingsFormSchema.parse({ ...toForm(settings), minutes: '٢٥', attempts: '۳' });
    expect(fromForm(typed, DEFAULT_SETTINGS)).toEqual(settings);
  });
});

describe('settings rows', () => {
  it('reads stored rows, and defaults for missing or malformed ones', () => {
    expect(settingsFromRows(rowsFromSettings(settings))).toEqual(settings);
    expect(
      settingsFromRows([
        { key: 'free_period', value: 'yes' },
        { key: 'exam.default_max_attempts', value: 99 },
      ]),
    ).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps the consent public and the exam defaults private', () => {
    const rows = rowsFromSettings(settings);
    expect(rows.find((r) => r.key === 'consent.guardian')?.is_public).toBe(true);
    expect(rows.find((r) => r.key === 'exam.default_time_limit_s')?.is_public).toBe(false);
  });
});
