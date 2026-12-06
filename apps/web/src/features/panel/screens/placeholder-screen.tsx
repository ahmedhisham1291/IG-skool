import { strings } from '@/strings';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';

export type PlaceholderKey = keyof typeof strings.panel.placeholders;

/** A page that later work items fill in: its title, what it will hold, and an empty state. */
function PlaceholderScreen({ page }: { page: PlaceholderKey }) {
  const t = strings.panel.placeholders[page];
  return (
    <>
      <PageHeader title={t.title} description={t.description} />
      <EmptyState title={strings.panel.comingSoon} body={t.empty} />
    </>
  );
}

export { PlaceholderScreen };
