// Invented content for the gallery screens of the content tools (features/content).

import { type LessonDetail, type SubjectSummary, type SubjectTree } from './types';

// A right triangle on squared paper, for the gallery only (the phone gallery shows the same).
export const MOCK_PICTURE_URI =
  'data:image/png;base64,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';

export const MOCK_PICTURE_NAME = '5b000000-0000-4000-8000-000000000001.png';

const id = (n: number) => `4${String(n).padStart(7, '0')}-0000-4000-8000-000000000000`;
const at = '2026-12-06T12:20:00Z';

export const mockSubjects: SubjectSummary[] = [
  {
    id: id(1),
    slug: 'mathematics',
    schoolYear: 7,
    title: 'Mathematics',
    published: false,
    sectionCount: 16,
    lessonCount: 118,
    books: [{ title: 'Learner 7', sectionCount: 16, lessonCount: 118 }],
  },
  // A year of two books (docs/adr/0108): one subject, a row for each book.
  {
    id: id(2),
    slug: 'mathematics-year-8',
    schoolYear: 8,
    title: 'Mathematics',
    published: true,
    sectionCount: 31,
    lessonCount: 231,
    books: [
      { title: 'Learner 8', sectionCount: 16, lessonCount: 122 },
      { title: 'Learner 9', sectionCount: 15, lessonCount: 109 },
    ],
  },
  {
    id: id(3),
    slug: 'statistics',
    schoolYear: 12,
    title: 'Statistics',
    published: false,
    sectionCount: 2,
    lessonCount: 9,
    books: [],
  },
];

export const mockSubjectTree: SubjectTree = {
  id: id(1),
  slug: 'mathematics',
  schoolYear: 7,
  title: 'Mathematics',
  published: true,
  books: [],
  sections: [
    {
      id: id(10),
      title: 'Mensuration',
      book: null,
      published: true,
      lessons: [
        {
          id: id(20),
          title: 'Perimeter and area of plane shapes',
          status: 'published',
          free: true,
          videoStatus: 'ready',
          updatedAt: at,
          alsoIn: [],
        },
        {
          id: id(21),
          title: 'Area of a circle',
          status: 'published',
          videoStatus: 'ready',
          updatedAt: at,
          alsoIn: [],
        },
        {
          id: id(22),
          title: 'Arc length and sector area',
          status: 'draft',
          videoStatus: 'uploading',
          updatedAt: at,
          alsoIn: [],
        },
        {
          id: id(23),
          title: 'Surface area and volume',
          status: 'published',
          videoStatus: null,
          updatedAt: at,
          alsoIn: [],
          hiddenFor: ['video', 'quiz', 'lab'],
        },
      ],
      unitTest: {
        id: id(30),
        title: 'Mensuration: end-of-unit test',
        published: true,
        hidden: true,
        questionCount: 18,
        href: '/admin/questions/assessments/unit-test',
      },
    },
    {
      id: id(11),
      title: 'Algebra',
      book: null,
      published: false,
      lessons: [
        {
          id: id(24),
          title: 'Expanding brackets',
          status: 'draft',
          videoStatus: 'errored',
          updatedAt: at,
          alsoIn: [],
        },
        {
          id: id(25),
          title: 'Solving quadratic equations',
          status: 'draft',
          videoStatus: null,
          updatedAt: at,
          alsoIn: [],
        },
      ],
      unitTest: null,
    },
    { id: id(12), title: 'Statistics', book: null, published: false, lessons: [], unitTest: null },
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
  kind: 'lesson',
  labSlug: 'y8-1-3-square-cube-roots',
  status: 'draft',
  publishedAt: null,
  updatedAt: at,
  parentsPublished: true,
  section: { id: id(10), title: 'Mensuration', book: null },
  subject: { id: id(1), title: 'Mathematics' },
  alsoIn: [],
  video: { status: 'ready', durationS: 754 },
};

// Year 8 follows two books (docs/adr/0108): units of the same title in each, and lessons of the
// first book also shown in units of the second.
const l8Fractions = { id: id(40), title: 'Fractions', book: 'Learner 8', published: true };
const l8Graphs = { id: id(41), title: 'Graphs', book: 'Learner 8', published: true };
const l9Fractions = { id: id(42), title: 'Fractions', book: 'Learner 9', published: true };
const l9Graphs = { id: id(43), title: 'Graphs', book: 'Learner 9', published: true };
const lessonOf = (n: number, title: string, alsoIn: (typeof l9Fractions)[]) => ({
  id: id(n),
  title,
  status: 'published' as const,
  videoStatus: 'ready' as const,
  updatedAt: at,
  alsoIn,
});

const mockWithdrawn = {
  reason: 'Learner 8, section 7.6, page 160: the book does not teach this.',
  date: '2026-12-26',
};

export const mockBooksTree: SubjectTree = {
  id: id(2),
  slug: 'mathematics-year-8',
  schoolYear: 8,
  title: 'Mathematics',
  published: true,
  books: [
    { title: 'Learner 8', sectionCount: 2, lessonCount: 3 },
    { title: 'Learner 9', sectionCount: 2, lessonCount: 1 },
  ],
  sections: [
    {
      ...l8Fractions,
      lessons: [
        lessonOf(50, 'Adding and subtracting fractions', [l9Fractions]),
        lessonOf(51, 'Multiplying a fraction by an integer', []),
        {
          ...lessonOf(54, 'Reordering to make wholes', []),
          status: 'draft',
          withdrawn: mockWithdrawn,
        },
      ],
      unitTest: null,
    },
    {
      ...l8Graphs,
      lessons: [lessonOf(52, 'Straight-line graphs', [l9Graphs])],
      unitTest: null,
    },
    {
      ...l9Fractions,
      lessons: [lessonOf(53, 'Dividing by a fraction', [])],
      unitTest: null,
    },
    { ...l9Graphs, lessons: [], unitTest: null },
  ],
};

export const mockPlacedLesson: LessonDetail = {
  ...mockLesson,
  id: id(50),
  title: 'Adding and subtracting fractions',
  labSlug: null,
  status: 'published',
  publishedAt: at,
  section: l8Fractions,
  alsoIn: [l9Fractions],
};

/** Published without everything a lesson needs: kids and parents do not see it (docs/adr/0137). */
export const mockIncompleteLesson: LessonDetail = {
  ...mockPlacedLesson,
  id: id(55),
  title: 'Subtracting mixed numbers',
  missingParts: ['video', 'lab'],
  video: null,
};

/** A lesson its file in the repository withdrew (docs/adr/0129). */
export const mockWithdrawnLesson: LessonDetail = {
  ...mockPlacedLesson,
  id: id(54),
  title: 'Reordering to make wholes',
  status: 'draft',
  publishedAt: null,
  alsoIn: [],
  withdrawn: mockWithdrawn,
};

/** A lesson whose notes are a revision card (docs/adr/0112): formula box and watch out. */
export const mockCardLesson: LessonDetail = {
  ...mockLesson,
  notesMd: [
    '## Remember',
    'The area of a circle is pi times the radius squared.',
    '',
    '$${A = \\pi r^2}$$',
    '',
    '## Key points',
    '- $r$ is the radius: half the diameter.',
    '- Square the radius first, then multiply by $\\pi$.',
    '- Area is in square units, such as ${\\text{cm}^2}$.',
    '',
    '## Example',
    'A circle has radius ${5\\text{ cm}}$: ${A = \\pi \\times 25 \\approx 78.5\\text{ cm}^2}$.',
    '',
    '## Watch out',
    'Halve the diameter before you square it: never square the diameter.',
  ].join('\n'),
};

/** A recap item whose card has no Key formulas: its Remember stays plain (D-31). */
export const mockRecapCardLesson: LessonDetail = {
  ...mockLesson,
  title: 'Recap: Factors and primes',
  kind: 'recap',
  notesMd: [
    '## Remember',
    '- **Factors:** numbers that divide exactly into a number.',
    '- **Multiples:** the numbers in its times table.',
    '- **Primes:** exactly two factors, 1 and the number itself.',
    '',
    '## Watch out',
    '1 is not a prime number: it has only one factor.',
  ].join('\n'),
};
