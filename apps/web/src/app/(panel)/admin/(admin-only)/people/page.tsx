import type { Metadata } from 'next';

import {
  PeopleScreen,
  inviteTeacher,
  listPeople,
  parsePeopleFilters,
  type PeopleState,
} from '@/features/people';
import { featureOn } from '@/lib/feature-switches';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.people.title };

export default async function PeoplePage({ searchParams }: PageProps<'/admin/people'>) {
  const filters = parsePeopleFilters(await searchParams);
  const [state, teachersOn] = await Promise.all([
    listPeople(filters).then(
      (page): PeopleState => ({ kind: 'ready', page }),
      (): PeopleState => ({ kind: 'error' }),
    ),
    featureOn('teachers'),
  ]);
  return (
    <PeopleScreen
      state={state}
      filters={filters}
      inviteTeacher={teachersOn ? inviteTeacher : undefined}
    />
  );
}
