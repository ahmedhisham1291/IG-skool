import { strings } from '@/strings';
import { LinkTabs } from '@/ui/link-tabs';
import { AUDIT_PATH } from '../model/audit-filters';

export const REPORTS_PATH = '/admin/reports';

/** Usage and the audit log, as links under the Reports title. */
function ReportsTabs({ current }: { current: 'usage' | 'audit' }) {
  const t = strings.reports.tabs;
  const tabs = [
    { id: 'usage', href: REPORTS_PATH, label: t.usage },
    { id: 'audit', href: AUDIT_PATH, label: t.audit },
  ];
  return <LinkTabs tabs={tabs} current={current} label={t.label} />;
}

export { ReportsTabs };
