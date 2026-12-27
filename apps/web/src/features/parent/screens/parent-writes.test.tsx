// @vitest-environment jsdom
// What a parent can change on the website: add a child, and the weekly email.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { mockConsentText, mockFamily, mockNewChild } from '../model/gallery-mocks';
import { FamilyScreen } from './family-screen';
import { ParentSettingsScreen } from './settings-screen';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
afterEach(cleanup);

const t = strings.parent;
const done = async () => ({ ok: true as const, data: undefined });
const wrap = (node: ReactNode) => render(<ToastProvider>{node}</ToastProvider>);

describe('Add a child', () => {
  it('is offered once, with and without children, next to how the child signs in', () => {
    for (const kids of [[], mockFamily]) {
      wrap(<FamilyScreen kids={kids} addChild={{ action: done, consent: mockConsentText }} />);
      expect(screen.getAllByRole('button', { name: t.addChild.open })).toHaveLength(1);
      expect(screen.getByText(t.childSignIn.body)).toBeTruthy();
      cleanup();
    }
  });

  it('sends the version of the consent text that was shown, and says why it was refused', async () => {
    const action = vi.fn(async () => ({ ok: false as const, code: 'conflict' as const }));
    wrap(
      <FamilyScreen
        kids={[]}
        addChild={{ action, consent: mockConsentText, initial: { values: mockNewChild } }}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: strings.people.addChild.submit }));
    expect(await screen.findByText(t.addChild.failures.conflict!)).toBeTruthy();
    expect(action).toHaveBeenCalledWith({
      firstName: 'Salma',
      username: 'salma_h',
      schoolYear: 8,
      consentVersion: mockConsentText.version,
      agreed: true,
    });
  });
});

describe('Settings', () => {
  const weekly = () => screen.getByRole<HTMLInputElement>('switch');

  it('saves the weekly email at once', async () => {
    const action = vi.fn(done);
    wrap(
      <ParentSettingsScreen state={{ kind: 'ready', weeklyEmail: true }} setWeeklyEmail={action} />,
    );
    fireEvent.click(weekly());
    await waitFor(() => expect(action).toHaveBeenCalledWith({ on: false }));
    expect(weekly().checked).toBe(false);
  });

  it('puts the switch back when the change is refused', async () => {
    const action = vi.fn(async () => ({ ok: false as const, code: 'unavailable' as const }));
    wrap(
      <ParentSettingsScreen state={{ kind: 'ready', weeklyEmail: true }} setWeeklyEmail={action} />,
    );
    fireEvent.click(weekly());
    await waitFor(() => expect(action).toHaveBeenCalled());
    await waitFor(() => expect(weekly().checked).toBe(true));
  });

  it('shows no switch while the email is off for everyone, or did not load', () => {
    for (const state of [{ kind: 'off' as const }, { kind: 'error' as const, code: 'GE-201' }]) {
      wrap(<ParentSettingsScreen state={state} setWeeklyEmail={vi.fn(done)} />);
      expect(screen.queryByRole('switch')).toBeNull();
      cleanup();
    }
  });
});
