// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { appendPicture, missingLinks, pictureLinks } from '../model/pictures';
import type { ContentResult } from '../model/result';
import type { LessonDetail } from '../model/types';
import { LessonEditorScreen } from './lesson-editor-screen';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.content.editor;
const OLD = '5b000000-0000-4000-8000-000000000001.png';
const NEW = '5b000000-0000-4000-8000-000000000002.jpg';
const ok = <T,>(data: T): Promise<ContentResult<T>> => Promise.resolve({ ok: true, data });

const lesson: LessonDetail = {
  id: '40000000-0000-4000-8000-000000000000',
  title: 'Angles',
  summary: '',
  notesMd: `Look:\n\n![A right angle](lesson-image:${OLD})\n\n![Outside](https://example.org/x.png)`,
  kind: 'lesson',
  labSlug: null,
  status: 'draft',
  publishedAt: null,
  updatedAt: '2026-12-06T12:20:00Z',
  parentsPublished: true,
  section: { id: '30000000-0000-4000-8000-000000000000', title: 'Geometry', book: null },
  subject: { id: '10000000-0000-4000-8000-000000000000', title: 'Maths' },
  alsoIn: [],
  video: null,
};

function actions() {
  return {
    saveLesson: vi.fn(() => ok({ updatedAt: '2026-12-07T10:00:00Z' })),
    remove: vi.fn(() => ok(undefined)),
    uploadLessonImage: vi.fn(() => ok({ name: NEW, url: 'https://storage.test/new' })),
    signLessonImages: vi.fn((input: { names: string[] }) =>
      ok(input.names.map((n) => ({ name: n, url: `https://storage.test/${n}` }))),
    ),
  };
}

describe('pictures in notes', () => {
  it('adds a line at the end and lists names without links', () => {
    expect(appendPicture('Text  \n', NEW)).toBe(
      `Text\n\n![Describe the picture](lesson-image:${NEW})\n`,
    );
    expect(missingLinks(lesson.notesMd, new Map())).toEqual([OLD]);
    expect(missingLinks(lesson.notesMd, new Map([[OLD, 'x']]))).toEqual([]);
  });

  it('turns only stored picture names into links, never hostile keys', () => {
    const row = { signedUrl: 'https://storage.test/x', error: null };
    const names = ['__proto__', 'constructor', 'prototype', OLD, NEW];
    const links = pictureLinks(names, [row, row, row, row, { signedUrl: null, error: 'gone' }]);
    expect(links).toEqual([{ name: OLD, url: 'https://storage.test/x' }]);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.getPrototypeOf({})).toBe(Object.prototype);
  });

  it('previews our own pictures through signed links and outside addresses as text', async () => {
    const a = actions();
    render(
      <ToastProvider>
        <LessonEditorScreen
          access={{ openToAll: false, setFree: null }}
          lesson={lesson}
          actions={a}
          tabs={null}
        />
      </ToastProvider>,
    );
    const preview = screen.getByRole('region', { name: t.previewLabel });
    const img = await within(preview).findByAltText('A right angle');
    expect(img.getAttribute('src')).toBe(`https://storage.test/${OLD}`);
    expect(a.signLessonImages).toHaveBeenCalledWith({ lessonId: lesson.id, names: [OLD] });
    expect(preview.querySelectorAll('img')).toHaveLength(1);
    expect(preview.querySelector('[src*="example.org"]')).toBeNull();
  });

  it('uploads a picture and puts its line in the notes', async () => {
    const a = actions();
    render(
      <ToastProvider>
        <LessonEditorScreen
          access={{ openToAll: false, setFree: null }}
          lesson={lesson}
          actions={a}
          tabs={null}
        />
      </ToastProvider>,
    );
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File([new Uint8Array([0xff, 0xd8, 0xff])], 'a.jpg', { type: 'image/jpeg' });
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(a.uploadLessonImage).toHaveBeenCalledTimes(1));
    const notes = screen.getByLabelText(strings.content.forms.notes) as HTMLTextAreaElement;
    await waitFor(() => expect(notes.value).toContain(`lesson-image:${NEW}`));
    expect(await screen.findByText(t.pictureAdded)).toBeTruthy();
  });

  it('says what to do when a picture is refused', async () => {
    const a = actions();
    a.uploadLessonImage.mockImplementationOnce(() =>
      Promise.resolve({ ok: false as const, failure: 'bad_request' as const }),
    );
    render(
      <ToastProvider>
        <LessonEditorScreen
          access={{ openToAll: false, setFree: null }}
          lesson={lesson}
          actions={a}
          tabs={null}
        />
      </ToastProvider>,
    );
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(['x'], 'x.svg')] } });
    expect(await screen.findByText(t.pictureFailed)).toBeTruthy();
  });
});
