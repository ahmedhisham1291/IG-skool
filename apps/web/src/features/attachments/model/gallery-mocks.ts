// Invented attachments for the gallery. No real people.

import { galleryUid as uid } from '@/ui/gallery/mock-id';
import { type AdminAttachmentsPage } from './admin';
import { type AttachmentsPage } from './types';

const id = (n: number) => `7a0c0000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const KIDS = ['Omar', 'Laila', 'Youssef', 'Nour', 'Hana', 'Adam', 'Malak', 'Ziad'];
const LESSONS: Array<[string, string]> = [
  ['Fractions and decimals', 'Number'],
  ['Standard form', 'Number'],
  ['Percentages', 'Number'],
  ['Ratio and proportion', 'Number'],
  ['Expanding brackets', 'Algebra'],
  ['Factorising', 'Algebra'],
  ['Linear equations', 'Algebra'],
  ['Simultaneous equations', 'Algebra'],
];

/** The class the teacher's attachments page shows (the same as in the classes gallery). */
const classContext = {
  info: { id: id(1), name: 'Year 10 Blue', subjectId: id(9), subjectTitle: 'Mathematics' },
  kids: KIDS.map((name, i) => ({ id: id(100 + i), name })),
  lessons: LESSONS.map(([title, sectionTitle], l) => ({ id: id(200 + l), title, sectionTitle })),
  lessonId: id(205),
};

export const mockAttachmentsPage: AttachmentsPage = {
  ...classContext,
  items: [
    {
      id: id(601),
      kind: 'file',
      name: 'Factorising practice sheet.pdf',
      note: 'Questions 1 to 12 before Thursday. Show your working.',
      sizeBytes: 482_000,
      scope: { kind: 'class' },
      createdAt: '2026-12-06T08:15:00Z',
      mine: true,
      removable: true,
    },
    {
      id: id(602),
      kind: 'file',
      name: 'Laila - corrections.jpg',
      note: 'Look at question 3 again: take out the common factor first.',
      sizeBytes: 1_350_000,
      scope: { kind: 'kid', kidId: id(101), name: 'Laila' },
      createdAt: '2026-12-06T17:40:00Z',
      mine: true,
      removable: true,
    },
    {
      id: id(603),
      kind: 'link',
      name: 'https://www.example.org/factorising-quadratics',
      note: '',
      sizeBytes: null,
      scope: { kind: 'everyone' },
      createdAt: '2026-12-02T10:00:00Z',
      mine: false,
      removable: false,
    },
  ],
};

export const mockAdminAttachments: AdminAttachmentsPage = {
  filters: { lesson: null, class: null, kid: null },
  more: false,
  lessons: [
    { id: uid(80), label: 'Number › Ratio and proportion' },
    { id: uid(81), label: 'Mensuration › Area of a circle' },
  ],
  classes: [
    { id: uid(82), label: 'Year 10 Blue' },
    { id: uid(83), label: 'Year 11 Gold' },
  ],
  kids: [
    { id: uid(84), label: 'Omar' },
    { id: uid(85), label: 'Salma' },
  ],
  rows: [
    {
      id: uid(86),
      kind: 'file',
      name: 'ratio-worksheet.pdf',
      sizeBytes: 1_240_000,
      lesson: 'Number › Ratio and proportion',
      forWhom: { kind: 'class', name: 'Year 10 Blue' },
      author: 'Mona Adel',
      createdAt: '2026-12-06T16:20:00Z',
    },
    {
      id: uid(87),
      kind: 'link',
      name: 'https://example.org/circles-practice',
      sizeBytes: null,
      lesson: 'Mensuration › Area of a circle',
      forWhom: { kind: 'kid', name: 'Omar' },
      author: 'Mona Adel',
      createdAt: '2026-12-05T09:05:00Z',
    },
    {
      id: uid(88),
      kind: 'file',
      name: 'circle-diagram.png',
      sizeBytes: 320_000,
      lesson: 'Mensuration › Area of a circle',
      forWhom: { kind: 'everyone' },
      author: 'Karim Fathy',
      createdAt: '2026-12-03T11:40:00Z',
    },
  ],
};
