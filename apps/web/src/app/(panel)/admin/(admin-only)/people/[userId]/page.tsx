import type { Metadata } from 'next';
import { z } from 'zod';

import { getCurrentStaff } from '@/lib/access';
import {
  PersonNotFound,
  PersonScreen,
  addChild,
  deleteChild,
  deleteFamily,
  getGuardianConsent,
  getPerson,
  makeChildCode,
  resendInvite,
  resetTwoStep,
  setDeactivated,
  setPro,
  signOutChild,
} from '@/features/people';
import { env } from '@/lib/env';
import { featureOn } from '@/lib/feature-switches';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.people.title };

const actions = {
  setDeactivated,
  resendInvite,
  resetTwoStep,
  deleteFamily,
  addChild,
  setPro,
  makeChildCode,
  signOutChild,
  deleteChild,
};

export default async function PersonPage({ params }: PageProps<'/admin/people/[userId]'>) {
  const { userId } = await params;
  const id = z.uuid().safeParse(userId);
  const [detail, staff, teachersOn, invitesOn, consent] = await Promise.all([
    id.success ? getPerson(id.data) : null,
    getCurrentStaff(),
    featureOn('teachers'),
    featureOn('parent_invites'),
    getGuardianConsent().catch(() => null),
  ]);
  if (!detail || !staff) return <PersonNotFound />;
  return (
    <PersonScreen
      detail={detail}
      viewerId={staff.id}
      switches={{ teachersOn, parentWebOn: env.parentWeb && invitesOn }}
      consent={consent}
      actions={actions}
    />
  );
}
