import type { Metadata } from 'next';

import { PlanScreen, getPlanPage, subscribe } from '@/features/billing';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.billing.title };

export default async function PlanPage({ searchParams }: PageProps<'/family/plan'>) {
  const [{ state, view }, query] = await Promise.all([getPlanPage(), searchParams]);
  return (
    <PlanScreen state={state} view={view} subscribe={subscribe} returned={query.paid === '1'} />
  );
}
