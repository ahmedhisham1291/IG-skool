import type { Metadata } from 'next';

import { UsageScreen, getUsage, type UsageState } from '@/features/reports';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.reports.title };

export default async function ReportsPage() {
  const state: UsageState = await getUsage().then(
    (usage): UsageState => ({ kind: 'ready', usage }),
    (): UsageState => ({ kind: 'error' }),
  );
  return <UsageScreen state={state} />;
}
