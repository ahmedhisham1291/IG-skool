// @vitest-environment jsdom
// The panel lists a subject by book and opens one book at a time (docs/adr/0108), while the
// subject's own actions stay on the whole subject.

import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { mockBooksTree, mockSubjects } from '../model/gallery-mocks';
import { SubjectScreen } from './subject-screen';
import { SubjectsScreen } from './subjects-screen';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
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
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.content;
const done = () => vi.fn(async () => ({ ok: true as const, data: undefined }));
const actions = {
  create: vi.fn(async () => ({ ok: true as const, data: { id: 'new' } })),
  rename: done(),
  setPublished: done(),
  reorder: done(),
  remove: done(),
};
const wrap = (node: React.ReactNode) => render(<ToastProvider>{node}</ToastProvider>);
const WHOLE = 'Mathematics, Year 8 (Learner 8 and Learner 9)';
const year8 = mockSubjects[1]!;

describe('the content list', () => {
  const list = () => screen.getByRole('list', { name: t.subjects.listLabel });

  it('shows a row for every book', () => {
    wrap(<SubjectsScreen subjects={mockSubjects} actions={actions} />);
    const links = within(list()).getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual([
      'Learner 7',
      'Learner 8',
      'Learner 9',
      'Statistics',
    ]);
    expect(links[2]!.getAttribute('href')).toBe(`/admin/content/${year8.id}?book=Learner%209`);
    expect(within(list()).getByText('Mathematics, Year 8, 15 chapters')).toBeTruthy();
  });

  it('moves the two books of a subject as one', async () => {
    wrap(<SubjectsScreen subjects={mockSubjects} actions={actions} />);
    expect(within(list()).getAllByRole('button', { name: /^Reorder / })).toHaveLength(3);
    fireEvent.keyDown(screen.getByRole('button', { name: t.order.handle(WHOLE) }), {
      key: 'ArrowUp',
    });
    await waitFor(() =>
      expect(actions.reorder).toHaveBeenCalledWith({
        kind: 'subject',
        ids: [year8.id, mockSubjects[0]!.id, mockSubjects[2]!.id],
      }),
    );
  });

  it("names the whole subject in a book's menu and in the delete dialog", async () => {
    wrap(<SubjectsScreen subjects={mockSubjects} actions={actions} />);
    const open = () =>
      fireEvent.keyDown(screen.getByRole('button', { name: t.section.actions('Learner 9') }), {
        key: 'Enter',
      });
    open();
    expect(screen.getByRole('menuitem', { name: `Edit ${WHOLE}` })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: `Hide ${WHOLE}` }));
    await waitFor(() =>
      expect(actions.setPublished).toHaveBeenCalledWith({
        kind: 'subject',
        id: year8.id,
        published: false,
      }),
    );
    open();
    fireEvent.click(screen.getByRole('menuitem', { name: `Delete ${WHOLE}` }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText(t.dialogs.deleteTitle(WHOLE))).toBeTruthy();
  });
});

describe("a book's screen", () => {
  const units = () =>
    within(screen.getByRole('list', { name: t.subject.sectionsLabel }))
      .getAllByRole('region')
      .map((r) => r.querySelector('h2')?.nextElementSibling?.textContent);

  it('lists only its own chapters, with links to the other book and the whole subject', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        book="Learner 9"
        actions={actions}
      />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Learner 9' })).toBeTruthy();
    expect(screen.getByText('Mathematics, Year 8, 2 chapters')).toBeTruthy();
    expect(units()).toEqual(['Learner 9, 1 lesson', 'Learner 9, 0 lessons']);
    const nav = within(screen.getByRole('navigation', { name: t.subject.booksLabel }));
    expect(nav.getByRole('link', { name: 'Learner 8' }).getAttribute('href')).toBe(
      `/admin/content/${mockBooksTree.id}?book=Learner%208`,
    );
    expect(nav.getByRole('link', { name: 'Learner 9' }).getAttribute('aria-current')).toBe('page');
    expect(nav.getByRole('link', { name: t.subject.whole })).toBeTruthy();
    expect(screen.queryByRole('button', { name: t.subject.hide })).toBeNull();
  });

  it('shows the whole subject, with its actions, when no book is chosen', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        actions={actions}
      />,
    );
    expect(units()).toHaveLength(4);
    expect(screen.getByRole('button', { name: t.subject.hide })).toBeTruthy();
  });

  it('keeps the actions and shows no book links when the subject has one book only', () => {
    const one = {
      ...mockBooksTree,
      books: mockBooksTree.books.slice(0, 1),
      sections: mockBooksTree.sections.slice(0, 2),
    };
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={one}
        book="Learner 8"
        actions={actions}
      />,
    );
    expect(screen.getByRole('button', { name: t.subject.hide })).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: t.subject.booksLabel })).toBeNull();
  });

  it('saves a new order of its chapters inside the order of the whole subject', async () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        book="Learner 9"
        actions={actions}
      />,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: t.order.handle('Learner 9 › Graphs') }), {
      key: 'ArrowUp',
    });
    const [a, b, c, d] = mockBooksTree.sections.map((s) => s.id);
    await waitFor(() =>
      expect(actions.reorder).toHaveBeenCalledWith({
        kind: 'section',
        parentId: mockBooksTree.id,
        ids: [a, b, d, c],
      }),
    );
    expect(units()).toEqual(['Learner 9, 0 lessons', 'Learner 9, 1 lesson']);
  });

  it('opens the whole subject after adding a section, which has no book yet', async () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={mockBooksTree}
        book="Learner 9"
        actions={actions}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: t.subject.addSection }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(t.dialogs.createSectionNoBook)).toBeTruthy();
    fireEvent.change(within(dialog).getByLabelText(t.forms.title), { target: { value: 'Sets' } });
    fireEvent.click(within(dialog).getByRole('button', { name: t.subject.addSection }));
    await waitFor(() => expect(push).toHaveBeenCalledWith(`/admin/content/${mockBooksTree.id}`));
  });
});
