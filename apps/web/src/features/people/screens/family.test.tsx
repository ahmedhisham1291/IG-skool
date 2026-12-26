// @vitest-environment jsdom
// The families an admin adds (docs/adr/0130): the statement about the consent, the code shown
// once, and what is offered for whose child.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { AddChild } from '../components/add-child';
import { InvitePerson } from '../components/invite-person';
import { PersonActionsPanel } from '../components/person-actions';
import { MOCK_ADMIN_ID, mockConsentText, mockKidDetail } from '../model/gallery-mocks';
import { PersonScreen } from './person-screen';

vi.mock('server-only', () => ({}));
const push = vi.fn();
const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, push }) }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.people;
const ok = async () => ({ ok: true as const, data: undefined });
const parent = { id: '10000000-0000-4000-8000-000000000005', name: 'Hana' };
const wrap = (node: React.ReactNode) => render(<ToastProvider>{node}</ToastProvider>);
const actionsMock = () => ({
  setDeactivated: vi.fn(ok),
  resendInvite: vi.fn(ok),
  resetTwoStep: vi.fn(ok),
  deleteFamily: vi.fn(ok),
  addChild: vi.fn(ok),
  setPro: vi.fn(ok),
  makeChildCode: vi.fn(async () => ({
    ok: true as const,
    data: { code: '12345678', expiresAt: '2026-12-07T09:10:00Z' },
  })),
  signOutChild: vi.fn(ok),
  deleteChild: vi.fn(ok),
});

async function fillChild() {
  fireEvent.change(await screen.findByLabelText(t.addChild.firstName), {
    target: { value: 'Salma' },
  });
  fireEvent.change(screen.getByLabelText(t.addChild.username), { target: { value: 'salma_h' } });
  fireEvent.change(screen.getByLabelText(t.addChild.schoolYear), { target: { value: '8' } });
}
const send = () => fireEvent.click(screen.getByRole('button', { name: t.addChild.submit }));

describe('Invite a parent', () => {
  it('asks for the address twice and sends it once they are the same', async () => {
    const action = vi.fn(async () => ({ ok: true as const, data: { userId: parent.id } }));
    wrap(<InvitePerson who="parent" action={action} />);
    fireEvent.click(screen.getByRole('button', { name: t.inviteParent.open }));
    const type = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    type(t.invite.email, 'hana@family.example');
    type(t.invite.repeatEmail, 'hanna@family.example');
    type(t.invite.name, 'Hana');
    const submit = () => fireEvent.click(screen.getByRole('button', { name: t.invite.submit }));
    submit();
    expect(await screen.findByText(t.invite.validation.emailDiffers)).toBeTruthy();
    expect(action).not.toHaveBeenCalled();
    type(t.invite.repeatEmail, 'Hana@family.example ');
    submit();
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith({ email: 'hana@family.example', displayName: 'Hana' }),
    );
  });
});

describe('Add a child', () => {
  it('warns while the address of the parent is not confirmed by its owner', () => {
    const unconfirmed = { ...parent, unconfirmedEmail: 'hana@family.example' };
    wrap(<AddChild action={vi.fn(ok)} parent={unconfirmed} consent={mockConsentText} />);
    fireEvent.click(screen.getByRole('button', { name: t.addChild.openForParent }));
    expect(screen.getByText(t.addChild.unconfirmed('hana@family.example'))).toBeTruthy();
  });

  it('shows the consent text and adds nobody until the statement is ticked', async () => {
    const action = vi.fn(ok);
    wrap(<AddChild action={action} parent={parent} consent={mockConsentText} />);
    fireEvent.click(screen.getByRole('button', { name: t.addChild.openForParent }));
    await fillChild();
    expect(screen.getByRole('region', { name: t.addChild.consentTitle }).textContent).toBe(
      mockConsentText.text,
    );
    send();
    expect(await screen.findByText(t.addChild.validation.agreed)).toBeTruthy();
    expect(action).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText(t.addChild.agreedForParent('Hana')));
    send();
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith({
        parentId: parent.id,
        firstName: 'Salma',
        username: 'salma_h',
        schoolYear: 8,
        consentVersion: mockConsentText.version,
        agreed: true,
      }),
    );
    expect(refresh).toHaveBeenCalled();
  });

  it("adds to the admin's own account without naming a parent", async () => {
    const action = vi.fn(ok);
    wrap(<AddChild action={action} consent={mockConsentText} />);
    fireEvent.click(screen.getByRole('button', { name: t.addChild.openOwn }));
    await fillChild();
    fireEvent.click(screen.getByLabelText(t.addChild.agreedOwn));
    send();
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith(expect.objectContaining({ parentId: null })),
    );
  });

  it('cannot be sent while no consent text is published', async () => {
    wrap(<AddChild action={vi.fn(ok)} parent={parent} consent={null} />);
    fireEvent.click(screen.getByRole('button', { name: t.addChild.openForParent }));
    expect(await screen.findByText(t.addChild.noConsent)).toBeTruthy();
    expect(screen.getByRole('button', { name: t.addChild.submit })).toHaveProperty(
      'disabled',
      true,
    );
  });
});

describe('a child on the person page', () => {
  it("offers a code, and nothing else of another family's child", async () => {
    const actions = actionsMock();
    wrap(
      <PersonActionsPanel
        person={mockKidDetail.person}
        viewerId={MOCK_ADMIN_ID}
        actions={actions}
      />,
    );
    expect(screen.queryByRole('button', { name: t.child.remove })).toBeNull();
    expect(screen.queryByRole('button', { name: t.child.signOut })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: t.child.code }));
    expect((await screen.findByLabelText(t.child.codeLabel)).textContent).toBe('1234 5678');
    fireEvent.click(screen.getByRole('button', { name: t.child.codeClose }));
    await waitFor(() => expect(screen.queryByLabelText(t.child.codeLabel)).toBeNull());
  });

  it("deletes a child of the admin's own account after asking, and leaves the page", async () => {
    const actions = actionsMock();
    const own = { ...mockKidDetail.person, parentId: MOCK_ADMIN_ID };
    wrap(<PersonActionsPanel person={own} viewerId={MOCK_ADMIN_ID} actions={actions} />);
    fireEvent.click(screen.getByRole('button', { name: t.child.remove }));
    expect(await screen.findByText(t.child.removeTitle(own.displayName))).toBeTruthy();
    expect(actions.deleteChild).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole('button', { name: t.child.remove }).at(-1)!);
    await waitFor(() => expect(actions.deleteChild).toHaveBeenCalledWith({ childId: own.id }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/people'));
  });

  it("offers no new child on a child's page or under a deactivated parent", () => {
    const { family } = mockKidDetail;
    const off = { ...family!.parent!, deactivatedAt: '2026-12-02T00:00:00Z' };
    for (const detail of [mockKidDetail, { person: off, family }]) {
      wrap(
        <PersonScreen
          detail={detail}
          viewerId={MOCK_ADMIN_ID}
          consent={mockConsentText}
          actions={actionsMock()}
        />,
      );
      expect(screen.queryByRole('button', { name: t.addChild.openForParent })).toBeNull();
      cleanup();
    }
  });
});

describe('Pro given by an admin', () => {
  const panel = (person: typeof mockKidDetail.person, actions = actionsMock()) => {
    wrap(<PersonActionsPanel person={person} viewerId={MOCK_ADMIN_ID} actions={actions} />);
    return actions;
  };

  it('asks for a reason, and sends the last moment of the chosen day', async () => {
    const actions = panel(mockKidDetail.person);
    fireEvent.click(screen.getByRole('button', { name: t.pro.give }));
    const confirm = () =>
      fireEvent.click(screen.getAllByRole('button', { name: t.pro.give }).at(-1)!);
    fireEvent.change(await screen.findByLabelText(t.pro.lastDay), {
      target: { value: '2099-06-30' },
    });
    confirm();
    expect(await screen.findByText(t.pro.reasonMissing)).toBeTruthy();
    expect(actions.setPro).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(t.pro.reason), { target: { value: 'a good reason' } });
    confirm();
    await waitFor(() =>
      expect(actions.setPro).toHaveBeenCalledWith({
        childId: mockKidDetail.person.id,
        pro: true,
        reason: 'a good reason',
        endsAt: new Date(2099, 5, 30, 23, 59, 59).toISOString(),
      }),
    );
  });

  it('is taken back from a child who has it, saying what a paid plan keeps', async () => {
    panel({ ...mockKidDetail.person, access: 'grant', paid: true });
    expect(screen.queryByRole('button', { name: t.pro.give })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: t.pro.remove }));
    expect(await screen.findByText(t.pro.removeBodyPaid)).toBeTruthy();
    expect(screen.queryByLabelText(t.pro.lastDay)).toBeNull();
  });

  it('is not offered for a paid place, which an admin cannot remove', () => {
    panel({ ...mockKidDetail.person, access: 'pro', paid: true });
    expect(screen.queryByRole('button', { name: t.pro.remove })).toBeNull();
  });
});
