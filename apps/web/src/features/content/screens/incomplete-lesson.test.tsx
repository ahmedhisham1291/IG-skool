// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import {
  mockContentChange,
  mockContentCreate,
  mockSaveLesson,
  mockSignLessonImages,
  mockUploadLessonImage,
} from '../api/mock-actions';
import { mockPlacedLesson, mockSubjectTree } from '../model/gallery-mocks';
import type { LessonDetail, SectionUnitTest } from '../model/types';
import { LessonEditorScreen } from './lesson-editor-screen';
import { LessonPreviewScreen } from './lesson-preview-screen';
import { SubjectScreen } from './subject-screen';

// E-20: a published lesson without a video, notes, a quiz or a lab is seen by nobody
// (docs/adr/0137), so no page of it may say that students see it.
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
afterEach(cleanup);

const t = strings.content;
const actions = {
  create: mockContentCreate,
  rename: mockContentChange,
  setPublished: mockContentChange,
  reorder: mockContentChange,
  remove: mockContentChange,
  saveLesson: mockSaveLesson,
  uploadLessonImage: mockUploadLessonImage,
  signLessonImages: mockSignLessonImages,
};
const access = { openToAll: false, setFree: null };
const complete: LessonDetail = { ...mockPlacedLesson, missingParts: [] };
const incomplete: LessonDetail = { ...mockPlacedLesson, missingParts: ['video', 'lab'] };
const why = t.lessonRow.hiddenFromKids(['video', 'lab']);
const text = () => document.body.textContent ?? '';

const editor = (lesson: LessonDetail) =>
  render(
    <ToastProvider>
      <LessonEditorScreen lesson={lesson} actions={actions} access={access} tabs={null} />
    </ToastProvider>,
  );

describe('a published lesson that is not complete', () => {
  it('says on the editor page why students do not see it, not that they do', () => {
    editor(incomplete);
    expect(text()).toContain(why);
    expect(text()).not.toContain('Students see this lesson');
    expect(text()).not.toContain('Students also see this lesson');
    fireEvent.click(screen.getByRole('button', { name: t.editor.delete }));
    expect(within(screen.getByRole('alertdialog')).queryByText(/Students see it/)).toBeNull();
  });

  it('still says that students see a complete one, here and in its other unit', () => {
    editor(complete);
    expect(text()).toContain(t.editor.liveNote);
    expect(text()).toContain('Students also see this lesson in Learner 9 › Fractions');
    expect(text()).not.toContain('Coming Soon for kids');
  });

  it('keeps the draft note for a draft, whatever it misses', () => {
    editor({ ...incomplete, status: 'draft' });
    expect(text()).toContain(t.editor.draftNote);
    expect(text()).not.toContain('Coming Soon for kids');
  });

  it('says the same sentence in the student preview, and nothing once it is complete', () => {
    render(<LessonPreviewScreen lesson={incomplete} signPictures={mockSignLessonImages} />);
    expect(text()).toContain(why);
    expect(text()).not.toContain(t.preview.draftBadge);
    cleanup();
    render(<LessonPreviewScreen lesson={complete} signPictures={mockSignLessonImages} />);
    expect(text()).not.toContain('Coming Soon for kids');
  });
});

describe('the section of an incomplete lesson', () => {
  const [section] = mockSubjectTree.sections;
  const other = { id: 'other', title: 'Graphs', book: null, published: true };
  const tree = (hiddenFor: string[], unitTest: SectionUnitTest | null = null) => ({
    ...mockSubjectTree,
    sections: [
      {
        ...section!,
        lessons: [{ ...section!.lessons[0]!, alsoIn: [other], hiddenFor }],
        unitTest,
      },
    ],
  });
  const subject = (value: ReturnType<typeof tree>) =>
    render(
      <ToastProvider>
        <SubjectScreen subject={value} actions={actions} access={access} />
      </ToastProvider>,
    );
  const openMenu = () =>
    fireEvent.keyDown(screen.getByRole('button', { name: t.section.actions(section!.title) }), {
      key: 'Enter',
    });

  it.each([
    [['lab'], false],
    [[], true],
  ])('counts a placed lesson that misses %j as seen by students: %s', (hiddenFor, seen) => {
    subject(tree(hiddenFor));
    openMenu();
    expect(text().includes('Also hides 1 lesson from Graphs')).toBe(seen);
    fireEvent.click(screen.getByRole('menuitem', { name: t.section.delete }));
    expect(text().includes('Students see it there now.')).toBe(seen);
  });

  it('says why a published unit test is not shown to kids', () => {
    subject(tree(['lab'], { ...section!.unitTest!, hidden: true }));
    expect(screen.getByText(t.section.unitTestHidden)).toBeTruthy();
    cleanup();
    subject(tree([], { ...section!.unitTest!, hidden: false }));
    expect(screen.queryByText(t.section.unitTestHidden)).toBeNull();
  });
});
