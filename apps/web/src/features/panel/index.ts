// The panel's frame: the ink sidebar, the header with the account menu.

export { PanelShell } from './components/panel-shell';
export type { PanelUser } from './components/user-menu';
export { allNavItems, navFor, type NavItem } from './model/nav';
// Gallery: its entries, the table page the idle warning sits on, and the mocks every gallery uses.
export { GalleryPanelTable, panelGallery } from './screens/gallery';
export { TEACHERS_ON, mockUsers } from './model/gallery-users';
export { mockDone, mockSignOut } from './api/mock-actions';
