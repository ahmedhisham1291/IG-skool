import type { Metadata } from 'next';
import { z } from 'zod';

import { getCurrentStaff } from '@/lib/access';
import {
  PersonNotFound,
  PersonScreen,
  getPerson,
  resendInvite,
  resetTwoStep,
  setDeactivated,
} from '@/features/people';
import { featureOn } from '@/lib/feature-switches';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.people.title };

const actions = { setDeactivated, resendInvite, resetTwoStep };

export default async function PersonPage({ params }: PageProps<'/admin/people/[userId]'>) {
  const { userId } = await params;
  const id = z.uuid().safeParse(userId);
  const [detail, staff, teachersOn] = await Promise.all([
    id.success ? getPerson(id.data) : null,
    getCurrentStaff(),
    featureOn('teachers'),
  ]);
  if (!detail || !staff) return <PersonNotFound />;
  return (
    <PersonScreen detail={detail} viewerId={staff.id} teachersOn={teachersOn} actions={actions} />
  );
}
