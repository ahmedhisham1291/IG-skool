import type { Metadata } from 'next';

import {
  PeopleScreen,
  addChild,
  getGuardianConsent,
  inviteParent,
  inviteTeacher,
  listPeople,
  parsePeopleFilters,
  type PeopleState,
} from '@/features/people';
import { getCurrentStaff } from '@/lib/access';
import { env } from '@/lib/env';
import { featureOn } from '@/lib/feature-switches';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.people.title };

export default async function PeoplePage({ searchParams }: PageProps<'/admin/people'>) {
  const filters = parsePeopleFilters(await searchParams);
  const [state, teachersOn, invitesOn, staff, consent] = await Promise.all([
    listPeople(filters).then(
      (page): PeopleState => ({ kind: 'ready', page }),
      (): PeopleState => ({ kind: 'error' }),
    ),
    featureOn('teachers'),
    featureOn('parent_invites'),
    getCurrentStaff(),
    // Without the text no child can be added; the list still shows.
    getGuardianConsent().catch(() => null),
  ]);
  return (
    <PeopleScreen
      state={state}
      filters={filters}
      inviteTeacher={teachersOn ? inviteTeacher : undefined}
      inviteParent={env.parentWeb && invitesOn ? inviteParent : undefined}
      ownChildren={staff ? { adminId: staff.id, addChild, consent } : undefined}
    />
  );
}
