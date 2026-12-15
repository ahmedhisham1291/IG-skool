// The settings action: only admins save, an unknown feature switch is refused, a changed switch is
// written as a public feature.<name> row (the apps read only public keys), and a save writes only
// the keys its page changed, refused with `conflict` when one of them changed meanwhile (C-W2).

import { FEATURE_DEFAULTS, type AdminSettings } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' } },
}));

type Row = { key: string; value: unknown; is_public?: boolean };
const state: { role: string; upserts: Row[][]; refuse: string | null } = {
  role: 'admin',
  upserts: [],
  refuse: null,
};
// The stored app_settings rows; a missing row reads as the default.
const db = new Map<string, unknown>();
vi.mock('@/lib/access', () => ({
  getCurrentStaff: async () => ({ id: 'staff', email: '', displayName: 'Dina', role: state.role }),
}));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    from: () => ({
      select: () => ({
        in: async () => ({ data: [...db].map(([key, value]) => ({ key, value })), error: null }),
      }),
      upsert: async (rows: Row[]) => {
        if (state.refuse) return { error: { code: state.refuse } };
        state.upserts.push(rows);
        for (const row of rows) db.set(row.key, row.value);
        return { error: null };
      },
    }),
  }),
}));

const { saveSettings } = await import('./actions');

const settings: AdminSettings = {
  free_period: true,
  features: { ...FEATURE_DEFAULTS },
  exam_time_limit_s: 1800,
  exam_max_attempts: 2,
  guardian_consent: { version: 'v1', text: 'I agree.' },
};
const withSwitch = (s: AdminSettings, name: keyof typeof FEATURE_DEFAULTS, on: boolean) => ({
  ...s,
  features: { ...s.features, [name]: on },
});

beforeEach(() => {
  state.role = 'admin';
  state.upserts = [];
  state.refuse = null;
  db.clear();
  db.set('consent.guardian', { version: 'v1', text: 'I agree.' });
  db.set('exam.default_time_limit_s', 1800);
});

describe('saveSettings and the feature switches', () => {
  it('writes only the changed switch, as a public row', async () => {
    const wanted = withSwitch(settings, 'notifications', false);
    const result = await saveSettings({ loaded: settings, wanted });
    expect(result).toEqual({ ok: true, data: wanted });
    expect(state.upserts).toEqual([
      [{ key: 'feature.notifications', value: false, is_public: true }],
    ]);
  });

  it('refuses everyone but an admin and writes nothing', async () => {
    for (const role of ['editor', 'teacher']) {
      state.role = role;
      const wanted = withSwitch(settings, 'weekly_email', false);
      const result = await saveSettings({ loaded: settings, wanted });
      expect(result).toMatchObject({ ok: false, code: 'forbidden' });
    }
    expect(state.upserts).toEqual([]);
  });

  it('refuses an unknown switch, a switch that is not true or false, and a bare form', async () => {
    const unknown = { ...settings, features: { ...settings.features, everything: false } };
    expect(await saveSettings({ loaded: settings, wanted: unknown as AdminSettings })).toEqual({
      ok: false,
      code: 'bad_request',
    });
    const notBoolean = { ...settings, features: { ...settings.features, notifications: 'off' } };
    expect(
      await saveSettings({ loaded: settings, wanted: notBoolean as unknown as AdminSettings }),
    ).toEqual({ ok: false, code: 'bad_request' });
    const bare = settings as unknown as Parameters<typeof saveSettings>[0];
    expect(await saveSettings(bare)).toEqual({ ok: false, code: 'bad_request' });
    expect(state.upserts).toEqual([]);
  });
});

describe('two admins with pages loaded at different times', () => {
  it('a stale page that changes only the time limit leaves the other admin change alone', async () => {
    // Admin B, during an incident: notifications off, and guardian consent version 2.
    const fromB = {
      ...withSwitch(settings, 'notifications', false),
      guardian_consent: { version: 'v2', text: 'New words.' },
    };
    expect(await saveSettings({ loaded: settings, wanted: fromB })).toMatchObject({ ok: true });
    // Admin A, whose page was loaded before, changes only the exam time limit.
    const result = await saveSettings({
      loaded: settings,
      wanted: { ...settings, exam_time_limit_s: 2400 },
    });
    expect(db.get('feature.notifications')).toBe(false);
    expect(db.get('consent.guardian')).toEqual({ version: 'v2', text: 'New words.' });
    expect(db.get('exam.default_time_limit_s')).toBe(2400);
    // A's page gets the settings as stored, B's changes included.
    expect(result).toEqual({ ok: true, data: { ...fromB, exam_time_limit_s: 2400 } });
    expect(state.upserts.at(-1)).toEqual([
      { key: 'exam.default_time_limit_s', value: 2400, is_public: false },
    ]);
  });

  it('keeps both when they change different switches', async () => {
    await saveSettings({ loaded: settings, wanted: withSwitch(settings, 'notifications', false) });
    await saveSettings({ loaded: settings, wanted: withSwitch(settings, 'weekly_email', false) });
    expect(db.get('feature.notifications')).toBe(false);
    expect(db.get('feature.weekly_email')).toBe(false);
  });

  it('refuses the second change of the same key with conflict and writes nothing', async () => {
    await saveSettings({ loaded: settings, wanted: { ...settings, exam_time_limit_s: 2400 } });
    const second = await saveSettings({
      loaded: settings,
      wanted: { ...withSwitch(settings, 'weekly_email', false), exam_time_limit_s: 3000 },
    });
    expect(second).toEqual({ ok: false, code: 'conflict' });
    expect(db.get('exam.default_time_limit_s')).toBe(2400);
    expect(db.has('feature.weekly_email')).toBe(false);
  });

  it('accepts the same change made twice', async () => {
    const wanted = withSwitch(settings, 'notifications', false);
    await saveSettings({ loaded: settings, wanted });
    expect(await saveSettings({ loaded: settings, wanted })).toEqual({ ok: true, data: wanted });
    expect(state.upserts).toHaveLength(1);
  });

  it('refuses a stale page that publishes its own consent version after another one', async () => {
    const v2 = { ...settings, guardian_consent: { version: 'v2', text: 'New words.' } };
    await saveSettings({ loaded: settings, wanted: v2 });
    const other = { ...settings, guardian_consent: { version: 'v3', text: 'Other words.' } };
    expect(await saveSettings({ loaded: settings, wanted: other })).toEqual({
      ok: false,
      code: 'conflict',
    });
    expect(db.get('consent.guardian')).toEqual({ version: 'v2', text: 'New words.' });
  });

  it('answers bad_request when the version was already published with other words', async () => {
    state.refuse = '23505';
    const reused = { ...settings, guardian_consent: { version: 'v0', text: 'New words.' } };
    expect(await saveSettings({ loaded: settings, wanted: reused })).toEqual({
      ok: false,
      code: 'bad_request',
    });
  });
});
