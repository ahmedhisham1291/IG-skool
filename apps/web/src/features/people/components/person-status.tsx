import { strings } from '@/strings';
import { Chip } from '@/ui/chip';
import { personStatus } from '../model/person';
import type { Person } from '../model/types';

const TONE = {
  active: 'success',
  deactivated: 'danger',
  withParent: 'danger',
  invited: 'info',
} as const;

function PersonStatus({ person }: { person: Person }) {
  const status = personStatus(person);
  const pro = person.access === 'grant' || person.access === 'pro';
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Chip tone={TONE[status]}>{strings.people.status[status]}</Chip>
      {pro ? <Chip tone="info">{strings.people.pro.chip}</Chip> : null}
    </span>
  );
}

export { PersonStatus };
