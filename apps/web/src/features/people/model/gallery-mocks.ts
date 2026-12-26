// Invented people for the gallery. No real people.

import { galleryUid as uid } from '@/ui/gallery/mock-id';
import { type PeopleState, type Person, type PersonDetail } from './types';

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
