// @vitest-environment jsdom
// The Free and Pro labels of the content tools (docs/adr/0127): who may change them, the chapter
// action that names the chapter and the count, and the line shown while everything is open.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { mockLesson, mockSubjectTree } from '../model/gallery-mocks';
import type { LessonAccess } from '../model/types';
import { unitName } from '../model/units';
import { LessonEditorScreen } from './lesson-editor-screen';
import { SubjectScreen } from './subject-screen';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.ComponentProps<'a'>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

const t = strings.content;
const never = vi.fn();
const actions = {
  create: never,
  rename: never,
  setPublished: never,
  reorder: never,
  remove: never,
  saveLesson: never,
  uploadLessonImage: never,
  signLessonImages: () => Promise.resolve({ ok: true as const, data: [] }),
};
const setFreeMock = () => vi.fn(() => Promise.resolve({ ok: true as const, data: { changed: 1 } }));

const subject = (access: LessonAccess) =>
  render(
    <ToastProvider>
      <SubjectScreen subject={mockSubjectTree} actions={actions} access={access} />
    </ToastProvider>,
  );
const lesson = (access: LessonAccess) =>
  render(
    <ToastProvider>
      <LessonEditorScreen
        lesson={{ ...mockLesson, free: false }}
        actions={actions}
        access={access}
        tabs={null}
      />
    </ToastProvider>,
  );

/** Radix opens a menu on the pointer or a key, not on a click event alone. */
const openMenu = (name: string) =>
  fireEvent.keyDown(screen.getByRole('button', { name }), { key: 'Enter' });

const chapter = mockSubjectTree.sections[0]!;
const first = chapter.lessons[0]!;

describe('the chapter list', () => {
  it('says what hides a published lesson from kids (docs/adr/0137)', () => {
    subject({ openToAll: true, setFree: null });
    expect(screen.getAllByText('Coming Soon for kids: no video, no quiz, no lab')).toHaveLength(1);
  });

  it('lets an admin change one lesson from its row', () => {
    const setFree = setFreeMock();
    subject({ openToAll: false, setFree });
    openMenu(t.access.change(first.title, first.free === true));
    const other = first.free !== true;
    fireEvent.click(
      screen.getByRole('menuitemradio', { name: new RegExp(`^${t.access.label(other)}`) }),
    );
    expect(setFree).toHaveBeenCalledWith({ kind: 'lesson', id: first.id, free: other });
  });

  it('makes a whole chapter Free after a question with its name and the count', async () => {
    const setFree = setFreeMock();
    subject({ openToAll: false, setFree });
    openMenu(t.section.actions(unitName(chapter)));
    fireEvent.click(screen.getByRole('menuitem', { name: t.access.chapterAction(true) }));
    const dialog = screen.getByRole('dialog', {
      name: t.access.chapterTitle(true, unitName(chapter)),
    });
    expect(setFree).not.toHaveBeenCalled();
    const count = chapter.lessons.length;
    expect(dialog.textContent).toContain(`${count} lessons`);
    fireEvent.click(
      within(dialog).getByRole('button', { name: t.access.chapterConfirm(true, count) }),
    );
    expect(setFree).toHaveBeenCalledWith({ kind: 'section', id: chapter.id, free: true });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('shows an editor the labels and no way to change them', () => {
    subject({ openToAll: false, setFree: null });
    expect(screen.getAllByText(t.access.label(false)).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /change who can open/ })).toBeNull();
    openMenu(t.section.actions(unitName(chapter)));
    expect(screen.queryByRole('menuitem', { name: t.access.chapterAction(true) })).toBeNull();
  });

  it('says that every lesson is open only while that is so', () => {
    subject({ openToAll: true, setFree: null });
    expect(screen.getByText(t.access.openToAll)).toBeTruthy();
    cleanup();
    subject({ openToAll: false, setFree: null });
    expect(screen.queryByText(t.access.openToAll)).toBeNull();
  });
});

describe('the lesson page', () => {
  it('lets an admin change it, but not over typed text that is not saved', async () => {
    const setFree = setFreeMock();
    lesson({ openToAll: true, setFree });
    expect(screen.getByText(t.access.openToAll)).toBeTruthy();
    const menu = screen.getByRole('button', { name: t.access.change(mockLesson.title, false) });
    openMenu(t.access.change(mockLesson.title, false));
    fireEvent.click(screen.getByRole('menuitemradio', { name: /^Free/ }));
    expect(setFree).toHaveBeenCalledWith({ kind: 'lesson', id: mockLesson.id, free: true });
    fireEvent.change(screen.getByLabelText(t.forms.title), { target: { value: 'Two' } });
    await waitFor(() => expect(menu).toHaveProperty('disabled', true));
  });

  it('shows an editor the label only', () => {
    lesson({ openToAll: false, setFree: null });
    expect(screen.getByText(t.access.label(false))).toBeTruthy();
    expect(screen.queryByRole('button', { name: /change who can open/ })).toBeNull();
  });
});
