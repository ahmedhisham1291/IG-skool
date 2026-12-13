// The settings page in the gallery, inside the panel shell, with mock data and a mock save.
import type * as React from 'react';

import { SettingsScreen } from './settings-screen';
import { mockSaveSettings } from '../api/mock-actions';
import { mockSettings } from '../model/gallery-mocks';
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

export const settingsGallery: GalleryEntry[] = [
  galleryEntry('settings', () => (
    <Frame active="/admin/settings">
      <SettingsScreen settings={mockSettings} save={mockSaveSettings} />
    </Frame>
  )),
];
