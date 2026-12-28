// Invented questions, quizzes and content for the question bank's gallery screens.

import { type AssessmentFormValues } from './assessment-form';
import { type QuestionFormValues } from './question-form';
import { type AssessmentListRow, type QuestionListRow, type SectionOption } from './types';

const id = (n: number) => `40000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const mockBankRows: QuestionListRow[] = [
  {
    id: id(1),
    type: 'numeric',
    stem: 'Find the area of a circle of radius 5 cm, to 3 significant figures.',
    tags: ['circles', 'area'],
    marks: 2,
    usedIn: 2,
  },
  {
    id: id(2),
    type: 'exact',
    stem: 'Simplify $\\sqrt{12}$, giving your answer as a surd.',
    tags: ['surds'],
    marks: 2,
    usedIn: 1,
  },
  {
    id: id(3),
    type: 'mcq',
    stem: 'Which of these numbers is prime?',
    tags: ['number', 'primes'],
    marks: 1,
    usedIn: 3,
  },
  {
    id: id(4),
    type: 'exact',
    stem: 'Write 0.000 452 in standard form.',
    tags: ['standard form'],
    marks: 1,
    usedIn: 0,
  },
  {
    id: id(5),
    type: 'exact',
    stem: 'Solve $2x^2 - 7x + 3 = 0$.',
    tags: ['quadratics', 'algebra'],
    marks: 3,
    usedIn: 1,
  },
  {
    id: id(6),
    type: 'numeric',
    stem: 'Find the gradient of the line through (1, 2) and (4, 11).',
    tags: ['coordinate geometry'],
    marks: 2,
    usedIn: 0,
  },
  {
    id: id(7),
    type: 'numeric',
    stem: 'Work out the mean of 4, 7, 9, 12 and 18.',
    tags: ['statistics'],
    marks: 1,
    usedIn: 2,
  },
];

export const mockMcqValues: QuestionFormValues = {
  type: 'mcq',
  stem_md: 'Which is equal to $\\frac{3}{4}$?',
  marks: '1',
  calculator: false,
  tags: 'fractions, decimals',
  solution_md: '$3 \\div 4 = 0.75$.',
  options: [
    { id: 'a', text_md: '$0.34$' },
    { id: 'b', text_md: '$0.75$' },
    { id: 'c', text_md: '$7.5$' },
    { id: 'd', text_md: '$34\\%$' },
  ],
  correct: 'b',
  value: '',
  precision: 'none',
  precisionAmount: '',
  tolerance: '',
  allowFraction: false,
  accepted: '',
  caseSensitive: false,
  units: '',
  unitRequired: false,
  kind: '',
  keptKey: null,
};

export const mockNumericValues: QuestionFormValues = {
  ...mockMcqValues,
  type: 'numeric',
  stem_md: 'A circle has diameter $9$ cm. Find its area, correct to 3 significant figures.',
  marks: '2',
  calculator: true,
  tags: 'circles, rounding',
  solution_md: '$r = 4.5$, so $A = \\pi \\times 4.5^2 = 63.617\\ldots$, which is $63.6$ cm$^2$.',
  options: [],
  correct: '',
  value: '63.6172512',
  precision: 'sig_figs',
  precisionAmount: '3',
  units: 'cm^2',
};

/** Two rules of the key, each told on its own field. */
export const mockRefusedKey: QuestionFormValues = {
  ...mockNumericValues,
  value: '400',
  kind: 'bearing',
  precision: 'none',
  precisionAmount: '',
  units: '',
  keptKey: { type: 'numeric', fields: { written_as: ['fraction'] } },
};

/** A key with something in it that the form neither shows nor knows. */
export const mockHiddenRule: QuestionFormValues = {
  ...mockNumericValues,
  keptKey: { type: 'numeric', fields: { unknown_rule: true } },
};

export const mockSections: SectionOption[] = [
  {
    id: id(20),
    title: 'Mathematics: Number',
    lessons: [
      { id: id(21), title: 'Fractions and decimals' },
      { id: id(22), title: 'Standard form' },
    ],
  },
  {
    id: id(23),
    title: 'Mathematics: Mensuration',
    lessons: [
      { id: id(24), title: 'Area of a circle' },
      { id: id(25), title: 'Volume of a cylinder' },
    ],
  },
];

export const mockAssessments: AssessmentListRow[] = [
  {
    id: id(30),
    kind: 'quiz',
    title: 'Area of a circle: practice',
    place: { kind: 'lesson', title: 'Area of a circle' },
    questions: 8,
    alternatives: 24,
    marks: 8,
    published: true,
  },
  {
    id: id(31),
    kind: 'exam',
    title: 'Area of a circle: exam',
    place: { kind: 'lesson', title: 'Area of a circle' },
    questions: 8,
    alternatives: 8,
    marks: 20,
    published: true,
  },
  {
    id: id(32),
    kind: 'exam',
    title: 'Mensuration: section test',
    place: { kind: 'section', title: 'Mensuration' },
    questions: 15,
    alternatives: 15,
    marks: 40,
    published: false,
  },
  {
    id: id(33),
    kind: 'quiz',
    title: 'Standard form warm-up',
    place: { kind: 'lesson', title: 'Standard form' },
    questions: 5,
    alternatives: 5,
    marks: 5,
    published: true,
  },
  {
    id: id(34),
    kind: 'quiz',
    title: 'Surds: extra practice',
    place: null,
    questions: 4,
    alternatives: 4,
    marks: 6,
    published: false,
  },
];

export const mockExamValues: AssessmentFormValues = {
  kind: 'exam',
  title: 'Area of a circle: exam',
  placement: 'lesson',
  lessonId: id(24),
  sectionId: '',
  timeLimitMin: '30',
  maxAttempts: '2',
  published: true,
  items: mockBankRows.slice(0, 3).map((row) => ({
    questionId: row.id,
    stem: row.stem,
    type: row.type,
    marks: String(row.marks),
  })),
};

/** Two slots of two alternatives (docs/adr/0115) and one question of its own. */
export const mockPooledItems: AssessmentFormValues['items'] = mockBankRows
  .slice(0, 5)
  .map((row, i) => ({
    questionId: row.id,
    stem: row.stem,
    type: row.type,
    marks: String(i < 2 ? 2 : i < 4 ? 3 : 1),
    slot: i < 2 ? 1 : i < 4 ? 2 : null,
  }));

export const mockPackWithProblems = JSON.stringify({
  format: 'ig-skool/lesson-pack',
  version: 1,
  lesson: { title: 'Area of a circle' },
  questions: [
    {
      ref: 'q1',
      type: 'mcq',
      stem_md: 'Pick one',
      options: [
        { id: 'a', text_md: '1' },
        { id: 'b', text_md: '2' },
      ],
      answer_key: { correct: 'c' },
    },
    { ref: 'q2', type: 'numeric', stem_md: 'Value', answer_key: { value: 'twelve' } },
  ],
  quiz: { title: 'Practice', questions: [{ ref: 'q3' }] },
});

export const mockValidPack = JSON.stringify({
  format: 'ig-skool/lesson-pack',
  version: 1,
  lesson: {
    title: 'Area of a circle',
    notes_md:
      'The area of a circle is $\\pi r^2$.\n\n![A circle of radius r with its radius drawn from the centre](diagrams/circle-radius.png)\n\n![A circle cut into sectors and laid out as a near rectangle of width pi r and height r](diagrams/sectors-rectangle.png)',
  },
  questions: [
    {
      ref: 'q1',
      type: 'exact',
      stem_md: 'Radius $5$ cm. Area in terms of $\\pi$?',
      answer_key: { accepted: ['25pi'] },
    },
    {
      ref: 'q2',
      type: 'numeric',
      stem_md: 'Diameter $9$ cm. Area to 3 s.f.?',
      answer_key: { value: 63.617, sig_figs: 3 },
    },
  ],
  quiz: { title: 'Practice', questions: [{ ref: 'q1' }] },
  exam: { title: 'Exam', questions: [{ ref: 'q2' }] },
});

/** The gallery's chosen pack pictures: a PNG's first bytes are enough for the checks. */
const pngBytes = () => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const picture = (name: string, bytes: Uint8Array<ArrayBuffer>) => ({
  name,
  bytes,
  file: new Blob([bytes]),
});

export const mockPackPictures = [
  picture('circle-radius.png', pngBytes()),
  picture('sectors-rectangle.png', pngBytes()),
];

/** One picture chosen, one in another format than its name says, one not chosen. */
export const mockPackWithPictureProblems = mockValidPack.replace(
  'diagrams/sectors-rectangle.png)',
  'diagrams/sectors-rectangle.png)\\n\\n![The area formula A equals pi r squared written under the rectangle](diagrams/area-formula.png)',
);
export const mockPackPicturesWithProblems = [
  picture('circle-radius.png', pngBytes()),
  picture('sectors-rectangle.png', new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])),
];
