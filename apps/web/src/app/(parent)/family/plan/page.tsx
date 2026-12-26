import type { Metadata } from 'next';

import { PlanScreen, isFreeNow } from '@/features/billing';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.billing.title };

export default async function PlanPage() {
  return <PlanScreen free={await isFreeNow()} />;
}
