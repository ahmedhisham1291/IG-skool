// The reports in the gallery, inside the panel shell, with mock data.
import type * as React from 'react';

import { parseAuditFilters } from '../model/audit-filters';
import { AuditScreen } from './audit-screen';
import { UsageScreen } from './usage-screen';
import { mockAudit, mockUsage } from '../model/gallery-mocks';
import { PanelShell, allNavItems, mockSignOut, mockUsers, navFor } from '@/features/panel';
import { strings } from '@/strings';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';

function Frame({ children, active }: { children: React.ReactNode; active: string }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  return (
    <PanelShell items={items} user={mockUsers.admin} signOut={mockSignOut} activeHref={active}>
      {children}
    </PanelShell>
  );
}

export const reportsGallery: GalleryEntry[] = [
  galleryEntry('reports-usage', () => (
    <Frame active="/admin/reports">
      <UsageScreen state={{ kind: 'ready', usage: mockUsage }} />
    </Frame>
  )),
  galleryEntry('reports-audit', () => (
    <Frame active="/admin/reports">
      <AuditScreen
        state={{ kind: 'ready', page: { rows: mockAudit, total: 214 } }}
        filters={parseAuditFilters({})}
        actorName={null}
      />
    </Frame>
  )),
];
