// Invented classes, kids and grades for the gallery. No real people.

import type {
  AttemptHistoryRow,
  AttemptReviewResponse,
  KidSummaryRow,
  LessonProgressRow,
} from '@ig-skool/shared';

import type { AttachmentsPage } from '@/features/attachments';
import type {
  AdminClassDetail,
  ClassListItem,
  ClassProgress,
  KidDetail,
  KidMatch,
  Option,
  TeacherClassCard,
} from '@/features/classes';

const id = (n: number) => `7a0c0000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const MOCK_CLASS_IDS = { blue: id(1), green: id(2), red: id(3), subject: id(9) };

const info = {
  id: MOCK_CLASS_IDS.blue,
  name: 'Year 10 Blue',
  subjectId: MOCK_CLASS_IDS.subject,
  subjectTitle: 'Mathematics',
};

export const mockSubjectOptions: Option[] = [{ id: MOCK_CLASS_IDS.subject, label: 'Mathematics' }];
export const mockTeacherOptions: Option[] = [
  { id: id(21), label: 'Karim Fawzy' },
  { id: id(22), label: 'Salma Nabil' },
];

export const mockClassList: ClassListItem[] = [
  {
    id: MOCK_CLASS_IDS.blue,
    name: 'Year 10 Blue',
    subjectTitle: 'Mathematics',
    teacherName: 'Karim Fawzy',
    kidCount: 8,
  },
  {
    id: MOCK_CLASS_IDS.green,
    name: 'Year 10 Green',
    subjectTitle: 'Mathematics',
    teacherName: 'Salma Nabil',
    kidCount: 12,
  },
  {
    id: MOCK_CLASS_IDS.red,
    name: 'Year 11 Extension',
    subjectTitle: 'Mathematics',
    teacherName: null,
    kidCount: 0,
  },
];

const KIDS: Array<[string, string]> = [
  ['omar_h', 'Omar'],
  ['laila.m', 'Laila'],
  ['youssef22', 'Youssef'],
  ['nour_a', 'Nour'],
  ['hana.k', 'Hana'],
  ['adam_s', 'Adam'],
  ['malak_r', 'Malak'],
  ['ziad.t', 'Ziad'],
];

export const mockAdminClass: AdminClassDetail = {
  ...info,
  teacherId: id(21),
  members: KIDS.slice(0, 6).map(([username, name], i) => ({
    kidId: id(100 + i),
    username,
    displayName: name,
  })),
};

export const mockKidMatches: KidMatch[] = [
  { kidId: id(106), username: 'malak_r', displayName: 'Malak', parentName: 'Rania Samir' },
  { kidId: id(102), username: 'youssef22', displayName: 'Youssef', parentName: 'Tarek Hassan' },
];

export const mockTeacherClasses: TeacherClassCard[] = [
  { ...info, kidCount: 8, avgCompletedPct: 46.9, avgGradePct: 74.2 },
  {
    ...info,
    id: MOCK_CLASS_IDS.green,
    name: 'Year 10 Green',
    kidCount: 12,
    avgCompletedPct: 21.5,
    avgGradePct: 68,
  },
  {
    ...info,
    id: MOCK_CLASS_IDS.red,
    name: 'Year 11 Extension',
    kidCount: 3,
    avgCompletedPct: 0,
    avgGradePct: null,
  },
];

const SECTIONS = [
  { id: id(31), title: 'Number' },
  { id: id(32), title: 'Algebra' },
];
const LESSONS: Array<[string, number]> = [
  ['Fractions and decimals', 0],
  ['Standard form', 0],
  ['Percentages', 0],
  ['Ratio and proportion', 0],
  ['Expanding brackets', 1],
  ['Factorising', 1],
  ['Linear equations', 1],
  ['Simultaneous equations', 1],
];

/** How far each kid got: lessons completed, then the exam grades, then one lesson in progress. */
const PLAN: Array<{ done: number; grades: number[] }> = [
  { done: 7, grades: [92, 88, 95, 81, 90, 86, 78] },
  { done: 6, grades: [76, 82, 70, 88, 64, 71] },
  { done: 5, grades: [58, 66, 72, 61, 69] },
  { done: 4, grades: [85, 90, 79, 94] },
  { done: 3, grades: [70, 62, 75] },
  { done: 2, grades: [55, 60] },
  { done: 1, grades: [48] },
  { done: 0, grades: [] },
];

function lessonRow(kidIndex: number, lessonIndex: number): LessonProgressRow {
  const plan = PLAN[kidIndex]!;
  const [title, section] = LESSONS[lessonIndex]!;
  const done = lessonIndex < plan.done;
  const current = lessonIndex === plan.done;
  return {
    kid_id: id(100 + kidIndex),
    subject_id: MOCK_CLASS_IDS.subject,
    subject_position: 1,
    section_id: SECTIONS[section]!.id,
    section_position: section + 1,
    lesson_id: id(200 + lessonIndex),
    lesson_title: title,
    lesson_position: lessonIndex + 1,
    watched_pct: done ? 100 : current ? 45 : 0,
    last_position_s: 0,
    quiz_attempts_submitted: done ? 2 : current ? 1 : 0,
    best_quiz_pct: done ? Math.min(100, (plan.grades[lessonIndex] ?? 60) + 5) : current ? 50 : null,
    exam_attempts_used: done ? 1 : 0,
    exam_max_attempts: 2,
    best_exam_pct: done ? (plan.grades[lessonIndex] ?? null) : null,
    completed_at: done ? '2026-12-01T09:00:00Z' : null,
    last_activity_at: done || current ? '2026-12-06T16:20:00Z' : null,
    status: done ? 'completed' : current ? 'in_progress' : 'not_started',
  };
}

const average = (xs: number[]) =>
  xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null;

const summary: KidSummaryRow[] = KIDS.map(([username, name], i) => ({
  kid_id: id(100 + i),
  username,
  display_name: name,
  lessons_total: LESSONS.length,
  lessons_completed: PLAN[i]!.done,
  completed_pct: (PLAN[i]!.done / LESSONS.length) * 100,
  avg_best_exam_pct: average(PLAN[i]!.grades),
  last_activity_at: '2026-12-06T16:20:00Z',
}));

export const mockClassProgress: ClassProgress = {
  info,
  sections: SECTIONS,
  summary,
  lessons: KIDS.flatMap((_, k) => LESSONS.map((__, l) => lessonRow(k, l))),
};

export const mockEmptyClassProgress: ClassProgress = {
  ...mockClassProgress,
  summary: [],
  lessons: [],
};

const attempt = (
  n: number,
  lesson: number,
  kind: 'quiz' | 'exam',
  number: number,
  percent: number | null,
  status: AttemptHistoryRow['status'] = 'submitted',
): AttemptHistoryRow => ({
  attempt_id: id(300 + n),
  kid_id: id(101),
  assessment_id: id(400 + lesson * 2 + (kind === 'exam' ? 1 : 0)),
  kind,
  assessment_title: `${LESSONS[lesson]![0]} ${kind}`,
  lesson_id: id(200 + lesson),
  lesson_title: LESSONS[lesson]![0],
  section_id: SECTIONS[LESSONS[lesson]![1]]!.id,
  subject_id: MOCK_CLASS_IDS.subject,
  status,
  attempt_number: number,
  max_attempts: kind === 'exam' ? 2 : null,
  started_at: `2026-12-0${Math.max(1, 6 - n)}T15:${String(10 + n).padStart(2, '0')}:00Z`,
  deadline_at: null,
  submitted_at: status === 'in_progress' ? null : '2026-12-06T15:30:00Z',
  score: percent === null ? null : percent / 10,
  max_score: 10,
  percent,
  counts_for_grade: status === 'submitted',
});

export const mockKidDetail: KidDetail = {
  info,
  kid: { kidId: id(101), username: 'laila.m', displayName: 'Laila' },
  summary: summary[1]!,
  sections: SECTIONS,
  lessons: LESSONS.map((_, l) => lessonRow(1, l)),
  attempts: [
    attempt(0, 6, 'quiz', 1, null, 'in_progress'),
    attempt(1, 5, 'exam', 2, 71),
    attempt(2, 5, 'exam', 1, 52),
    attempt(3, 5, 'quiz', 1, 80),
    attempt(4, 4, 'exam', 1, 64),
  ],
};

export const mockAttemptReview: AttemptReviewResponse = {
  kid_id: id(101),
  attempt: {
    id: id(301),
    assessment_id: id(411),
    kind: 'exam',
    title: 'Factorising exam',
    status: 'submitted',
    started_at: '2026-12-06T15:11:00Z',
    deadline_at: '2026-12-06T15:31:00Z',
    submitted_at: '2026-12-06T15:28:00Z',
    score: 7,
    max_score: 10,
    percent: 70,
  },
  solutions_open: true,
  attempts_left: 1,
  questions: [
    {
      question_id: id(501),
      position: 1,
      type: 'mcq',
      stem_md: 'Factorise $x^2 + 5x + 6$.',
      options: [
        { id: 'a', text_md: '$(x + 1)(x + 6)$' },
        { id: 'b', text_md: '$(x + 2)(x + 3)$' },
        { id: 'c', text_md: '$(x - 2)(x - 3)$' },
      ],
      marks: 4,
      calculator: false,
      image_path: null,
      image_url: null,
      image_expires_at: null,
      answer: { choice: 'b' },
      is_correct: true,
      feedback: 'correct',
      marks_awarded: 4,
      correct_choice: 'b',
      solution_md:
        'Find two numbers that multiply to $6$ and add to $5$: $2$ and $3$. So $x^2 + 5x + 6 = (x + 2)(x + 3)$.',
    },
    {
      question_id: id(502),
      position: 2,
      type: 'numeric',
      stem_md:
        'One factor of $2x^2 + 7x + 3$ is $(2x + 1)$. If the other factor is $(x + k)$, find $k$.',
      options: null,
      marks: 3,
      calculator: false,
      image_path: null,
      image_url: null,
      image_expires_at: null,
      answer: { text: '3' },
      is_correct: true,
      feedback: 'correct',
      marks_awarded: 3,
      correct_choice: null,
      solution_md: '$(2x + 1)(x + k) = 2x^2 + (2k + 1)x + k$, so $k = 3$.',
    },
    {
      question_id: id(503),
      position: 3,
      type: 'mcq',
      stem_md: 'Which is the full factorisation of $3x^2 - 12$?',
      options: [
        { id: 'a', text_md: '$3(x^2 - 4)$' },
        { id: 'b', text_md: '$3(x - 2)(x + 2)$' },
        { id: 'c', text_md: '$(3x - 6)(x + 2)$' },
      ],
      marks: 3,
      calculator: false,
      image_path: null,
      image_url: null,
      image_expires_at: null,
      answer: { choice: 'a' },
      is_correct: false,
      feedback: 'incorrect',
      marks_awarded: 0,
      correct_choice: 'b',
      solution_md:
        'Take out $3$, then use the difference of two squares: $x^2 - 4 = (x - 2)(x + 2)$.',
    },
  ],
};

const lessonOptions = LESSONS.map(([title, section], l) => ({
  id: id(200 + l),
  title,
  sectionTitle: SECTIONS[section]!.title,
}));

export const mockAttachmentsPage: AttachmentsPage = {
  info,
  kids: KIDS.map(([, name], i) => ({ id: id(100 + i), name })),
  lessons: lessonOptions,
  lessonId: id(205),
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
