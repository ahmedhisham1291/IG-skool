// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { strings } from '@/strings';
import {
  mockAttemptReview,
  mockClassProgress,
  mockKidDetail,
  mockTeacherClasses,
} from '../model/gallery-mocks';
import type { ClassProgress, KidDetail } from '../model/types';
import { AttemptReviewScreen } from './attempt-review-screen';
import { ClassScreen } from './class-screen';
import { KidScreen } from './kid-screen';
import { TeacherClassesScreen } from './teacher-classes-screen';

// The class pages read a percentage by the one rule of packages/shared (docs/adr/0099), as the
// phone does: 99.5 is 99%, never full marks, and a watched 89.6 is 89%, never the 90% that
// completes a lesson. Before, the panel rounded to nearest and showed 100% and 90%.
afterEach(cleanup);

const s = strings.classes.summary;
const ALMOST = 99.5;

function expectNoFullMarks() {
  expect(screen.queryAllByText('100%')).toHaveLength(0);
  expect(document.body.innerHTML).not.toContain('100%');
}

describe('class pages never show full marks before they are reached', () => {
  it('the teacher home: average completion and grade of a class', () => {
    const [first] = mockTeacherClasses;
    render(
      <TeacherClassesScreen
        state={{
          kind: 'ready',
          classes: [{ ...first!, avgCompletedPct: ALMOST, avgGradePct: ALMOST }],
        }}
      />,
    );
    expect(screen.getAllByText('99%')).toHaveLength(2);
    expect(screen.getByRole('img', { name: s.completedLabel(99) })).toBeTruthy();
    expectNoFullMarks();
  });

  it('a class: the summary, the grid and its averages', () => {
    const progress: ClassProgress = {
      ...mockClassProgress,
      summary: mockClassProgress.summary.map((row) => ({
        ...row,
        completed_pct: ALMOST,
        avg_best_exam_pct: ALMOST,
      })),
      lessons: mockClassProgress.lessons.map((row) =>
        row.best_exam_pct === null ? row : { ...row, best_exam_pct: ALMOST },
      ),
    };
    render(<ClassScreen progress={progress} attachmentsOn={false} />);
    expect(screen.getByRole('img', { name: s.completedLabel(99) })).toBeTruthy();
    expect(screen.getByRole('img', { name: s.gradeLabel(99) })).toBeTruthy();
    expect(screen.getAllByText('99%').length).toBeGreaterThan(4);
    expectNoFullMarks();
  });

  it('a kid: the summary, lesson grades, watched shares, unit tests and attempts', () => {
    const detail: KidDetail = {
      ...mockKidDetail,
      summary: { ...mockKidDetail.summary!, completed_pct: ALMOST, avg_best_exam_pct: ALMOST },
      lessons: mockKidDetail.lessons.map((row, i) =>
        i === 0
          ? { ...row, watched_pct: 89.6, best_quiz_pct: ALMOST, best_exam_pct: ALMOST }
          : { ...row, watched_pct: 0, best_quiz_pct: null, best_exam_pct: null },
      ),
      unitTests: mockKidDetail.unitTests.map((row) => ({ ...row, best_pct: ALMOST })),
      attempts: mockKidDetail.attempts.map((row) => ({ ...row, percent: ALMOST })),
    };
    render(<KidScreen detail={detail} />);
    expect(screen.getByRole('img', { name: s.completedLabel(99) })).toBeTruthy();
    expect(screen.getByRole('img', { name: s.gradeLabel(99) })).toBeTruthy();
    expect(screen.getByText('89%')).toBeTruthy();
    expect(screen.queryByText('90%')).toBeNull();
    expectNoFullMarks();
  });

  it('an attempt review: the score', () => {
    const [kid] = mockClassProgress.summary;
    render(
      <AttemptReviewScreen
        data={{
          info: mockClassProgress.info,
          kid: { kidId: kid!.kid_id, username: kid!.username, displayName: kid!.display_name },
          review: {
            ...mockAttemptReview,
            attempt: { ...mockAttemptReview.attempt, percent: ALMOST },
          },
        }}
      />,
    );
    expect(screen.getByRole('img', { name: `${strings.classes.review.score} 99%` })).toBeTruthy();
    expectNoFullMarks();
  });
});
