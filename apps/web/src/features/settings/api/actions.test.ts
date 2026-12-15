// The settings action: only admins save, an unknown feature switch is refused, and a changed
// switch is written as a public feature.<name> row (the apps read only public keys).

import { FEATURE_DEFAULTS, type AdminSettings } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' } },
}));

const state: { role: string; upserts: unknown[] } = { role: 'admin', upserts: [] };
vi.mock('@/lib/access', () => ({
  getCurrentStaff: async () => ({ id: 'staff', email: '', displayName: 'Dina', role: state.role }),
}));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    from: () => ({
      select: () => ({
        in: async () => ({
          data: [{ key: 'consent.guardian', value: { version: 'v1', text: 'I agree.' } }],
          error: null,
        }),
      }),
      upsert: async (rows: unknown) => {
        state.upserts.push(rows);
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

beforeEach(() => {
  state.role = 'admin';
  state.upserts = [];
});

describe('saveSettings and the feature switches', () => {
  it('writes only the changed switch, as a public row', async () => {
    const input = { ...settings, features: { ...settings.features, notifications: false } };
    const result = await saveSettings(input);
    expect(result).toEqual({ ok: true, data: input });
    expect(state.upserts).toEqual([
      [{ key: 'feature.notifications', value: false, is_public: true }],
    ]);
  });

  it('refuses everyone but an admin and writes nothing', async () => {
    for (const role of ['editor', 'teacher']) {
      state.role = role;
      const result = await saveSettings({
        ...settings,
        features: { ...settings.features, weekly_email: false },
      });
      expect(result).toMatchObject({ ok: false, code: 'forbidden' });
    }
    expect(state.upserts).toEqual([]);
  });

  it('refuses an unknown switch and a switch that is not true or false', async () => {
    const unknown = { ...settings, features: { ...settings.features, everything: false } };
    expect(await saveSettings(unknown as AdminSettings)).toEqual({
      ok: false,
      code: 'bad_request',
    });
    const notBoolean = { ...settings, features: { ...settings.features, notifications: 'off' } };
    expect(await saveSettings(notBoolean as unknown as AdminSettings)).toEqual({
      ok: false,
      code: 'bad_request',
    });
    expect(state.upserts).toEqual([]);
  });
});
