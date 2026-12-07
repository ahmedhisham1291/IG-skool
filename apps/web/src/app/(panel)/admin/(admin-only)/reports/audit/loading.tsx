import { AuditScreen, parseAuditFilters } from '@/features/reports';

export default function Loading() {
  return (
    <AuditScreen state={{ kind: 'loading' }} filters={parseAuditFilters({})} actorName={null} />
  );
}
