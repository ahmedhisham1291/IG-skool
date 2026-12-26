// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { formatDate } from '@/lib/dates';
import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { failureFrom, failureMessage } from '../model/result';
import type { LessonDetail } from '../model/types';
import { LessonEditorScreen } from './lesson-editor-screen';
import { LessonHubScreen } from './lesson-hub-screen';

// A lesson its file in the repository withdrew (docs/adr/0129): the panel shows why and offers
// no way to publish, save or delete it.
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
afterEach(cleanup);

const t = strings.content;
const reason = 'Learner 8, section 7.6, page 160: the book does not teach it.';
const lesson: LessonDetail = {
  id: '40000000-0000-4000-8000-000000000000',
  title: 'Reordering to make wholes',
  summary: 'Order the fractions first.',
  notesMd: 'Look for a whole.',
  kind: 'lesson',
  labSlug: null,
  status: 'draft',
  publishedAt: null,
  updatedAt: '2026-12-26T12:20:00+00:00',
  parentsPublished: true,
  section: { id: '30000000-0000-4000-8000-000000000000', title: 'Fractions', book: 'Learner 8' },
  subject: { id: '10000000-0000-4000-8000-000000000000', title: 'Maths' },
  alsoIn: [],
  video: null,
  withdrawn: { reason, date: '2026-12-26' },
};
const actions = {
  saveLesson: vi.fn(),
  remove: vi.fn(),
  uploadLessonImage: vi.fn(),
  signLessonImages: vi.fn(async () => ({ ok: true as const, data: [] })),
};

const editor = (detail: LessonDetail) =>
  render(
    <ToastProvider>
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={detail}
        actions={actions}
        tabs={null}
      />
    </ToastProvider>,
  );

describe('a withdrawn lesson in the panel', () => {
  it('shows its reason and date, read only', () => {
    editor(lesson);
    expect(screen.getByText(t.status.withdrawn)).toBeTruthy();
    expect(
      screen.getByText(t.withdrawn.reason(formatDate('2026-12-26', 'UTC'), reason)),
    ).toBeTruthy();
    expect(screen.getByText(t.withdrawn.lessonNote)).toBeTruthy();
    for (const name of [t.editor.publish, t.editor.saveDraft, t.editor.save, t.editor.delete])
      expect(screen.queryByRole('button', { name })).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('is an ordinary draft without the marker', () => {
    editor({ ...lesson, withdrawn: null });
    expect(screen.getByRole('button', { name: t.editor.publish })).toBeTruthy();
    expect(screen.queryByText(t.status.withdrawn)).toBeNull();
  });

  it('says so in every section of the lesson page', () => {
    render(
      <LessonHubScreen lesson={lesson} current="quiz" files={false} exam={false}>
        quiz
      </LessonHubScreen>,
    );
    expect(
      screen.getByText(t.withdrawn.reason(formatDate('2026-12-26', 'UTC'), reason)),
    ).toBeTruthy();
  });

  it('explains a publish the server refused', () => {
    expect(failureFrom({ code: 'IG004' })).toBe('withdrawn');
    expect(failureMessage('withdrawn')).toBe(t.failures.withdrawn);
  });
});
