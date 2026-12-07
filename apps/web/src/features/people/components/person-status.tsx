import { strings } from '@/strings';
import { Chip } from '@/ui/chip';
import { personStatus } from '../model/person';
import type { Person } from '../model/types';

const TONE = { active: 'success', deactivated: 'danger', invited: 'info' } as const;

function PersonStatus({ person }: { person: Person }) {
  const status = personStatus(person);
  return <Chip tone={TONE[status]}>{strings.people.status[status]}</Chip>;
}

export { PersonStatus };
