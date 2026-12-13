import { MOCK_PICTURE_NAME } from './mock-picture';
// Invented content for the gallery screens of the content tools (features/content).

import type { LessonDetail, SubjectSummary, SubjectTree } from '@/features/content';

const id = (n: number) => `4${String(n).padStart(7, '0')}-0000-4000-8000-000000000000`;
const at = '2026-12-06T12:20:00Z';

export const mockSubjects: SubjectSummary[] = [
  {
    id: id(1),
    slug: 'mathematics',
    schoolYear: 7,
    title: 'Mathematics',
    published: true,
    sectionCount: 6,
    lessonCount: 48,
  },
  {
    id: id(2),
    slug: 'additional-mathematics',
    schoolYear: 10,
    title: 'Additional Mathematics',
    published: false,
    sectionCount: 2,
    lessonCount: 9,
  },
  {
    id: id(3),
    slug: 'statistics',
    schoolYear: 12,
    title: 'Statistics',
    published: false,
    sectionCount: 0,
    lessonCount: 0,
  },
];

export const mockSubjectTree: SubjectTree = {
  id: id(1),
  slug: 'mathematics',
  schoolYear: 7,
  title: 'Mathematics',
  published: true,
  sections: [
    {
      id: id(10),
      title: 'Mensuration',
      published: true,
      lessons: [
        {
          id: id(20),
          title: 'Perimeter and area of plane shapes',
          status: 'published',
          videoStatus: 'ready',
          updatedAt: at,
        },
        {
          id: id(21),
          title: 'Area of a circle',
          status: 'published',
          videoStatus: 'ready',
          updatedAt: at,
        },
        {
          id: id(22),
          title: 'Arc length and sector area',
          status: 'draft',
          videoStatus: 'uploading',
          updatedAt: at,
        },
        {
          id: id(23),
          title: 'Surface area and volume',
          status: 'draft',
          videoStatus: null,
          updatedAt: at,
        },
      ],
    },
    {
      id: id(11),
      title: 'Algebra',
      published: false,
      lessons: [
        {
          id: id(24),
          title: 'Expanding brackets',
          status: 'draft',
          videoStatus: 'errored',
          updatedAt: at,
        },
        {
          id: id(25),
          title: 'Solving quadratic equations',
          status: 'draft',
          videoStatus: null,
          updatedAt: at,
        },
      ],
    },
    { id: id(12), title: 'Statistics', published: false, lessons: [] },
  ],
};

export const mockLesson: LessonDetail = {
  id: id(21),
  title: 'Area of a circle',
  summary:
    'Find the area of a circle from its radius or diameter, and work backwards from an area.',
  notesMd: [
    '## The formula',
    '',
    'The area of a circle of radius $r$ is',
    '',
    '$$',
    'A = \\pi r^2',
    '$$',
    '',
    'If you know the diameter $d$, halve it first: $r = \\frac{d}{2}$.',
    '',
    '## Worked example',
    '',
    'Find the area of a circle of radius $5$ cm. Give your answer to 3 significant figures.',
    '',
    `![A circle of radius 5 cm](lesson-image:${MOCK_PICTURE_NAME})`,
    '',
    '1. Write the formula: $A = \\pi r^2$.',
    '2. Substitute: $A = \\pi \\times 5^2 = 25\\pi$.',
    '3. Evaluate: $A \\approx 78.5$ cm$^2$.',
    '',
    '> Keep $\\pi$ in your working until the last step, so rounding does not creep in.',
  ].join('\n'),
  status: 'draft',
  publishedAt: null,
  updatedAt: at,
  parentsPublished: true,
  section: { id: id(10), title: 'Mensuration' },
  subject: { id: id(1), title: 'Mathematics' },
  video: { status: 'ready', durationS: 754 },
};
