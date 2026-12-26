import { featureOn } from '@/lib/feature-switches';
import { strings } from '@/strings';
import { EmptyState } from '@/ui/empty-state';

// The teacher's area belongs to `feature.teachers` (docs/adr/0124). While it is off, a teacher's
// account that still exists sees that nothing is here, and can sign out from the header.
export default async function TeacherLayout({ children }: LayoutProps<'/teacher'>) {
  if (!(await featureOn('teachers'))) return <EmptyState {...strings.panel.noArea} />;
  return children;
}
