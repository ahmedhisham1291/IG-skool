// Invented people for the gallery. No real people.

import { galleryUid as uid } from '@/ui/gallery/mock-id';
import {
  type GuardianConsentText,
  type PeopleState,
  type Person,
  type PersonDetail,
} from './types';

export const MOCK_ADMIN_ID = uid(1);

function person(n: number, fields: Partial<Person> & Pick<Person, 'role' | 'displayName'>): Person {
  return {
    id: uid(n),
    username: null,
    parentId: null,
    parentName: null,
    deactivatedAt: null,
    createdAt: '2026-09-14T08:30:00Z',
    email: null,
    lastSignInAt: '2026-12-06T17:42:00Z',
    invitePending: false,
    secondSteps: [],
    kidCount: 0,
    access: fields.role === 'kid' ? 'none' : null,
    accessEndsAt: null,
    paid: false,
    parentDisabled: false,
    ...fields,
  };
}

const parent = person(10, {
  role: 'parent',
  displayName: 'Hana Mostafa',
  email: 'hana.mostafa@family.example',
  secondSteps: ['phone'],
  kidCount: 2,
});
const omar = person(11, {
  role: 'kid',
  displayName: 'Omar',
  username: 'omar.m',
  parentId: parent.id,
  parentName: parent.displayName,
  lastSignInAt: '2026-12-07T06:10:00Z',
});
const laila = person(12, {
  role: 'kid',
  displayName: 'Laila',
  username: 'laila_m',
  parentId: parent.id,
  parentName: parent.displayName,
  lastSignInAt: '2026-11-29T15:05:00Z',
});
const teacher = person(13, {
  role: 'teacher',
  displayName: 'Youssef Nabil',
  email: 'youssef@school.example',
  invitePending: true,
  lastSignInAt: null,
  createdAt: '2026-12-05T10:00:00Z',
});

export const mockPeople: Person[] = [
  person(1, {
    role: 'admin',
    displayName: 'Mona Adel',
    email: 'mona@school.example',
    secondSteps: ['totp'],
  }),
  person(14, {
    role: 'teacher',
    displayName: 'Karim Fawzy',
    email: 'karim@school.example',
    secondSteps: ['totp', 'phone'],
  }),
  parent,
  laila,
  person(15, {
    role: 'editor',
    displayName: 'Nour Samir',
    email: 'nour@school.example',
    secondSteps: ['totp'],
  }),
  omar,
  person(16, {
    role: 'parent',
    displayName: 'Tarek Hassan',
    email: 'tarek.h@family.example',
    secondSteps: ['phone'],
    deactivatedAt: '2026-11-30T09:00:00Z',
    kidCount: 1,
  }),
  teacher,
];

const listed = (rows: Person[]): PeopleState => ({
  kind: 'ready',
  page: { rows, total: rows.length },
});

/** With teachers off, as at launch, and on (docs/adr/0124). */
export const mockPeopleState = listed(mockPeople.filter((p) => p.role !== 'teacher'));
export const mockPeopleWithTeachers = listed(mockPeople);

export const mockKidDetail: PersonDetail = {
  person: omar,
  family: { parent, kids: [omar, laila] },
};

export const mockTeacherDetail: PersonDetail = { person: teacher, family: null };

/** Made-up words; the real ones are the `consent.guardian` setting. */
export const mockConsentText: GuardianConsentText = {
  version: '2026-12-07',
  text: 'Sample words: to give your child lessons, quizzes and exams, we keep only the first name, username and school year you choose, and their learning records.\n\nSample words: you can see this progress, correct the details and delete the account at any time.\n\nSample words: there is no advertising and no tracking, and we never sell data.',
};

const invited = person(17, {
  role: 'parent',
  displayName: 'Dina Sami',
  email: 'dina.s@family.example',
  invitePending: true,
  lastSignInAt: null,
  createdAt: '2026-12-07T08:00:00Z',
});
/** Invited by an admin and not signed in yet; a child can be added already (docs/adr/0128). */
export const mockInvitedParentDetail: PersonDetail = {
  person: invited,
  family: { parent: invited, kids: [] },
};

const mona = person(1, {
  role: 'admin',
  displayName: 'Mona Adel',
  email: 'mona@school.example',
  secondSteps: ['totp'],
  kidCount: 1,
});
/** The admin's own page, with a child of their own account. */
export const mockOwnChildrenDetail: PersonDetail = {
  person: mona,
  family: {
    parent: mona,
    kids: [
      person(18, {
        role: 'kid',
        displayName: 'Salma',
        username: 'salma_a',
        parentId: mona.id,
        parentName: mona.displayName,
        lastSignInAt: null,
      }),
    ],
  },
};

/** Made Pro by an admin until a day (docs/adr/0127), while every lesson is still open. */
export const mockProChildDetail: PersonDetail = {
  person: { ...laila, access: 'grant', accessEndsAt: '2027-06-30T20:59:59Z' },
  family: mockKidDetail.family,
  grant: { by: 'Mona Adel', at: '2026-12-07T08:15:00Z', reason: 'Helped us test the new lessons' },
  freePeriod: true,
};

const disabledParent = { ...parent, deactivatedAt: '2026-12-07T08:20:00Z' };
/** Disabled for abuse: the children are stopped with the parent (docs/adr/0129). */
export const mockDisabledParentDetail: PersonDetail = {
  person: disabledParent,
  family: {
    parent: disabledParent,
    kids: [omar, laila].map((kid) => ({ ...kid, parentDisabled: true })),
  },
  disabled: { by: 'Mona Adel', at: '2026-12-07T08:20:00Z', reason: 'Codes shared in a group' },
};
export const mockParentDetail: PersonDetail = {
  person: parent,
  family: { parent, kids: [omar, laila] },
};
