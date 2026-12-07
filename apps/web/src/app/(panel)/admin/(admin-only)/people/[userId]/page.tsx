import type { Metadata } from 'next';
import { z } from 'zod';

import { getCurrentStaff } from '@/features/access';
import {
  PersonNotFound,
  PersonScreen,
  getPerson,
  resendInvite,
  resetKidPassword,
  resetTwoStep,
  setDeactivated,
} from '@/features/people';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.people.title };

const actions = { setDeactivated, resendInvite, resetKidPassword, resetTwoStep };

export default async function PersonPage({ params }: PageProps<'/admin/people/[userId]'>) {
  const { userId } = await params;
  const id = z.uuid().safeParse(userId);
  const [detail, staff] = await Promise.all([
    id.success ? getPerson(id.data) : null,
    getCurrentStaff(),
  ]);
  if (!detail || !staff) return <PersonNotFound />;
  return <PersonScreen detail={detail} viewerId={staff.id} actions={actions} />;
}
