// Mock content for the gallery and the tests. Made-up questions, no real people.
import type { ExamIntro, MarkedAnswer, ReviewQuestion, AttemptQuestion } from '../model/types';
import { samplePictureUri } from '@/ui';
import type { ResultSummary } from '../model/results';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const SAMPLE_QUESTIONS: AttemptQuestion[] = [
  {
    question_id: id(1),
    position: 1,
    type: 'mcq',
    stem_md: 'A circle has radius $5\\text{ cm}$. Which expression gives its area?',
    options: [
      { id: 'a', text_md: '$10\\pi\\text{ cm}^2$' },
      { id: 'b', text_md: '$25\\pi\\text{ cm}^2$' },
      { id: 'c', text_md: '$5\\pi^2\\text{ cm}^2$' },
      { id: 'd', text_md: '$\\dfrac{25}{\\pi}\\text{ cm}^2$' },
    ],
    marks: 1,
    calculator: false,
    image_path: null,
    image_url: null,
    image_expires_at: null,
  },
  {
    question_id: id(2),
    position: 2,
    type: 'exact',
    stem_md: 'Write $\\sqrt{48}$ in the form $a\\sqrt{b}$, where $b$ is as small as possible.',
    options: null,
    marks: 2,
    calculator: false,
    image_path: '00000000-0000-4000-8000-000000000002.png',
    image_url: samplePictureUri,
    image_expires_at: '2026-12-06T18:10:00.000Z',
  },
  {
    question_id: id(3),
    position: 3,
    type: 'numeric',
    stem_md: 'Work out $\\dfrac{3}{4} + \\dfrac{2}{3}$. Give your answer as a fraction.',
    options: null,
    marks: 2,
    calculator: false,
    image_path: null,
    image_url: null,
    image_expires_at: null,
  },
  {
    question_id: id(4),
    position: 4,
    type: 'mcq',
    stem_md: 'Which of these is a prime number?',
    options: [
      { id: 'a', text_md: '21' },
      { id: 'b', text_md: '27' },
      { id: 'c', text_md: '29' },
      { id: 'd', text_md: '33' },
    ],
    marks: 1,
    calculator: true,
    image_path: null,
    image_url: null,
    image_expires_at: null,
  },
];

export const SAMPLE_IDS = { attempt: id(100), assessment: id(200) };

const SOLUTIONS = [
  'The area of a circle is $A = \\pi r^2$.\n\n$$A = \\pi \\times 5^2 = 25\\pi\\text{ cm}^2$$',
  '$48 = 16 \\times 3$, and $\\sqrt{16} = 4$, so $\\sqrt{48} = 4\\sqrt{3}$.',
  'Use the common denominator $12$:\n\n$$\\frac{9}{12} + \\frac{8}{12} = \\frac{17}{12}$$',
  '$29$ has no factors other than $1$ and itself.',
];

export const SAMPLE_MARKED: MarkedAnswer[] = [
  {
    question_id: id(1),
    answer: { choice: 'b' },
    is_correct: true,
    feedback: 'correct',
    marks_awarded: 1,
    max_marks: 1,
    correct_choice: 'b',
    solution_md: SOLUTIONS[0] ?? '',
  },
  {
    question_id: id(4),
    answer: { choice: 'b' },
    is_correct: false,
    feedback: 'incorrect',
    marks_awarded: 0,
    max_marks: 1,
    correct_choice: 'c',
    solution_md: SOLUTIONS[3] ?? '',
  },
];

export const SAMPLE_REVIEW: ReviewQuestion[] = SAMPLE_QUESTIONS.map((q, i) => {
  const answers = [{ choice: 'b' }, { text: '4√(3)' }, { text: '17/12' }, { choice: 'b' }];
  const right = i !== 3;
  return {
    ...q,
    answer: answers[i] ?? null,
    is_correct: right,
    feedback: right ? 'correct' : 'incorrect',
    marks_awarded: right ? q.marks : 0,
    correct_choice: q.type === 'mcq' ? (i === 0 ? 'b' : 'c') : null,
    solution_md: SOLUTIONS[i] ?? '',
  };
});

/** The same review while the exam's solutions are closed: no key, no solution, plain feedback. */
export const SAMPLE_REVIEW_LOCKED: ReviewQuestion[] = SAMPLE_REVIEW.map((q) => {
  const locked: ReviewQuestion = { ...q };
  delete locked.correct_choice;
  delete locked.solution_md;
  return locked;
});

export const SAMPLE_INTRO: ExamIntro = {
  assessmentId: SAMPLE_IDS.assessment,
  title: 'Circles: exam',
  timeLimitS: 20 * 60,
  maxAttempts: 4,
  attemptsUsed: 0,
  openAttempt: null,
  lastClosedAttemptId: null,
  grades: [],
};

/** An exam taken `n` times, each time a little better. */
export const sampleIntroAfter = (n: number): ExamIntro => ({
  ...SAMPLE_INTRO,
  attemptsUsed: n,
  lastClosedAttemptId: SAMPLE_IDS.attempt,
  grades: Array.from({ length: n }, (_, i) => ({
    attemptId: i === n - 1 ? SAMPLE_IDS.attempt : `${SAMPLE_IDS.attempt}-${i}`,
    number: i + 1,
    at: `2026-12-${String(2 + 3 * i).padStart(2, '0')}T17:02:00Z`,
    percent: 55 + 12.5 * i,
    late: false,
  })),
});

export const SAMPLE_SUMMARY: ResultSummary = {
  kind: 'exam',
  percent: 83.33,
  score: 5,
  maxScore: 6,
  correct: 3,
  total: 4,
  late: false,
  durationS: 742,
};

/** The second step of help on the question about fractions. */
export const SAMPLE_METHOD =
  'Write both fractions with the denominator $12$: $\\dfrac{3}{4} = \\dfrac{9}{12}$ and $\\dfrac{2}{3} = \\dfrac{8}{12}$.\n\n$\\dfrac{9}{12} + \\dfrac{8}{12} = {?}$';

/** A training exam's report: twelve questions, some wrong, each with the lesson that teaches it. */
export const SAMPLE_REPORT: ReviewQuestion[] = Array.from({ length: 12 }, (_, i) => {
  const q = SAMPLE_REVIEW[i % SAMPLE_REVIEW.length]!;
  const lessons = ['Area of a circle', 'Surds', 'Adding fractions', 'Prime numbers'];
  const wrong = i === 2 || i === 3 || i === 9;
  return {
    ...q,
    question_id: id(300 + i),
    position: i + 1,
    answer: wrong ? (i === 2 ? { text: '5/7' } : i === 9 ? null : q.answer) : q.answer,
    is_correct: !wrong,
    feedback: wrong ? (i === 9 ? 'no_answer' : 'incorrect') : 'correct',
    marks_awarded: wrong ? 0 : q.marks,
    ...(q.type === 'numeric' ? { correct_answer: '17/12' } : {}),
    ...(q.type === 'exact' ? { correct_answer: '4√(3)' } : {}),
    lesson: { id: id(400 + i), title: lessons[i % 4]! },
  };
});

export const SAMPLE_REPORT_SUMMARY: ResultSummary = {
  kind: 'exam',
  percent: 72.22,
  score: 13,
  maxScore: 18,
  correct: 9,
  total: 12,
  late: false,
  durationS: 2310,
};
