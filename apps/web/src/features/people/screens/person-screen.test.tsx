// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { PersonActionsPanel } from '../components/person-actions';
import type { Person } from '../model/types';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.people;
const admin = '10000000-0000-4000-8000-000000000001';
const kid: Person = {
  id: '10000000-0000-4000-8000-000000000007',
  role: 'kid',
  displayName: 'Omar',
  username: 'omar.m',
  parentId: '10000000-0000-4000-8000-000000000005',
  parentName: 'Hana',
  deactivatedAt: null,
  createdAt: '2026-12-01T00:00:00Z',
  email: null,
  lastSignInAt: null,
  invitePending: false,
  secondSteps: [],
  kidCount: 0,
  access: 'none',
  accessEndsAt: null,
  paid: false,
  parentDisabled: false,
};

const ok = vi.fn(async () => ({ ok: true as const, data: undefined }));
const actionsMock = () => ({
  setDeactivated: vi.fn(ok),
  resendInvite: vi.fn(ok),
  resetTwoStep: vi.fn(ok),
  deleteFamily: vi.fn(ok),
  addChild: vi.fn(ok),
  setPro: vi.fn(ok),
  makeChildCode: vi.fn(async () => ({
    ok: true as const,
    data: { code: '12121212', expiresAt: '2026-12-07T09:10:00Z' },
  })),
  signOutChild: vi.fn(ok),
  deleteChild: vi.fn(ok),
});
const wrap = (node: React.ReactNode) => render(<ToastProvider>{node}</ToastProvider>);

describe('PersonActionsPanel', () => {
  it('offers a kid no password reset and no second-step reset', async () => {
    const actions = actionsMock();
    wrap(<PersonActionsPanel person={kid} viewerId={admin} actions={actions} />);
    expect(screen.queryByRole('button', { name: t.actions.resetTwoStep })).toBeNull();
    expect(screen.queryByRole('button', { name: /password/i })).toBeNull();
    expect(screen.getByRole('button', { name: t.disable.disable })).toBeTruthy();
  });

  it('disables after asking once for a reason, and shows a refusal from the server', async () => {
    const actions = actionsMock();
    actions.setDeactivated.mockResolvedValueOnce({ ok: false, code: 'forbidden' } as never);
    wrap(<PersonActionsPanel person={kid} viewerId={admin} actions={actions} />);
    fireEvent.click(screen.getByRole('button', { name: t.disable.disable }));
    expect(await screen.findByText(t.disable.disableTitle('Omar'))).toBeTruthy();
    const confirm = screen.getAllByRole('button', { name: t.disable.disable });
    fireEvent.click(confirm[confirm.length - 1]!);
    expect(await screen.findByText(t.disable.reasonMissing)).toBeTruthy();
    expect(actions.setDeactivated).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(t.disable.reason), {
      target: { value: 'a good reason' },
    });
    fireEvent.click(confirm[confirm.length - 1]!);
    await waitFor(() =>
      expect(actions.setDeactivated).toHaveBeenCalledWith({
        userId: kid.id,
        deactivated: true,
        reason: 'a good reason',
      }),
    );
    expect(await screen.findByText(strings.errors.forbidden)).toBeTruthy();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('deletes the family of a disabled parent only after the word is typed', async () => {
    const actions = actionsMock();
    const parent: Person = { ...kid, role: 'parent', username: null, parentId: null, kidCount: 2 };
    wrap(<PersonActionsPanel person={parent} viewerId={admin} actions={actions} />);
    expect(screen.queryByRole('button', { name: t.disable.delete })).toBeNull();
    cleanup();
    const off = { ...parent, deactivatedAt: '2026-12-02T00:00:00Z' };
    wrap(<PersonActionsPanel person={off} viewerId={admin} actions={actions} />);
    fireEvent.click(screen.getByRole('button', { name: t.disable.delete }));
    const confirm = () =>
      fireEvent.click(screen.getAllByRole('button', { name: t.disable.delete }).at(-1)!);
    const field = await screen.findByLabelText(t.disable.deleteConfirm);
    confirm();
    expect(await screen.findByText(t.disable.deleteWordMissing)).toBeTruthy();
    expect(actions.deleteFamily).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: 'DELETE' } });
    confirm();
    await waitFor(() => expect(actions.deleteFamily).toHaveBeenCalledWith({ userId: off.id }));
  });

  it("offers nothing for the admin's own account", () => {
    wrap(
      <PersonActionsPanel
        person={{ ...kid, id: admin, role: 'admin', email: 'mona@school.example' }}
        viewerId={admin}
        actions={actionsMock()}
      />,
    );
    expect(screen.getByText(t.actions.none)).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('points an admin to "Forgot password?" when the invite can no longer be resent', async () => {
    const actions = actionsMock();
    actions.resendInvite.mockResolvedValueOnce({ ok: false, code: 'conflict' } as never);
    const teacher: Person = {
      ...kid,
      role: 'teacher',
      username: null,
      parentId: null,
      parentName: null,
      email: 'karim@school.example',
      invitePending: true,
    };
    wrap(
      <PersonActionsPanel
        person={teacher}
        viewerId={admin}
        switches={{ teachersOn: true }}
        actions={actions}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: t.actions.resendInvite }));
    expect(await screen.findByText(/Forgot password\?/)).toBeTruthy();
    expect(refresh).not.toHaveBeenCalled();
  });
});
