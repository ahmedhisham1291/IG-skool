import { PeopleScreen, parsePeopleFilters } from '@/features/people';

export default function Loading() {
  return <PeopleScreen state={{ kind: 'loading' }} filters={parsePeopleFilters({})} />;
}
