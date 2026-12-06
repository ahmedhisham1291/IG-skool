import type { Metadata } from 'next';

import { PlaceholderScreen } from '@/features/panel';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.panel.placeholders.reports.title };

export default function ReportsPage() {
  return <PlaceholderScreen page="reports" />;
}
