// Mock classes, kids and attempts for the gallery and the tests. Invented names only.
import type { AttemptHistoryRow, KidSummaryRow, LessonProgressRow } from '@ig-skool/shared';
import { buildClassDetail, buildClassList, type ClassDetail, type ClassList } from './classes';

export const sampleId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
export const NOW = new Date('2026-12-07T12:00:00Z');

const BLUE = sampleId(300);
const GOLD = sampleId(301);
const GREEN = sampleId(302);

type KidSeed = [
  n: number,
  name: string,
  username: string,
  done: number,
  grade: number | null,
  active: string | null,
];

const KIDS: KidSeed[] = [
  [900, 'Omar', 'omar.k', 4, 86, '2026-12-06T18:20:00Z'],
  [901, 'Laila', 'laila.m', 7, 91, '2026-12-05T16:00:00Z'],
  [902, 'Youssef', 'youssef.a', 2, 64, '2026-11-24T15:00:00Z'],
  [903, 'Nour', 'nour.h', 5, 78, '2026-12-04T17:30:00Z'],
  [904, 'Karim', 'karim.s', 0, null, null],
  [905, 'Salma', 'salma.r', 9, 88, '2026-12-07T09:10:00Z'],
];

export function kidRow([n, name, username, done, grade, active]: KidSeed): KidSummaryRow {
  return {
    kid_id: sampleId(n),
    username,
    display_name: name,
    lessons_total: 11,
    lessons_completed: done,
    completed_pct: Math.round((done / 11) * 10000) / 100,
    avg_best_exam_pct: grade,
    last_activity_at: active,
  };
}

export const sampleKidRows: KidSummaryRow[] = KIDS.map(kidRow);

const MEMBERS = [
  ...[900, 901, 902, 904].map((n) => ({ class_id: BLUE, kid_id: sampleId(n) })),
  ...[903, 905, 901].map((n) => ({ class_id: GOLD, kid_id: sampleId(n) })),
];

export function sampleClassList(): ClassList {
  return buildClassList(
    [
      { id: GOLD, name: 'Year 11 Gold' },
      { id: BLUE, name: 'Year 10 Blue' },
      { id: GREEN, name: 'Year 10 Green' },
    ],
    MEMBERS,
    sampleKidRows,
    NOW,
  );
}

const LESSONS: [n: number, section: number, pos: number, title: string][] = [
  [100, 1, 1, 'Fractions and decimals'],
  [101, 1, 2, 'Percentages'],
  [102, 1, 3, 'Standard form'],
  [103, 1, 4, 'Ratio and proportion'],
  [110, 2, 1, 'Expressions and terms'],
];

function lessonRow(
  kid: KidSummaryRow,
  [n, section, pos, title]: (typeof LESSONS)[number],
): LessonProgressRow {
  const done = pos + section * 2 <= kid.lessons_completed + 2;
  return {
    kid_id: kid.kid_id,
    subject_id: sampleId(1),
    subject_position: 1,
    section_id: sampleId(9 + section),
    section_position: section,
    lesson_id: sampleId(n),
    lesson_title: title,
    lesson_position: pos,
    watched_pct: done ? 100 : 30,
    last_position_s: 0,
    quiz_attempts_submitted: done ? 1 : 0,
    best_quiz_pct: done ? (kid.avg_best_exam_pct ?? 70) : null,
    exam_attempts_used: 0,
    exam_max_attempts: null,
    best_exam_pct: null,
    completed_at: done ? '2026-12-01T17:00:00Z' : null,
    last_activity_at: kid.last_activity_at,
    status: done ? 'completed' : 'in_progress',
    kind: 'lesson',
    completable: true,
  };
}

/** Every kid-and-lesson row of these kids, as class_lesson_progress answers them. */
export function sampleLessonRows(kids: readonly KidSummaryRow[]): LessonProgressRow[] {
  return kids.flatMap((k) => LESSONS.map((l) => lessonRow(k, l)));
}

export function sampleClassDetail(): ClassDetail {
  const kids = sampleKidRows.filter((k) =>
    MEMBERS.some((m) => m.class_id === BLUE && m.kid_id === k.kid_id),
  );
  return buildClassDetail({ id: BLUE, name: 'Year 10 Blue' }, kids, sampleLessonRows(kids), NOW);
}

export function sampleAttempt(
  n: number,
  kind: 'quiz' | 'exam',
  lesson: string,
  status: AttemptHistoryRow['status'],
  at: string,
  percent: number | null,
  attemptNumber = 1,
): AttemptHistoryRow {
  return {
    attempt_id: sampleId(700 + n),
    kid_id: sampleId(900),
    assessment_id: sampleId(800 + n),
    kind,
    assessment_title: `${lesson} ${kind}`,
    lesson_id: sampleId(100 + n),
    lesson_title: lesson,
    section_id: sampleId(10),
    subject_id: sampleId(1),
    status,
    attempt_number: attemptNumber,
    max_attempts: kind === 'exam' ? 2 : null,
    started_at: at,
    deadline_at: null,
    submitted_at: status === 'in_progress' ? null : at,
    score: percent,
    max_score: percent === null ? null : 100,
    percent,
    counts_for_grade: status === 'submitted',
  };
}

export const sampleAttempts: AttemptHistoryRow[] = [
  sampleAttempt(1, 'quiz', 'Ratio and proportion', 'in_progress', '2026-12-06T18:20:00Z', null),
  sampleAttempt(2, 'exam', 'Standard form', 'submitted', '2026-12-03T18:05:00Z', 85),
  sampleAttempt(3, 'exam', 'Percentages', 'expired', '2026-12-02T17:02:00Z', 60, 2),
  sampleAttempt(4, 'exam', 'Percentages', 'submitted', '2026-12-02T16:40:00Z', 78),
  sampleAttempt(5, 'quiz', 'Percentages', 'submitted', '2026-12-02T16:20:00Z', 83, 2),
];
