import { AdminAttachmentsScreen, parseAdminFilters } from '@/features/attachments';
import { PanelShell, allNavItems, navFor } from '@/features/panel';
import { PeopleScreen, PersonScreen, parsePeopleFilters } from '@/features/people';
import { AuditScreen, UsageScreen, parseAuditFilters } from '@/features/reports';
import { SettingsScreen } from '@/features/settings';
import { strings } from '@/strings';
import { mockSignOut } from '../api/mock-actions';
import { mockAdminAction, mockSaveSettings } from '../api/mock-admin-actions';
import {
  MOCK_ADMIN_ID,
  mockAdminAttachments,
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
  | 'settings'
  | 'attachments-admin'
  | 'attachments-admin-empty';

const peopleActions = {
  setDeactivated: mockAdminAction,
  resendInvite: mockAdminAction,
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
  'attachments-admin': '/admin/attachments',
  'attachments-admin-empty': '/admin/attachments',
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
    case 'attachments-admin':
      return (
        <AdminAttachmentsScreen
          state={{ kind: 'ready', page: mockAdminAttachments }}
          remove={mockAdminAction}
        />
      );
    case 'attachments-admin-empty': {
      const filters = parseAdminFilters({ kid: mockAdminAttachments.kids[0]?.id });
      return (
        <AdminAttachmentsScreen
          state={{ kind: 'ready', page: { ...mockAdminAttachments, filters, rows: [] } }}
          remove={mockAdminAction}
        />
      );
    }
  }
}

/** The admin's people, reports, settings and attachments pages inside the panel shell, with mock data. */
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
