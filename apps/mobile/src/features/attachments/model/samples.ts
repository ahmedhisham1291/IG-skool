// Mock attachments, lessons and classes for the gallery and the tests. Invented names only.
import type { ListedAttachment } from '../model/listed';
import type { PickedFile } from './files';
import type { LessonGroup, TargetClass } from './options';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const LESSON = id(101);
export const CLASS = id(300);
export const KID = id(900);

function attachment(
  n: number,
  fields: Partial<ListedAttachment> & Pick<ListedAttachment, 'kind' | 'created_at'>,
): ListedAttachment {
  return {
    id: id(500 + n),
    lesson_id: LESSON,
    class_id: null,
    kid_id: null,
    created_by: id(950),
    url: null,
    note: '',
    file_name: null,
    content_type: null,
    size_bytes: null,
    lesson: { title: 'Percentages' },
    ...fields,
  };
}

export const sampleAttachments: ListedAttachment[] = [
  attachment(1, {
    kind: 'file',
    class_id: CLASS,
    file_name: 'Percentages worksheet.pdf',
    content_type: 'application/pdf',
    size_bytes: 1_240_000,
    note: 'Questions 1 to 8 before Thursday. Show your working.',
    created_at: '2026-12-06T15:30:00Z',
  }),
  attachment(2, {
    kind: 'link',
    kid_id: KID,
    url: 'https://www.desmos.com/calculator',
    note: 'Try the reverse percentage on a graph.',
    created_at: '2026-12-05T10:00:00Z',
  }),
  attachment(3, {
    kind: 'file',
    file_name: 'Board notes.jpg',
    content_type: 'image/jpeg',
    size_bytes: 846_000,
    created_at: '2026-12-03T12:10:00Z',
    lesson: { title: 'Standard form' },
  }),
];

export const sampleLessons: LessonGroup[] = [
  {
    id: id(10),
    title: 'Number',
    lessons: [
      { id: id(100), title: 'Fractions and decimals' },
      { id: LESSON, title: 'Percentages' },
      { id: id(102), title: 'Standard form' },
      { id: id(103), title: 'Ratio and proportion' },
    ],
  },
  {
    id: id(11),
    title: 'Algebra',
    lessons: [
      { id: id(110), title: 'Expressions and terms' },
      { id: id(111), title: 'Expanding brackets' },
    ],
  },
];

export const sampleClasses: TargetClass[] = [
  {
    id: CLASS,
    name: 'Year 10 Blue',
    kids: [
      { id: KID, name: 'Omar', username: 'omar.k' },
      { id: id(901), name: 'Laila', username: 'laila.m' },
      { id: id(902), name: 'Youssef', username: 'youssef.a' },
    ],
  },
  {
    id: id(301),
    name: 'Year 11 Gold',
    kids: [{ id: id(903), name: 'Nour', username: 'nour.h' }],
  },
];

export const samplePdf: PickedFile = {
  uri: 'file:///cache/percentages-worksheet.pdf',
  name: 'Percentages worksheet.pdf',
  size: 1_240_000,
  mimeType: 'application/pdf',
};
