// The Plan page in the gallery, with invented families and prices.
import type { ParentBillingState } from '@ig-skool/shared';

import { mockSignOut } from '@/features/panel';
import { ParentShell } from '@/features/parent';
import { ROUTES } from '@/lib/access/routes';
import { galleryEntry, type GalleryEntry, type GalleryScreenId } from '@/ui/gallery/entry';
import { mockSubscribe } from '../api/mock-actions';
import { mockKid, mockPlans, mockState } from '../model/gallery-mocks';
import { planView } from '../model/offer';
import { PlanScreen } from './plan-screen';

const ends = '2027-01-20T10:00:00Z';
const paying = {
  free_period: false,
  level: 2,
  route: 'mock',
  status: 'active',
  renews_at: ends,
  kids: [mockKid(1, { access: 'pro', open: true }), mockKid(2, { access: 'pro', open: true })],
};
const choosing = {
  free_period: false,
  web_payments: true,
  kids: [mockKid(1, { access: 'trial', open: true, access_ends_at: ends }), mockKid(2)],
};

function entry(id: GalleryScreenId, over: Partial<ParentBillingState>): GalleryEntry {
  const state = mockState(over);
  return galleryEntry(id, () => (
    <ParentShell user="Nadia Kamal" signOut={mockSignOut} activeHref={ROUTES.plan}>
      <PlanScreen state={state} view={planView(state, mockPlans, true)} subscribe={mockSubscribe} />
    </ParentShell>
  ));
}

export const billingGallery: GalleryEntry[] = [
  entry('plan-free', {}),
  entry('plan-choose', choosing),
  entry('plan-current', paying),
  entry('plan-closed', { free_period: false }),
];
