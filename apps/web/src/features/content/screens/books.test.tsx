// @vitest-environment jsdom
// E-14: a year with two books (docs/adr/0108). Each unit names its book, so the two "Fractions"
// units can be told apart, and hiding or deleting a unit or a lesson says which other units lose
// its lessons too. A year without books looks as before.

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { LessonEyebrow } from '../components/lesson-eyebrow';
import {
  mockBooksTree,
  mockLesson,
  mockPlacedLesson,
  mockSubjectTree,
} from '../model/gallery-mocks';
import type { SectionWithLessons, SubjectTree } from '../model/types';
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

beforeAll(() => {
  // The row menu is a Radix popper, which measures itself; jsdom has no ResizeObserver.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
afterEach(cleanup);

const t = strings.content;
const done = vi.fn(async () => ({ ok: true as const, data: undefined }));
const actions = {
  create: vi.fn(),
  rename: done,
  setPublished: done,
  reorder: done,
  remove: done,
  saveLesson: vi.fn(),
  uploadLessonImage: vi.fn(),
  signLessonImages: vi.fn(async () => ({ ok: true as const, data: [] })),
};
const wrap = (node: React.ReactNode) => render(<ToastProvider>{node}</ToastProvider>);
const L8_FRACTIONS = 'Learner 8 › Fractions';
const L9_FRACTIONS = 'Learner 9 › Fractions';
const home = mockBooksTree.sections[0]!;
const placed = home.lessons[0]!;
/** The books tree with its first unit (Learner 8 › Fractions) changed. */
const withHome = (change: Partial<SectionWithLessons>): SubjectTree => ({
  ...mockBooksTree,
  sections: [{ ...home, ...change }, ...mockBooksTree.sections.slice(1)],
});
const has = (text: string) => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const menuItem = (text: string) => screen.getByRole('menuitem', { name: has(text) });

function openMenu(name: string) {
  fireEvent.keyDown(screen.getByRole('button', { name: t.section.actions(name) }), {
    key: 'Enter',
  });
}

function openDelete(name: string) {
  openMenu(name);
  fireEvent.click(screen.getByRole('menuitem', { name: t.section.delete }));
  return screen.getByRole('alertdialog');
}

describe('the subject tree of a year with two books', () => {
  it("names each unit's book beside its title", () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        actions={actions}
      />,
    );
    const fractions = screen.getAllByRole('region', { name: 'Fractions' });
    expect(fractions).toHaveLength(2);
    expect(
      within(fractions[0]!).getByText(t.section.bookLine('Learner 8', '2 lessons')),
    ).toBeTruthy();
    expect(
      within(fractions[1]!).getByText(t.section.bookLine('Learner 9', '1 lesson')),
    ).toBeTruthy();
    // Each unit's menu names its book, so the two are told apart by a screen reader too.
    expect(
      screen.getByRole('button', { name: t.section.actions('Learner 8 › Fractions') }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: t.section.actions(L9_FRACTIONS) })).toBeTruthy();
  });

  it('says on a lesson row which other unit also shows it', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        actions={actions}
      />,
    );
    expect(screen.getByText(t.lessonRow.alsoIn(L9_FRACTIONS))).toBeTruthy();
    expect(screen.getAllByText(/^Also in /)).toHaveLength(2);
  });

  it('says that hiding a unit hides its lessons in the other book too', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        actions={actions}
      />,
    );
    openMenu(L8_FRACTIONS);
    expect(menuItem(t.section.hideAlsoHides('1 lesson', L9_FRACTIONS))).toBeTruthy();
  });

  it('adds no note to hiding a unit whose lessons are shown nowhere else', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        actions={actions}
      />,
    );
    openMenu(L9_FRACTIONS);
    expect(screen.getByRole('menuitem', { name: t.section.hide })).toBeTruthy();
  });

  it('adds no "also hides" line when the placed lessons are all drafts', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={withHome({ lessons: [{ ...placed, status: 'draft' }] })}
        actions={actions}
      />,
    );
    openMenu(L8_FRACTIONS);
    expect(screen.getByRole('menuitem', { name: t.section.hide })).toBeTruthy();
  });

  it('adds no "also hides" line when the other unit is hidden', () => {
    const hiddenThere = { ...placed, alsoIn: [{ ...placed.alsoIn[0]!, published: false }] };
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={withHome({ lessons: [hiddenThere] })}
        actions={actions}
      />,
    );
    openMenu(L8_FRACTIONS);
    expect(screen.getByRole('menuitem', { name: t.section.hide })).toBeTruthy();
  });

  it('says in the delete dialog which other units lose the lessons, and that students see them', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        actions={actions}
      />,
    );
    const dialog = openDelete(L8_FRACTIONS);
    expect(within(dialog).getByText(t.dialogs.deleteTitle(L8_FRACTIONS))).toBeTruthy();
    expect(
      within(dialog).getByText(
        `${t.dialogs.deleteSectionPlaced(1, L9_FRACTIONS)} ${t.dialogs.placedSeen(1, 1)}`,
      ),
    ).toBeTruthy();
  });

  it('names no students in the delete note of a hidden unit or one of draft lessons', () => {
    for (const tree of [
      withHome({ published: false }),
      withHome({ lessons: [{ ...placed, status: 'draft' }] }),
      { ...mockBooksTree, published: false },
    ]) {
      wrap(
        <SubjectScreen
          access={{ openToAll: false, setFree: null }}
          subject={tree}
          actions={actions}
        />,
      );
      const dialog = openDelete(L8_FRACTIONS);
      expect(within(dialog).getByText(t.dialogs.deleteSectionPlaced(1, L9_FRACTIONS))).toBeTruthy();
      expect(within(dialog).queryByText(/Students/)).toBeNull();
      cleanup();
    }
  });
});

describe('a year without books', () => {
  it('shows units and dialogs as before: no book, no note', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockSubjectTree}
        actions={actions}
      />,
    );
    const unit = screen.getByRole('region', { name: 'Mensuration' });
    expect(within(unit).getByText(t.counts.lessons(4))).toBeTruthy();
    expect(screen.queryByText(/^Also in /)).toBeNull();
    openMenu('Mensuration');
    expect(screen.getByRole('menuitem', { name: t.section.hide })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: t.section.delete }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).queryByText(/also in|Students/)).toBeNull();
  });
});

describe('a lesson also shown in a unit of the other book', () => {
  const editor = (lesson: typeof mockLesson) =>
    wrap(
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={lesson}
        actions={actions}
        tabs={null}
      />,
    );
  const deleteNote = () => {
    fireEvent.click(screen.getByRole('button', { name: t.editor.delete }));
    return screen.getByRole('alertdialog');
  };

  it("names the home unit's book in the lesson's path", () => {
    wrap(<LessonEyebrow lesson={mockPlacedLesson} />);
    expect(screen.getByRole('link', { name: 'Mathematics › Learner 8 › Fractions' })).toBeTruthy();
    cleanup();
    wrap(<LessonEyebrow lesson={mockLesson} />);
    expect(screen.getByRole('link', { name: 'Mathematics › Mensuration' })).toBeTruthy();
  });

  it('says where else students see it while it is live there, and when deleting it', () => {
    editor(mockPlacedLesson);
    expect(screen.getByText(has(t.editor.alsoShown(L9_FRACTIONS)))).toBeTruthy();
    expect(
      within(deleteNote()).getByText(
        `${t.dialogs.deleteLessonPlaced(L9_FRACTIONS)} ${t.dialogs.lessonSeenIn(L9_FRACTIONS)}`,
      ),
    ).toBeTruthy();
  });

  it.each([
    ['a draft', { ...mockPlacedLesson, status: 'draft' as const }],
    ['under a hidden unit or subject', { ...mockPlacedLesson, parentsPublished: false }],
    [
      'placed in a hidden unit',
      { ...mockPlacedLesson, alsoIn: [{ ...mockPlacedLesson.alsoIn[0]!, published: false }] },
    ],
  ])('names the other unit without claiming students see it there: %s', (_, lesson) => {
    editor(lesson);
    expect(screen.getByText(has(t.editor.alsoIn(L9_FRACTIONS)))).toBeTruthy();
    expect(screen.queryByText(/Students also see/)).toBeNull();
    const dialog = deleteNote();
    expect(within(dialog).getByText(t.dialogs.deleteLessonPlaced(L9_FRACTIONS))).toBeTruthy();
    expect(within(dialog).queryByText(/Students see/)).toBeNull();
  });

  it('adds no note to a lesson shown only in its own unit', () => {
    editor(mockLesson);
    expect(screen.queryByText(/also in|Students also see/)).toBeNull();
    expect(within(deleteNote()).queryByText(/also in|Students see/)).toBeNull();
  });
});
