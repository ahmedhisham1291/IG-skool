// Review B-8: admin_people() names a person's second steps from our own tables ('phone' for a
// verified WhatsApp number, 'totp' for an authenticator app). A row with a step offers the admin
// "Reset second step"; a row without one does not.

import { describe, expect, it, vi } from 'vitest';

import { personActions } from '../model/person';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' }, gallery: false },
}));

const { toPerson } = await import('./queries');

const admin = '10000000-0000-4000-8000-000000000001';
type Row = Parameters<typeof toPerson>[0];
const row = (second_steps: string[]): Row =>
  ({
    id: '10000000-0000-4000-8000-000000000005',
    role: 'parent',
    display_name: 'Hoda',
    username: null,
    parent_id: null,
    parent_name: null,
    deactivated_at: null,
    created_at: '2026-12-01T00:00:00Z',
    email: 'hoda@family.example',
    last_sign_in_at: '2026-12-10T00:00:00Z',
    invite_pending: false,
    second_steps,
    kid_count: 1,
    total_count: 1,
  }) as unknown as Row;

describe('second steps from admin_people', () => {
  it('reads both words of the database', () => {
    expect(toPerson(row(['phone', 'totp'])).secondSteps).toEqual(['phone', 'totp']);
  });

  it('offers the reset to a parent with a WhatsApp step or an authenticator app', () => {
    expect(personActions(toPerson(row(['phone'])), admin).resetTwoStep).toBe(true);
    expect(personActions(toPerson(row(['totp'])), admin).resetTwoStep).toBe(true);
  });

  it('does not offer it to a parent without a second step', () => {
    expect(personActions(toPerson(row([])), admin).resetTwoStep).toBe(false);
  });
});
