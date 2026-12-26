// The Plan page in the gallery.
import { planCodeFor } from '@ig-skool/shared';

import { mockSignOut } from '@/features/panel';
import { ParentShell } from '@/features/parent';
import { ROUTES } from '@/lib/access/routes';
import { galleryEntry, type GalleryEntry, type GalleryScreenId } from '@/ui/gallery/entry';
import { mockCancelPlan, mockChangePlan, mockStartCheckout } from '../api/mock-actions';
import type { PlanKid, PlanPage, Prices } from '../model/plan';
import { PlanScreen } from './plan-screen';

const actions = {
  startCheckout: mockStartCheckout,
  changePlan: mockChangePlan,
  cancelPlan: mockCancelPlan,
};

const id = (n: number) => `10000000-0000-4000-8000-00000000000${n}`;
const kid = (n: number, name: string, seat = false, seatAfter: boolean | null = null): PlanKid => ({
  id: id(n),
  name,
  seat,
  seatAfter,
  granted: false,
});
const prices: Prices = Object.fromEntries(
  Array.from({ length: 10 }, (_, i) => i + 1).flatMap((n) => [
    [planCodeFor(n, 'month'), n * 50_000],
    [planCodeFor(n, 'year'), n * 500_000],
  ]),
);
const running = {
  seats: 2,
  interval: 'month' as const,
  renewsAt: '2027-02-20T10:00:00Z',
  paymentFailed: false,
  movesLeft: 2,
  pending: null,
};

const entry = (screen: GalleryScreenId, page: PlanPage) =>
  galleryEntry(screen, () => (
    <ParentShell user="Nadia Kamal" signOut={mockSignOut} activeHref={ROUTES.plan}>
      <PlanScreen page={page} actions={actions} />
    </ParentShell>
  ));

export const billingGallery: GalleryEntry[] = [
  entry('plan-free', { kind: 'free' }),
  entry('plan-closed', { kind: 'closed' }),
  entry('plan-choose', {
    kind: 'choose',
    kids: [kid(1, 'Omar', true), kid(2, 'Sara', true), kid(3, 'Laila')],
    prices,
  }),
  entry('plan-running', {
    kind: 'running',
    kids: [kid(1, 'Omar', true), kid(2, 'Sara', true), kid(3, 'Laila')],
    prices,
    plan: running,
  }),
  entry('plan-waiting', {
    kind: 'running',
    kids: [kid(1, 'Omar', true, false), kid(2, 'Sara', true, true), kid(3, 'Laila', false, false)],
    prices,
    plan: { ...running, paymentFailed: true, pending: { interval: 'month', kids: [id(2)] } },
  }),
  entry('plan-ending', { kind: 'ending', endsAt: '2027-02-20T10:00:00Z', names: ['Omar', 'Sara'] }),
];
