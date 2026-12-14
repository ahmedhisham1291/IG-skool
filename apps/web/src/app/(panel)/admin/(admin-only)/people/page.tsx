import type { Metadata } from 'next';

import {
  PeopleScreen,
  inviteTeacher,
  listPeople,
  parsePeopleFilters,
  type PeopleState,
} from '@/features/people';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.people.title };

export default async function PeoplePage({ searchParams }: PageProps<'/admin/people'>) {
  const filters = parsePeopleFilters(await searchParams);
  const state: PeopleState = await listPeople(filters).then(
    (page): PeopleState => ({ kind: 'ready', page }),
    (): PeopleState => ({ kind: 'error' }),
  );
  return <PeopleScreen state={state} filters={filters} inviteTeacher={inviteTeacher} />;
}
