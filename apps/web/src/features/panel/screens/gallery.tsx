// The panel frame in the gallery: a page of the kit's table inside the shell, with a mock user.
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import { QuestionsError, QuestionsTable } from '@/ui/gallery/questions-table';
import { PageHeader } from '@/ui/page-header';
import { mockSignOut } from '../api/mock-actions';
import { PanelShell } from '../components/panel-shell';
import { mockUsers } from '../model/gallery-users';
import { allNavItems, navFor } from '../model/nav';

type TableState = 'table' | 'loading' | 'error';

/** An admin page of the kit's table in the panel shell, for this gallery and the idle warning. */
export function GalleryPanelTable({ state }: { state: TableState }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  const d = strings.gallery.demo;
  return (
    <PanelShell
      items={items}
      user={mockUsers.admin}
      signOut={mockSignOut}
      activeHref="/admin/questions"
    >
      <PageHeader
        title={d.pageTitle}
        description={d.pageDescription}
        actions={<Button>{d.emptyAction}</Button>}
      />
      {state === 'table' ? <QuestionsTable /> : null}
      {state === 'loading' ? <QuestionsTable loading /> : null}
      {state === 'error' ? <QuestionsError /> : null}
    </PanelShell>
  );
}

export const panelGallery: GalleryEntry[] = [
  galleryEntry('panel-table', () => <GalleryPanelTable state="table" />),
  galleryEntry('panel-loading', () => <GalleryPanelTable state="loading" />),
  galleryEntry('panel-error', () => <GalleryPanelTable state="error" />),
];
