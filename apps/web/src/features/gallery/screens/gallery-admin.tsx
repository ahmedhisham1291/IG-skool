import { PanelShell, allNavItems, navFor } from '@/features/panel';
import { PeopleScreen, PersonScreen, parsePeopleFilters } from '@/features/people';
import { AuditScreen, UsageScreen, parseAuditFilters } from '@/features/reports';
import { SettingsScreen } from '@/features/settings';
import { strings } from '@/strings';
import { mockSignOut } from '../api/mock-actions';
import { mockAdminAction, mockSaveSettings } from '../api/mock-admin-actions';
import {
  MOCK_ADMIN_ID,
  mockAudit,
  mockKidDetail,
  mockPeopleState,
  mockSettings,
  mockTeacherDetail,
  mockUsage,
} from '../model/mock-admin';
import { mockUsers } from '../model/mock-data';

export type AdminState =
  | 'people'
  | 'people-empty'
  | 'people-loading'
  | 'person-kid'
  | 'person-teacher'
  | 'reports-usage'
  | 'reports-audit'
  | 'settings';

const peopleActions = {
  setDeactivated: mockAdminAction,
  resendInvite: mockAdminAction,
  resetKidPassword: mockAdminAction,
  resetTwoStep: mockAdminAction,
};

const ACTIVE: Record<AdminState, string> = {
  people: '/admin/people',
  'people-empty': '/admin/people',
  'people-loading': '/admin/people',
  'person-kid': '/admin/people',
  'person-teacher': '/admin/people',
  'reports-usage': '/admin/reports',
  'reports-audit': '/admin/reports',
  settings: '/admin/settings',
};

function Body({ state }: { state: AdminState }) {
  switch (state) {
    case 'people':
      return <PeopleScreen state={mockPeopleState} filters={parsePeopleFilters({})} />;
    case 'people-empty':
      return (
        <PeopleScreen
          state={{ kind: 'ready', page: { rows: [], total: 0 } }}
          filters={parsePeopleFilters({ q: 'zainab', role: 'teacher' })}
        />
      );
    case 'people-loading':
      return <PeopleScreen state={{ kind: 'loading' }} filters={parsePeopleFilters({})} />;
    case 'person-kid':
      return (
        <PersonScreen detail={mockKidDetail} viewerId={MOCK_ADMIN_ID} actions={peopleActions} />
      );
    case 'person-teacher':
      return (
        <PersonScreen detail={mockTeacherDetail} viewerId={MOCK_ADMIN_ID} actions={peopleActions} />
      );
    case 'reports-usage':
      return <UsageScreen state={{ kind: 'ready', usage: mockUsage }} />;
    case 'reports-audit':
      return (
        <AuditScreen
          state={{ kind: 'ready', page: { rows: mockAudit, total: 214 } }}
          filters={parseAuditFilters({})}
          actorName={null}
        />
      );
    case 'settings':
      return <SettingsScreen settings={mockSettings} save={mockSaveSettings} />;
  }
}

/** The admin's people, reports and settings pages inside the panel shell, with mock data. */
function GalleryAdmin({ state }: { state: AdminState }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  return (
    <PanelShell
      items={items}
      user={mockUsers.admin}
      signOut={mockSignOut}
      activeHref={ACTIVE[state]}
    >
      <Body state={state} />
    </PanelShell>
  );
}

export { GalleryAdmin };
