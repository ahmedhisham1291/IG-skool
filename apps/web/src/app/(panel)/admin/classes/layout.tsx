import { notFound } from 'next/navigation';

import { featureOn } from '@/lib/feature-switches';

// Classes belong to `feature.teachers` (docs/adr/0124): while it is off, there are no such pages.
export default async function AdminClassesLayout({ children }: LayoutProps<'/admin/classes'>) {
  if (!(await featureOn('teachers'))) notFound();
  return children;
}
