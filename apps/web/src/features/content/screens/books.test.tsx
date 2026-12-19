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
const L9_FRACTIONS = 'Learner 9 › Fractions';

function openMenu(name: string) {
  fireEvent.keyDown(screen.getByRole('button', { name: t.section.actions(name) }), {
    key: 'Enter',
  });
}

describe('the subject tree of a year with two books', () => {
  it("names each unit's book beside its title", () => {
    wrap(<SubjectScreen subject={mockBooksTree} actions={actions} />);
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
    wrap(<SubjectScreen subject={mockBooksTree} actions={actions} />);
    expect(screen.getByText(t.lessonRow.alsoIn(L9_FRACTIONS))).toBeTruthy();
    expect(screen.getAllByText(/^Also in /)).toHaveLength(2);
  });

  it('says that hiding a unit hides its lessons in the other book too', () => {
    wrap(<SubjectScreen subject={mockBooksTree} actions={actions} />);
    openMenu('Learner 8 › Fractions');
    expect(
      screen.getByRole('menuitem', {
        name: new RegExp(t.section.hideAlsoHides('1 lesson', L9_FRACTIONS)),
      }),
    ).toBeTruthy();
  });

  it('adds no note to hiding a unit whose lessons are shown nowhere else', () => {
    wrap(<SubjectScreen subject={mockBooksTree} actions={actions} />);
    openMenu(L9_FRACTIONS);
    expect(screen.getByRole('menuitem', { name: t.section.hide })).toBeTruthy();
  });

  it('says in the delete dialog which other units lose the lessons', () => {
    wrap(<SubjectScreen subject={mockBooksTree} actions={actions} />);
    openMenu('Learner 8 › Fractions');
    fireEvent.click(screen.getByRole('menuitem', { name: t.section.delete }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText(t.dialogs.deleteTitle('Learner 8 › Fractions'))).toBeTruthy();
    expect(within(dialog).getByText(t.dialogs.deleteSectionPlaced(1, L9_FRACTIONS))).toBeTruthy();
  });
});

describe('a year without books', () => {
  it('shows units and dialogs as before: no book, no note', () => {
    wrap(<SubjectScreen subject={mockSubjectTree} actions={actions} />);
    const unit = screen.getByRole('region', { name: 'Mensuration' });
    expect(within(unit).getByText(t.counts.lessons(4))).toBeTruthy();
    expect(screen.queryByText(/^Also in /)).toBeNull();
    openMenu('Mensuration');
    expect(screen.getByRole('menuitem', { name: t.section.hide })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: t.section.delete }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).queryByText(/Students also see/)).toBeNull();
  });
});

describe('a lesson also shown in a unit of the other book', () => {
  const editor = (lesson: typeof mockLesson) =>
    wrap(<LessonEditorScreen lesson={lesson} actions={actions} tabs={null} />);

  it("names the home unit's book in the lesson's path", () => {
    wrap(<LessonEyebrow lesson={mockPlacedLesson} />);
    expect(screen.getByRole('link', { name: 'Mathematics › Learner 8 › Fractions' })).toBeTruthy();
    cleanup();
    wrap(<LessonEyebrow lesson={mockLesson} />);
    expect(screen.getByRole('link', { name: 'Mathematics › Mensuration' })).toBeTruthy();
  });

  it('says where else students see it, beside its publish state and when deleting it', () => {
    editor(mockPlacedLesson);
    expect(screen.getByText(new RegExp(t.editor.alsoShown(L9_FRACTIONS)))).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: t.editor.delete }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText(t.dialogs.deleteLessonPlaced(L9_FRACTIONS))).toBeTruthy();
  });

  it('adds no note to a lesson shown only in its own unit', () => {
    editor(mockLesson);
    expect(screen.queryByText(/Students also see/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: t.editor.delete }));
    expect(within(screen.getByRole('alertdialog')).queryByText(/Students also see/)).toBeNull();
  });
});
