import type { Metadata } from 'next';

import {
  AuditScreen,
  actorName,
  listAudit,
  parseAuditFilters,
  type AuditState,
} from '@/features/reports';
import { shownCode } from '@/lib/errors';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.reports.tabs.audit };

export default async function AuditPage({ searchParams }: PageProps<'/admin/reports/audit'>) {
  const filters = parseAuditFilters(await searchParams);
  const [state, name] = await Promise.all([
    listAudit(filters).then(
      (page): AuditState => ({ kind: 'ready', page }),
      (error): AuditState => ({ kind: 'error', code: shownCode(error) }),
    ),
    filters.actor ? actorName(filters.actor).catch(() => null) : null,
  ]);
  return <AuditScreen state={state} filters={filters} actorName={name} />;
}
