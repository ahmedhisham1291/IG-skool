// @vitest-environment jsdom
// The parent chooses children, sees what it costs before paying, and never types a card here.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import type { PlanPage } from '../model/plan';
import { PlanScreen, type PlanActions } from './plan-screen';

afterEach(cleanup);

const t = strings.billing;
const prices = { 'pro1.monthly': 50000, 'pro2.monthly': 100000, 'pro1.yearly': 500000 };
const kid = (id: string, seat = false) => ({
  id,
  name: id,
  seat,
  seatAfter: null,
  granted: false,
});
const actions = () => ({
  startCheckout: vi.fn<PlanActions['startCheckout']>(async () => ({
    ok: false,
    code: 'not_configured',
  })),
  changePlan: vi.fn<PlanActions['changePlan']>(async () => ({
    ok: true,
    data: {
      change: 'kids_changed',
      level: 1,
      pending_level: null,
      renews_at: null,
      charged_cents: 0,
    },
  })),
  cancelPlan: vi.fn<PlanActions['cancelPlan']>(async () => ({ ok: false, code: 'refund_closed' })),
});
const show = (page: PlanPage, on = actions()) => {
  render(
    <ToastProvider>
      <PlanScreen page={page} actions={on} />
    </ToastProvider>,
  );
  return on;
};
const button = (name: string) => screen.getByRole('button', { name });
const tick = (name: string) => fireEvent.click(screen.getByRole('checkbox', { name }));

const running = (movesLeft = 2): PlanPage => ({
  kind: 'running',
  kids: [kid('Omar', true), kid('Sara')],
  prices,
  plan: {
    seats: 1,
    interval: 'month',
    renewsAt: '2099-01-31T00:00:00Z',
    paymentFailed: false,
    movesLeft,
    pending: null,
  },
});

describe('while everything is free', () => {
  it('has no button and no price', () => {
    show({ kind: 'free' });
    expect(screen.getByText(t.free.title)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(document.body.textContent).not.toMatch(/EGP/);
  });
});

describe('buying', () => {
  it('needs a child, shows the price of the children chosen, and sends only the choice', async () => {
    const on = show({ kind: 'choose', kids: [kid('Omar'), kid('Sara')], prices });
    expect(button(t.buy.submit)).toHaveProperty('disabled', true);
    tick('Sara');
    expect(screen.getByText(t.buy.summary(['Sara'], '500 EGP a month'))).toBeTruthy();
    tick('Omar');
    expect(screen.getByText(t.buy.summary(['Omar', 'Sara'], '1,000 EGP a month'))).toBeTruthy();
    fireEvent.click(button(t.buy.submit));
    await waitFor(() => expect(screen.getByText(strings.errors.not_configured)).toBeTruthy());
    expect(on.startCheckout).toHaveBeenCalledWith({ kidIds: ['Omar', 'Sara'], interval: 'month' });
    expect(document.querySelectorAll('input[type="text"], input:not([type])')).toHaveLength(0);
  });
});

describe('the plan that runs', () => {
  it('asks before a move and says how many are left', async () => {
    const on = show(running());
    tick('Omar');
    tick('Sara');
    fireEvent.click(button(t.manage.save));
    expect(screen.getByText(t.manage.moves(1, 2))).toBeTruthy();
    expect(on.changePlan).not.toHaveBeenCalled();
    fireEvent.click(button(t.manage.confirm));
    await waitFor(() =>
      expect(on.changePlan).toHaveBeenCalledWith({ kidIds: ['Sara'], interval: 'month' }),
    );
  });

  it('does not ask the server for a move that is not left', () => {
    const on = show(running(0));
    tick('Omar');
    tick('Sara');
    fireEvent.click(button(t.manage.save));
    expect(screen.getByText(strings.errors.seat_moves_used)).toBeTruthy();
    fireEvent.click(button(t.manage.close));
    expect(on.changePlan).not.toHaveBeenCalled();
  });

  it('keeps the plan and says why when a refund is not possible any more', async () => {
    const on = show(running());
    fireEvent.click(button(t.cancel.open));
    tick(`${t.cancel.refund} ${t.cancel.refundHint}`);
    fireEvent.click(button(t.cancel.refundConfirm));
    await waitFor(() => expect(screen.getByText(strings.errors.refund_closed)).toBeTruthy());
    expect(on.cancelPlan).toHaveBeenCalledWith({ refund: true });
  });
});
