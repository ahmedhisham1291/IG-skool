import type { Metadata } from 'next';

import { ChildNotFound, ChildScreen, getChildDetail, readChildQuery } from '@/features/parent';
import { strings } from '@/strings';

// No name in the title: it stays in the browser's history.
export const metadata: Metadata = { title: strings.parent.childTitle };

export default async function ChildPage({ params, searchParams }: PageProps<'/family/[kidId]'>) {
  const [{ kidId }, query] = await Promise.all([params, searchParams]);
  const detail = await getChildDetail(kidId, readChildQuery(query));
  return detail ? <ChildScreen detail={detail} /> : <ChildNotFound />;
}
