// Mock attachments, lessons and classes for the gallery and the tests. Invented names only.
import type { ListedAttachment } from '../model/listed';
import type { PickedFile } from './files';
import type { OpenedFile } from './viewer';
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

const WORKSHEET_PDF =
  'JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoK' +
  'PDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUg' +
  'L1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvQ29udGVudHMgNCAwIFIgL1Jlc291' +
  'cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgL0YyIDYgMCBSID4+ID4+ID4+CmVuZG9iago0IDAgb2JqCjw8IC9M' +
  'ZW5ndGggNDgxID4+CnN0cmVhbQpCVCAvRjIgMjIgVGYgNjAgNzYwIFRkIChQZXJjZW50YWdlcyB3b3Jrc2hlZXQp' +
  'IFRqIEVUCkJUIC9GMSAxMyBUZiA2MCA3MjAgVGQgKDEuIFdyaXRlIDM1JSBhcyBhIGZyYWN0aW9uIGluIGl0cyBz' +
  'aW1wbGVzdCBmb3JtLikgVGogRVQKQlQgL0YxIDEzIFRmIDYwIDY1MCBUZCAoMi4gRmluZCAyMCUgb2YgNDUwLikg' +
  'VGogRVQKQlQgL0YxIDEzIFRmIDYwIDU4MCBUZCAoMy4gQSBjb2F0IGNvc3RzIDEyMDAgcG91bmRzLiBJdCBpcyBy' +
  'ZWR1Y2VkIGJ5IDE1JS4gRmluZCB0aGUgbmV3IHByaWNlLikgVGogRVQKQlQgL0YxIDEzIFRmIDYwIDUxMCBUZCAo' +
  'NC4gSW5jcmVhc2UgODAgYnkgMTIuNSUuKSBUaiBFVApCVCAvRjEgMTMgVGYgNjAgNDQwIFRkICg1LiAxOCBvdXQg' +
  'b2YgMjQgc3R1ZGVudHMgd2FsayB0byBzY2hvb2wuIFdoYXQgcGVyY2VudGFnZSBpcyB0aGlzPykgVGogRVQKMC43' +
  'OSAwLjY0IDAuMzYgUkcgMSB3IDYwIDc0MCBtIDUzNSA3NDAgbCBTCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8' +
  'PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EgPj4KZW5kb2JqCjYgMCBv' +
  'YmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgPj4KZW5k' +
  'b2JqCnhyZWYKMCA3CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU4IDAw' +
  'MDAwIG4gCjAwMDAwMDAxMTUgMDAwMDAgbiAKMDAwMDAwMDI1MSAwMDAwMCBuIAowMDAwMDAwNzgzIDAwMDAwIG4g' +
  'CjAwMDAwMDA4NTMgMDAwMDAgbiAKdHJhaWxlcgo8PCAvU2l6ZSA3IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgo5' +
  'MjgKJSVFT0YK';

export const samplePdf: PickedFile = {
  uri: 'file:///cache/percentages-worksheet.pdf',
  name: 'Percentages worksheet.pdf',
  size: 1_240_000,
  mimeType: 'application/pdf',
};

/** A one-page worksheet for the gallery's file viewer: a small PDF made by hand, invented text. */
export const sampleOpenedPdf: OpenedFile = {
  kind: 'pdf',
  base64: WORKSHEET_PDF,
};
