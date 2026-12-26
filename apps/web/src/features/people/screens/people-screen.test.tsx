// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ToastProvider } from '@/ui/toast';
import { parsePeopleFilters } from '../model/filters';
import { PeopleScreen } from './people-screen';

// Typed here so the file typechecks before the screen takes the action (the failing-first commit).
type InviteTeacherAction = (input: {
  email: string;
  displayName: string;
}) => Promise<{ ok: true; data: { userId: string } } | { ok: false; code: 'conflict' }>;
const Screen = PeopleScreen as unknown as React.ComponentType<
  React.ComponentProps<typeof PeopleScreen> & { inviteTeacher: InviteTeacherAction }
>;

// "Invite a teacher" on the People screen (review E-5).

const refresh = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh, push: vi.fn() }),
  usePathname: () => '/admin/people',
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const state = { kind: 'ready' as const, page: { rows: [], total: 0 } };
const teacherId = '10000000-0000-4000-8000-000000000009';

function open(inviteTeacher: InviteTeacherAction) {
  render(
    <ToastProvider>
      <Screen state={state} filters={parsePeopleFilters({})} inviteTeacher={inviteTeacher} />
    </ToastProvider>,
  );
  fireEvent.click(screen.getAllByRole('button', { name: 'Invite a teacher' })[0]!);
}

async function fill(email: string, name: string) {
  fireEvent.change(await screen.findByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: name } });
  fireEvent.click(screen.getByRole('button', { name: 'Send invite' }));
}

describe('Invite a teacher', () => {
  it('is not offered, and no Teachers tab is shown, while teachers are off', () => {
    render(
      <ToastProvider>
        <PeopleScreen state={state} filters={parsePeopleFilters({})} />
      </ToastProvider>,
    );
    expect(document.body.textContent).toContain('Parents');
    expect(document.body.textContent).not.toMatch(/teacher|class/i);
  });

  it('sends the invite, says so and refreshes the list', async () => {
    const invite = vi.fn(async () => ({ ok: true as const, data: { userId: teacherId } }));
    open(invite);
    await fill('karim@school.example', 'Karim');
    await waitFor(() =>
      expect(invite).toHaveBeenCalledWith({ email: 'karim@school.example', displayName: 'Karim' }),
    );
    expect(await screen.findByText(/Invite sent/)).toBeTruthy();
    expect(refresh).toHaveBeenCalled();
  });

  it('checks the form before sending', async () => {
    const invite = vi.fn<InviteTeacherAction>();
    open(invite);
    await fill('not an email', '');
    expect(await screen.findByText('Enter an email like name@school.com.')).toBeTruthy();
    expect(invite).not.toHaveBeenCalled();
  });

  it('tells the admin when the address already has an account, keeping what was typed', async () => {
    const invite = vi.fn(async () => ({ ok: false as const, code: 'conflict' as const }));
    open(invite);
    await fill('karim@school.example', 'Karim');
    expect(await screen.findByText(/already has an account/)).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe('karim@school.example');
    expect(refresh).not.toHaveBeenCalled();
  });
});
