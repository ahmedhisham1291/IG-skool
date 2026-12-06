import type { LucideIcon } from 'lucide-react-native';
import { EmptyState, Screen } from '@/ui';

export interface PlaceholderViewProps {
  title: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyBody: string;
}

/** A tab that later work items fill: its title and an empty state that says what comes here. */
export function PlaceholderView({ title, icon, emptyTitle, emptyBody }: PlaceholderViewProps) {
  return (
    <Screen title={title}>
      <EmptyState icon={icon} title={emptyTitle} body={emptyBody} />
    </Screen>
  );
}
