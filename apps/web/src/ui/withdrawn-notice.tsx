import type { Withdrawn } from '@ig-skool/shared';

import { formatDate } from '@/lib/dates';
import { strings } from '@/strings';
import { Notice } from '@/ui/notice';

const t = strings.content.withdrawn;

/** Why a lesson or a chapter exam is withdrawn, and that the panel cannot change it (adr 0129). */
function WithdrawnNotice({ withdrawn, note }: { withdrawn: Withdrawn; note: string }) {
  return (
    <Notice className="mb-6 max-w-[640px]">
      <p>{t.reason(formatDate(withdrawn.date, 'UTC'), withdrawn.reason)}</p>
      <p className="mt-1 text-text-muted">{note}</p>
    </Notice>
  );
}

export { WithdrawnNotice };
