// The people pages in the gallery, inside the panel shell, with mock data and mock actions.
import type * as React from 'react';

import { mockChildCode, mockInvitePerson } from '../api/mock-actions';
import { parsePeopleFilters } from '../model/filters';
import { PeopleScreen } from './people-screen';
import { PersonScreen } from './person-screen';
import {
  MOCK_ADMIN_ID,
  mockConsentText,
  mockDisabledParentDetail,
  mockInvitedParentDetail,
  mockKidDetail,
  mockOwnChildrenDetail,
  mockParentDetail,
  mockPeopleState,
  mockPeopleWithTeachers,
  mockProChildDetail,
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
  deleteFamily: mockDone,
  addChild: mockDone,
  setPro: mockDone,
  makeChildCode: mockChildCode,
  signOutChild: mockDone,
  deleteChild: mockDone,
};

const ownChildren = { adminId: MOCK_ADMIN_ID, addChild: mockDone, consent: mockConsentText };
const newChild = { firstName: 'Salma', username: 'salma_h', schoolYear: '8', agreed: true };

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
      <PeopleScreen
        state={mockPeopleState}
        filters={parsePeopleFilters({})}
        inviteParent={mockInvitePerson}
        ownChildren={ownChildren}
      />
    </Frame>
  )),
  galleryEntry('people-invite', () => (
    <Frame active={at}>
      <PeopleScreen
        state={mockPeopleWithTeachers}
        filters={parsePeopleFilters({})}
        inviteTeacher={mockInvitePerson}
        initialInvite={{ values: { email: 'karim.f@school.example', displayName: 'Karim Fahmy' } }}
      />
    </Frame>
  )),
  galleryEntry('people-invite-taken', () => (
    <Frame active={at}>
      <PeopleScreen
        state={mockPeopleWithTeachers}
        filters={parsePeopleFilters({})}
        inviteTeacher={mockInvitePerson}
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
      <PersonScreen
        detail={mockKidDetail}
        viewerId={MOCK_ADMIN_ID}
        consent={mockConsentText}
        actions={peopleActions}
      />
    </Frame>
  )),
  galleryEntry('person-teacher', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockTeacherDetail}
        viewerId={MOCK_ADMIN_ID}
        switches={{ teachersOn: true }}
        consent={mockConsentText}
        actions={peopleActions}
      />
    </Frame>
  )),
  galleryEntry('people-invite-parent', () => (
    <Frame active={at}>
      <PeopleScreen
        state={mockPeopleState}
        filters={parsePeopleFilters({})}
        inviteParent={mockInvitePerson}
        ownChildren={ownChildren}
        initialParentInvite={{
          values: { email: 'dina.s@family.example', displayName: 'Dina Sami' },
        }}
      />
    </Frame>
  )),
  galleryEntry('people-add-child', () => (
    <Frame active={at}>
      <PeopleScreen
        state={mockPeopleState}
        filters={parsePeopleFilters({})}
        inviteParent={mockInvitePerson}
        ownChildren={ownChildren}
        initialChild={{ values: newChild }}
      />
    </Frame>
  )),
  galleryEntry('person-parent-invited', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockInvitedParentDetail}
        viewerId={MOCK_ADMIN_ID}
        switches={{ parentWebOn: true }}
        consent={mockConsentText}
        actions={peopleActions}
      />
    </Frame>
  )),
  galleryEntry('person-add-child', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockInvitedParentDetail}
        viewerId={MOCK_ADMIN_ID}
        switches={{ parentWebOn: true }}
        consent={mockConsentText}
        actions={peopleActions}
        initialChild={{ values: newChild }}
      />
    </Frame>
  )),
  galleryEntry('person-kid-code', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockKidDetail}
        viewerId={MOCK_ADMIN_ID}
        consent={mockConsentText}
        actions={peopleActions}
        initialCode={{ code: '12121212', expiresAt: '2026-12-07T09:10:00Z' }}
      />
    </Frame>
  )),
  galleryEntry('person-own-children', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockOwnChildrenDetail}
        viewerId={MOCK_ADMIN_ID}
        consent={mockConsentText}
        actions={peopleActions}
      />
    </Frame>
  )),
  galleryEntry('person-kid-pro', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockProChildDetail}
        viewerId={MOCK_ADMIN_ID}
        consent={mockConsentText}
        actions={peopleActions}
      />
    </Frame>
  )),
  galleryEntry('person-make-pro', () => (
    <Frame active={at}>
      <PersonScreen
        detail={{ ...mockKidDetail, freePeriod: true }}
        viewerId={MOCK_ADMIN_ID}
        consent={mockConsentText}
        actions={peopleActions}
        initialPro
      />
    </Frame>
  )),
  galleryEntry('person-parent-disabled', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockDisabledParentDetail}
        viewerId={MOCK_ADMIN_ID}
        consent={mockConsentText}
        actions={peopleActions}
      />
    </Frame>
  )),
  galleryEntry('person-disable', () => (
    <Frame active={at}>
      <PersonScreen
        detail={mockParentDetail}
        viewerId={MOCK_ADMIN_ID}
        consent={mockConsentText}
        actions={peopleActions}
        initialDisable
      />
    </Frame>
  )),
];
