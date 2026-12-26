import type { Metadata } from 'next';

import { PlanScreen, cancelPlan, changePlan, getPlanPage, startCheckout } from '@/features/billing';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.billing.title };

const actions = { cancelPlan, changePlan, startCheckout };

export default async function PlanPage({ searchParams }: PageProps<'/family/plan'>) {
  const [page, query] = await Promise.all([getPlanPage(), searchParams]);
  return <PlanScreen page={page} actions={actions} paid={query.paid === '1'} />;
}
