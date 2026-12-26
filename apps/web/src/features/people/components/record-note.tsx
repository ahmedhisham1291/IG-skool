import { strings } from '@/strings';
import { LocalTime } from '@/ui/local-time';
import type { AdminRecord } from '../model/types';

const t = strings.people.record;

/** Which admin did it, when and why, from the audit log: for admins only. */
function RecordNote({ record }: { record: AdminRecord }) {
  return (
    <p className="mt-1 text-text-muted type-caption">
      {t.by(record.by)} <LocalTime iso={record.at} />
      {record.reason ? `. ${t.reason(record.reason)}` : null}
    </p>
  );
}

export { RecordNote };
