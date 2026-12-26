// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import type { ContentResult } from '../model/result';
import type { LessonDetail } from '../model/types';
import { LessonEditorScreen } from './lesson-editor-screen';

// With cacheComponents, Next.js brings back an earlier state of the route and hands the editor
// fresh data. A clean form takes it and its version; a form with typed edits keeps them, is
// refused, and can load the latest from the screen (review of 14 Dec night, item 1).
const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh }) }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.content;
const LOADED = '2026-12-06T12:20:00.100001+00:00';
const FRESH = '2026-12-06T12:40:00.200002+00:00';
const lesson: LessonDetail = {
  id: '40000000-0000-4000-8000-000000000000',
  title: 'Area of a circle',
  summary: 'Radius and area.',
  notesMd: 'Area is pi r squared.',
  kind: 'lesson',
  labSlug: null,
  status: 'draft',
  publishedAt: null,
  updatedAt: LOADED,
  parentsPublished: true,
  section: { id: '30000000-0000-4000-8000-000000000000', title: 'Mensuration', book: null },
  subject: { id: '10000000-0000-4000-8000-000000000000', title: 'Maths' },
  alsoIn: [],
  video: null,
};
const fresh: LessonDetail = {
  ...lesson,
  notesMd: 'Notes changed elsewhere.',
  status: 'published',
  updatedAt: FRESH,
};

function setup(...answers: ContentResult<{ updatedAt: string }>[]) {
  const saveLesson = vi.fn(
    async (input: { expectedUpdatedAt: string }): Promise<ContentResult<{ updatedAt: string }>> => {
      void input;
      return answers.shift() ?? { ok: true, data: { updatedAt: '2026-12-06T13:00:00+00:00' } };
    },
  );
  const actions = {
    saveLesson,
    remove: vi.fn(async (): Promise<ContentResult> => ({ ok: true, data: undefined })),
    uploadLessonImage: vi.fn(async (): Promise<ContentResult<{ name: string; url: string }>> => ({
      ok: false,
      failure: 'internal',
    })),
    signLessonImages: vi.fn(async (): Promise<ContentResult<{ name: string; url: string }[]>> => ({
      ok: true,
      data: [],
    })),
  };
  const page = (detail: LessonDetail) => (
    <ToastProvider>
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={detail}
        actions={actions}
        tabs={null}
      />
    </ToastProvider>
  );
  const view = render(page(lesson));
  const handOver = (detail: LessonDetail) => view.rerender(page(detail));
  const sent = (n: number) => saveLesson.mock.calls[n]?.[0].expectedUpdatedAt;
  const notes = () => screen.getByLabelText(t.forms.notes) as HTMLTextAreaElement;
  return { saveLesson, handOver, sent, notes };
}

describe('LessonEditorScreen with fresh page data', () => {
  it('takes fresh data and its version while nothing was typed', async () => {
    const { saveLesson, handOver, sent, notes } = setup();
    handOver(fresh);
    expect(notes().value).toBe('Notes changed elsewhere.');
    fireEvent.click(screen.getByRole('button', { name: t.editor.unpublish }));
    await waitFor(() => expect(saveLesson).toHaveBeenCalledTimes(1));
    expect(sent(0)).toBe(FRESH);
  });

  it('keeps typed edits, is refused, and loads the latest from the screen', async () => {
    const { saveLesson, handOver, sent, notes } = setup({ ok: false, failure: 'conflict' });
    fireEvent.change(notes(), { target: { value: 'Notes typed meanwhile' } });
    handOver(fresh);
    expect(notes().value).toBe('Notes typed meanwhile');
    fireEvent.click(screen.getByRole('button', { name: t.editor.saveDraft }));
    await waitFor(() => expect(saveLesson).toHaveBeenCalledTimes(1));
    expect(sent(0)).toBe(LOADED);
    fireEvent.click(await screen.findByRole('button', { name: strings.ui.stale.reload }));
    expect(refresh).toHaveBeenCalled();
    expect(notes().value).toBe('Notes changed elsewhere.');
    expect(screen.queryByRole('button', { name: strings.ui.stale.reload })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: t.editor.save }));
    await waitFor(() => expect(saveLesson).toHaveBeenCalledTimes(2));
    expect(sent(1)).toBe(FRESH);
  });
});
