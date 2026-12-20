// @vitest-environment jsdom
// The Quiz and Exam sections of the lesson page: the lesson's own assessment, or one way to
// create it for this lesson.
import { cleanup, render, screen, within } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { mockExamValues, mockPooledItems } from '../model/gallery-mocks';
import { QUESTION_ROUTES } from '../model/routes';
import { LessonAssessmentPanel } from './lesson-assessment-panel';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.ComponentProps<'a'>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

const t = strings.questions.lessonPanel;
const LESSON = '50000000-0000-4000-8000-000000000001';
const EXAM = '50000000-0000-4000-8000-000000000002';

describe('LessonAssessmentPanel', () => {
  it('offers to create the quiz for this lesson when it has none', () => {
    render(
      <LessonAssessmentPanel
        lessonId={LESSON}
        kind="quiz"
        state={{ kind: 'ready', assessment: null }}
      />,
    );
    expect(screen.getByRole('heading', { name: t.emptyTitle.quiz })).toBeTruthy();
    expect(screen.getByRole('link', { name: t.createQuiz }).getAttribute('href')).toBe(
      QUESTION_ROUTES.newLessonAssessment(LESSON, 'quiz'),
    );
  });

  // docs/adr/0112: a one-topic lesson has no exam, so none is offered, and the panel says why.
  it('offers no exam to a lesson without one, and says why', () => {
    render(
      <LessonAssessmentPanel
        lessonId={LESSON}
        kind="exam"
        state={{ kind: 'ready', assessment: null }}
      />,
    );
    expect(screen.getByRole('heading', { name: t.emptyTitle.exam })).toBeTruthy();
    expect(screen.getByText(t.emptyBody.exam)).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('shows the alternatives of a slot as one question (docs/adr/0115)', () => {
    render(
      <LessonAssessmentPanel
        lessonId={LESSON}
        kind="quiz"
        state={{
          kind: 'ready',
          assessment: {
            id: EXAM,
            values: { ...mockExamValues, kind: 'quiz', items: mockPooledItems },
            updatedAt: '2026-12-07T10:00:00.000000+00:00',
          },
        }}
      />,
    );
    expect(
      screen.getByText(strings.questions.builder.questionsCount(3, 2 + 3 + 1, 5)),
    ).toBeTruthy();
    expect(screen.getAllByText(strings.questions.builder.slotHeading(2))).toHaveLength(2);
  });

  it('shows the exam with its limits, its questions in order and its edit action', () => {
    render(
      <LessonAssessmentPanel
        lessonId={LESSON}
        kind="exam"
        state={{
          kind: 'ready',
          assessment: {
            id: EXAM,
            values: mockExamValues,
            updatedAt: '2026-12-07T10:00:00.000000+00:00',
          },
        }}
      />,
    );
    expect(screen.getByRole('heading', { name: mockExamValues.title })).toBeTruthy();
    expect(screen.getByText(t.oldExam)).toBeTruthy();
    expect(screen.getByText(strings.questions.assessments.published)).toBeTruthy();
    expect(screen.getByText(t.limits(30, 2))).toBeTruthy();
    const marks = mockExamValues.items.reduce((sum, item) => sum + Number(item.marks), 0);
    expect(
      screen.getByText(
        strings.questions.builder.questionsCount(mockExamValues.items.length, marks),
      ),
    ).toBeTruthy();
    const rows = within(
      screen.getByRole('list', { name: t.listLabel(mockExamValues.title) }),
    ).getAllByRole('listitem');
    expect(rows).toHaveLength(mockExamValues.items.length);
    expect(rows[0]?.textContent).toContain('1');
    expect(screen.getByRole('link', { name: t.edit.exam }).getAttribute('href')).toBe(
      QUESTION_ROUTES.assessment(EXAM),
    );
  });

  it('shows a quiz without exam limits, and says when it has no questions', () => {
    render(
      <LessonAssessmentPanel
        lessonId={LESSON}
        kind="quiz"
        state={{
          kind: 'ready',
          assessment: {
            id: EXAM,
            values: { ...mockExamValues, kind: 'quiz', items: [] },
            updatedAt: '2026-12-07T10:00:00.000000+00:00',
          },
        }}
      />,
    );
    expect(screen.queryByText(t.limits(30, 2))).toBeNull();
    expect(screen.getByText(t.noQuestions)).toBeTruthy();
    expect(screen.getByRole('link', { name: t.edit.quiz })).toBeTruthy();
  });

  it('shows an error with Retry when the quiz did not load', () => {
    render(<LessonAssessmentPanel lessonId={LESSON} kind="quiz" state={{ kind: 'error' }} />);
    expect(screen.getByRole('heading', { name: t.errorTitle.quiz })).toBeTruthy();
    expect(screen.getByRole('button', { name: strings.ui.states.retry })).toBeTruthy();
  });
});
