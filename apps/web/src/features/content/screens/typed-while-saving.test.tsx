// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import {
  mockContentChange,
  mockSignLessonImages,
  mockUploadLessonImage,
} from '../api/mock-actions';
import { mockPlacedLesson } from '../model/gallery-mocks';
import type { ContentResult } from '../model/result';
import { LessonEditorScreen } from './lesson-editor-screen';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
afterEach(cleanup);

const t = strings.content;

// E-22: the answer of a save put the form back to what was sent.
it('keeps the words typed while a save is under way, as unsaved', async () => {
  let answer: (result: ContentResult<{ updatedAt: string }>) => void = () => undefined;
  const saveLesson = vi.fn(
    () => new Promise<ContentResult<{ updatedAt: string }>>((resolve) => (answer = resolve)),
  );
  render(
    <ToastProvider>
      <LessonEditorScreen
        lesson={mockPlacedLesson}
        actions={{
          saveLesson,
          remove: mockContentChange,
          uploadLessonImage: mockUploadLessonImage,
          signLessonImages: mockSignLessonImages,
        }}
        access={{ openToAll: false, setFree: null }}
        tabs={null}
      />
    </ToastProvider>,
  );
  const summary = screen.getByLabelText(t.forms.summary) as HTMLTextAreaElement;
  fireEvent.change(summary, { target: { value: 'first' } });
  fireEvent.click(screen.getByRole('button', { name: t.editor.save }));
  await waitFor(() => expect(saveLesson).toHaveBeenCalled());
  fireEvent.change(summary, { target: { value: 'first and more' } });
  await act(async () => answer({ ok: true, data: { updatedAt: '2026-12-27T10:00:00Z' } }));
  expect(await screen.findByText(t.toasts.saved)).toBeTruthy();
  expect(summary.value).toBe('first and more');
  expect(screen.getByText(t.editor.unsaved)).toBeTruthy();
});
