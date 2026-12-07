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
};

const ok = vi.fn(async () => ({ ok: true as const, data: undefined }));
const actionsMock = () => ({
  setDeactivated: vi.fn(ok),
  resendInvite: vi.fn(ok),
  resetKidPassword: vi.fn(ok),
  resetTwoStep: vi.fn(ok),
});
const wrap = (node: React.ReactNode) => render(<ToastProvider>{node}</ToastProvider>);

describe('PersonActionsPanel', () => {
  it('resets a kid password from the dialog and signs nothing else', async () => {
    const actions = actionsMock();
    wrap(<PersonActionsPanel person={kid} viewerId={admin} actions={actions} />);
    expect(screen.queryByRole('button', { name: t.actions.resetTwoStep })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: t.actions.resetPassword }));
    fireEvent.change(await screen.findByLabelText(t.dialogs.newPassword), {
      target: { value: 'harbour lights 9' },
    });
    const confirm = screen.getAllByRole('button', { name: t.actions.resetPassword });
    fireEvent.click(confirm[confirm.length - 1]!);
    await waitFor(() =>
      expect(actions.resetKidPassword).toHaveBeenCalledWith({
        kidId: kid.id,
        password: 'harbour lights 9',
      }),
    );
    expect(await screen.findByText(t.toasts.passwordReset)).toBeTruthy();
  });

  it('deactivates after asking once, and shows a refusal from the server', async () => {
    const actions = actionsMock();
    actions.setDeactivated.mockResolvedValueOnce({ ok: false, code: 'forbidden' } as never);
    wrap(<PersonActionsPanel person={kid} viewerId={admin} actions={actions} />);
    fireEvent.click(screen.getByRole('button', { name: t.actions.deactivate }));
    expect(await screen.findByText(t.dialogs.deactivateTitle('Omar'))).toBeTruthy();
    const confirm = screen.getAllByRole('button', { name: t.actions.deactivate });
    fireEvent.click(confirm[confirm.length - 1]!);
    await waitFor(() =>
      expect(actions.setDeactivated).toHaveBeenCalledWith({ userId: kid.id, deactivated: true }),
    );
    expect(await screen.findByText(strings.errors.forbidden)).toBeTruthy();
    expect(refresh).not.toHaveBeenCalled();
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
});
