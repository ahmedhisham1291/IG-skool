// The people pages in the gallery, inside the panel shell, with mock data and mock actions.
import type * as React from 'react';

import { mockInviteTeacher } from '../api/mock-actions';
import { parsePeopleFilters } from '../model/filters';
import { PeopleScreen } from './people-screen';
import { PersonScreen } from './person-screen';
import {
  MOCK_ADMIN_ID,
  mockKidDetail,
  mockPeopleState,
  mockPeopleWithTeachers,
  mockTeacherDetail,
} from '../model/gallery-mocks';
import {
  PanelShell,
  allNavItems,
  mockDone,
  mockSignOut,
  mockUsers,
  navFor,
} from '@/features/panel';
import { strings } from '@/strings';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';

const peopleActions = {
  setDeactivated: mockDone,
  resendInvite: mockDone,
  resetTwoStep: mockDone,
};

function Frame({ children, active }: { children: React.ReactNode; active: string }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  return (
    <PanelShell items={items} user={mockUsers.admin} signOut={mockSignOut} activeHref={active}>
      {children}
    </PanelShell>
  );
}

const at = '/admin/people';

export const peopleGallery: GalleryEntry[] = [
  galleryEntry('people', () => (
    <Frame active={at}>
      <PeopleScreen state={mockPeopleState} filters={parsePeopleFilters({})} />
    </Frame>
  )),
  galleryEntry('people-invite', () => (
    <Frame active={at}>
      <PeopleScreen
        state={mockPeopleWithTeachers}
        filters={parsePeopleFilters({})}
        inviteTeacher={mockInviteTeacher}
        initialInvite={{ values: { email: 'karim.f@school.example', displayName: 'Karim Fahmy' } }}
      />
    </Frame>
  )),
  galleryEntry('people-invite-taken', () => (
    <Frame active={at}>
      <PeopleScreen
        state={mockPeopleWithTeachers}
        filters={parsePeopleFilters({})}
        inviteTeacher={mockInviteTeacher}
        initialInvite={{
          values: { email: 'mona.a@school.example', displayName: 'Mona Adel' },
          failure: { ok: false, code: 'conflict' },
        }}
      />
    </Frame>
  )),
  galleryEntry('people-empty', () => (
    <Frame active={at}>
      <PeopleScreen
        state={{ kind: 'ready', page: { rows: [], total: 0 } }}
        filters={parsePeopleFilters({ q: 'zainab', role: 'parent' })}
      />
    </Frame>
  )),
  galleryEntry('people-loading', () => (
    <Frame active={at}>
      <PeopleScreen state={{ kind: 'loading' }} filters={parsePeopleFilters({})} />
    </Frame>
  )),
  galleryEntry('person-kid', () => (
    <Frame active={at}>
      <PersonScreen detail={mockKidDetail} viewerId={MOCK_ADMIN_ID} actions={peopleActions} />
    </Frame>
  )),
  galleryEntry('person-teacher', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockTeacherDetail}
        viewerId={MOCK_ADMIN_ID}
        teachersOn
        actions={peopleActions}
      />
    </Frame>
  )),
];
