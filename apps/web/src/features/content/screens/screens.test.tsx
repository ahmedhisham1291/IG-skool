// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import type { ContentResult } from '../model/result';
import type { LessonDetail, SubjectSummary, SubjectTree } from '../model/types';
import { LessonEditorScreen } from './lesson-editor-screen';
import { LessonPreviewScreen } from './lesson-preview-screen';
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

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.content;
const id = (n: number) => `${n}0000000-0000-4000-8000-000000000000`;
const PICTURE = '5b000000-0000-4000-8000-000000000001.png';
const ok = <T,>(data: T): Promise<ContentResult<T>> => Promise.resolve({ ok: true, data });

function actionsMock() {
  return {
    create: vi.fn(() => ok({ id: id(9) })),
    rename: vi.fn(() => ok(undefined)),
    setPublished: vi.fn(() => ok(undefined)),
    reorder: vi.fn(() => ok(undefined)),
    remove: vi.fn(() => ok(undefined)),
    saveLesson: vi.fn(() => ok({ updatedAt: '2026-12-07T10:00:00Z' })),
    uploadLessonImage: vi.fn(() => ok({ name: PICTURE, url: 'https://storage.test/new.png' })),
    signLessonImages: vi.fn((input: { names: string[] }) =>
      ok(input.names.map((n) => ({ name: n, url: `https://storage.test/${n}` }))),
    ),
  };
}

const wrap = (node: React.ReactNode) => render(<ToastProvider>{node}</ToastProvider>);

const subjects: SubjectSummary[] = [
  {
    id: id(1),
    slug: 'maths',
    title: 'Maths',
    schoolYear: 7,
    published: true,
    sectionCount: 1,
    lessonCount: 2,
    books: [],
  },
  {
    id: id(2),
    slug: 'stats',
    title: 'Stats',
    schoolYear: 8,
    published: false,
    sectionCount: 0,
    lessonCount: 0,
    books: [],
  },
];

/** Waits until no button is busy any more, however slow the machine is. */
const settled = () =>
  waitFor(() => expect(document.querySelector('[aria-busy="true"]')).toBeNull(), {
    timeout: 4000,
  });

const titlesIn = (list: HTMLElement) =>
  within(list)
    .getAllByRole('link')
    .map((a) => a.textContent);

describe('SubjectsScreen', () => {
  it('creates a subject with a web address made from its title', async () => {
    const actions = actionsMock();
    wrap(<SubjectsScreen subjects={subjects} actions={actions} />);
    fireEvent.click(screen.getByRole('button', { name: t.subjects.add }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(t.forms.title), {
      target: { value: 'Further Mathematics' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: t.subjects.add }));
    expect(await within(dialog).findByText(t.forms.schoolYearInvalid)).toBeTruthy();
    expect(actions.create).not.toHaveBeenCalled();
    fireEvent.change(within(dialog).getByLabelText(t.forms.schoolYear), {
      target: { value: '12' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: t.subjects.add }));
    await waitFor(() =>
      expect(actions.create).toHaveBeenCalledWith({
        kind: 'subject',
        title: 'Further Mathematics',
        slug: 'further-mathematics',
        schoolYear: 12,
      }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('does not create a subject without a title', async () => {
    const actions = actionsMock();
    wrap(<SubjectsScreen subjects={[]} actions={actions} />);
    fireEvent.click(screen.getAllByRole('button', { name: t.subjects.add })[0]!);
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: t.subjects.add }));
    expect(await within(dialog).findByText(t.forms.titleRequired)).toBeTruthy();
    expect(actions.create).not.toHaveBeenCalled();
  });

  it('reorders with the keyboard and saves the new order', async () => {
    const actions = actionsMock();
    wrap(<SubjectsScreen subjects={subjects} actions={actions} />);
    const list = screen.getByRole('list', { name: t.subjects.listLabel });
    fireEvent.keyDown(screen.getByRole('button', { name: t.order.handle('Stats') }), {
      key: 'ArrowUp',
    });
    expect(titlesIn(list)).toEqual(['Stats', 'Maths']);
    await waitFor(() =>
      expect(actions.reorder).toHaveBeenCalledWith({ kind: 'subject', ids: [id(2), id(1)] }),
    );
    expect(screen.getByText(t.order.moved('Stats', 1, 2))).toBeTruthy();
  });

  it('puts the old order back when saving it fails', async () => {
    const actions = actionsMock();
    actions.reorder.mockImplementation(() =>
      Promise.resolve({ ok: false as const, failure: 'forbidden' as const }),
    );
    wrap(<SubjectsScreen subjects={subjects} actions={actions} />);
    const list = screen.getByRole('list', { name: t.subjects.listLabel });
    fireEvent.keyDown(screen.getByRole('button', { name: t.order.handle('Maths') }), {
      key: 'ArrowDown',
    });
    await waitFor(() => expect(titlesIn(list)).toEqual(['Maths', 'Stats']));
    expect(await screen.findByText(strings.errors.forbidden)).toBeTruthy();
  });
});

const tree: SubjectTree = {
  id: id(1),
  slug: 'maths',
  schoolYear: 7,
  title: 'Maths',
  published: true,
  books: [],
  sections: [
    {
      id: id(3),
      title: 'Algebra',
      book: null,
      published: false,
      lessons: [
        {
          id: id(4),
          title: 'Brackets',
          status: 'draft',
          videoStatus: null,
          updatedAt: '',
          alsoIn: [],
        },
        {
          id: id(5),
          title: 'Quadratics',
          status: 'published',
          videoStatus: 'ready',
          updatedAt: '',
          alsoIn: [],
        },
      ],
      unitTest: {
        id: id(6),
        title: 'Algebra test',
        published: false,
        questionCount: 12,
        href: '/admin/questions/assessments/x',
      },
    },
  ],
};

describe('SubjectScreen', () => {
  it('shows the section unit test after its lessons, linked to the builder (W66c)', () => {
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={tree}
        actions={actionsMock()}
      />,
    );
    const link = screen.getByRole('link', { name: t.section.unitTestOpen('Algebra test') });
    expect(link.getAttribute('href')).toBe('/admin/questions/assessments/x');
    expect(screen.getByText(t.section.unitTestLine(12))).toBeTruthy();
  });

  it('reorders lessons inside their section', async () => {
    const actions = actionsMock();
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={tree}
        actions={actions}
      />,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: t.order.handle('Quadratics') }), {
      key: 'ArrowUp',
    });
    await waitFor(() =>
      expect(actions.reorder).toHaveBeenCalledWith({
        kind: 'lesson',
        parentId: id(3),
        ids: [id(5), id(4)],
      }),
    );
  });

  it('adds a lesson to a section and opens it in the editor', async () => {
    const actions = actionsMock();
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={tree}
        actions={actions}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: t.section.addLesson }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(t.forms.title), {
      target: { value: 'Factorising' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: t.section.addLesson }));
    await waitFor(() =>
      expect(actions.create).toHaveBeenCalledWith({
        kind: 'lesson',
        parentId: id(3),
        title: 'Factorising',
      }),
    );
    await waitFor(() => expect(push).toHaveBeenCalledWith(`/admin/content/lessons/${id(9)}`));
  });

  it('publishes the subject', async () => {
    const actions = actionsMock();
    wrap(
      <SubjectScreen
        access={{ openToAll: false, setFree: null }}
        subject={{ ...tree, published: false }}
        actions={actions}
      />,
    );
    expect(screen.getByText(t.subject.hiddenNote)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: t.subject.publish }));
    await waitFor(() =>
      expect(actions.setPublished).toHaveBeenCalledWith({
        kind: 'subject',
        id: id(1),
        published: true,
      }),
    );
  });
});

const lesson: LessonDetail = {
  id: id(4),
  title: 'Area of a circle',
  summary: 'Radius and area.',
  notesMd: 'Area is $\\pi r^2$.',
  kind: 'lesson',
  labSlug: null,
  status: 'draft',
  publishedAt: null,
  updatedAt: '2026-12-06T12:20:00Z',
  parentsPublished: true,
  section: { id: id(3), title: 'Mensuration', book: null },
  subject: { id: id(1), title: 'Maths' },
  alsoIn: [],
  video: null,
};

describe('LessonEditorScreen', () => {
  it('shows the notes in a live preview', () => {
    wrap(
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={lesson}
        actions={actionsMock()}
        tabs={null}
      />,
    );
    const notes = screen.getByLabelText(t.forms.notes);
    fireEvent.change(notes, { target: { value: '## Circles\n\n$A = \\pi r^2$' } });
    const preview = screen.getByRole('region', { name: t.editor.previewLabel });
    expect(within(preview).getByRole('heading', { name: 'Circles' })).toBeTruthy();
    expect(preview.querySelector('math')).toBeTruthy();
  });

  it('publishes the lesson with its edited notes', async () => {
    const actions = actionsMock();
    wrap(
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={lesson}
        actions={actions}
        tabs={<p>Lesson sections</p>}
      />,
    );
    expect(screen.getByText('Lesson sections')).toBeTruthy();
    fireEvent.change(screen.getByLabelText(t.forms.notes), { target: { value: 'New notes' } });
    fireEvent.click(screen.getByRole('button', { name: t.editor.publish }));
    await waitFor(() =>
      expect(actions.saveLesson).toHaveBeenCalledWith({
        id: id(4),
        status: 'published',
        title: 'Area of a circle',
        summary: 'Radius and area.',
        notesMd: 'New notes',
        labSlug: '',
        expectedUpdatedAt: '2026-12-06T12:20:00Z',
      }),
    );
    // The badge and the toast both say Published.
    await waitFor(() => expect(screen.getAllByText(t.toasts.published)).toHaveLength(2));
    // Published: the primary action becomes Save changes, and it can go back to draft. While the
    // save is still ending the button is busy and its name says so ("Working Save changes").
    await settled();
    expect(screen.getByRole('button', { name: t.editor.save })).toBeTruthy();
    expect(screen.getByRole('button', { name: t.editor.unpublish })).toBeTruthy();
  });

  it('moves a published lesson back to draft', async () => {
    const actions = actionsMock();
    wrap(
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={{ ...lesson, status: 'published' }}
        actions={actions}
        tabs={null}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: t.editor.unpublish }));
    await waitFor(() =>
      expect(actions.saveLesson).toHaveBeenCalledWith(expect.objectContaining({ status: 'draft' })),
    );
  });

  it('saves over the version it was loaded with, then over the one the save answered', async () => {
    const actions = actionsMock();
    wrap(
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={lesson}
        actions={actions}
        tabs={null}
      />,
    );
    const button = screen.getByRole('button', { name: t.editor.saveDraft });
    fireEvent.click(button);
    await waitFor(() => expect(actions.saveLesson).toHaveBeenCalledTimes(1));
    await settled();
    fireEvent.click(button);
    await waitFor(() => expect(actions.saveLesson).toHaveBeenCalledTimes(2));
    const sent = actions.saveLesson.mock.calls.map((call) => (call as unknown[])[0]);
    expect(sent).toEqual([
      expect.objectContaining({ expectedUpdatedAt: '2026-12-06T12:20:00Z' }),
      expect.objectContaining({ expectedUpdatedAt: '2026-12-07T10:00:00Z' }),
    ]);
  });

  it('says the lesson changed while you were working and keeps the typed notes', async () => {
    const actions = actionsMock();
    actions.saveLesson.mockImplementationOnce(() =>
      Promise.resolve({ ok: false, failure: 'conflict' } as never),
    );
    wrap(
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={lesson}
        actions={actions}
        tabs={null}
      />,
    );
    const notes = screen.getByLabelText(t.forms.notes);
    fireEvent.change(notes, { target: { value: 'Notes typed meanwhile' } });
    fireEvent.click(screen.getByRole('button', { name: t.editor.publish }));
    // In the toast, and the notice that stays with the way out says only what happened
    // (lesson-editor-fresh-data).
    expect(await screen.findByText(strings.errors.conflict)).toBeTruthy();
    expect(screen.getByText(strings.ui.stale.message)).toBeTruthy();
    expect((notes as HTMLTextAreaElement).value).toBe('Notes typed meanwhile');
    expect(screen.getByText(t.status.draft)).toBeTruthy();
  });

  it('does not save without a title', async () => {
    const actions = actionsMock();
    wrap(
      <LessonEditorScreen
        access={{ openToAll: false, setFree: null }}
        lesson={lesson}
        actions={actions}
        tabs={null}
      />,
    );
    fireEvent.change(screen.getByLabelText(t.forms.title), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: t.editor.publish }));
    expect(await screen.findByText(t.forms.titleRequired)).toBeTruthy();
    expect(actions.saveLesson).not.toHaveBeenCalled();
  });
});

describe('LessonPreviewScreen', () => {
  it('shows the lesson as a student sees it, with a note while it is a draft', () => {
    wrap(<LessonPreviewScreen lesson={lesson} signPictures={actionsMock().signLessonImages} />);
    expect(screen.getByText(t.preview.draftBadge)).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Area of a circle' })).toBeTruthy();
    expect(
      screen.getByRole('tab', { name: t.preview.tabs.notes }).getAttribute('aria-selected'),
    ).toBe('true');
    expect(screen.getByRole('tabpanel').querySelector('math')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: t.preview.tabs.quiz }));
    expect(screen.getByText(t.preview.elsewhere)).toBeTruthy();
    expect(screen.queryByRole('tab', { name: t.preview.tabs.lab })).toBeNull();
  });

  it('shows a bundled lab in a sandboxed frame', () => {
    const slug = 'y8-1-3-square-cube-roots';
    wrap(
      <LessonPreviewScreen
        lesson={{ ...lesson, labSlug: slug }}
        signPictures={actionsMock().signLessonImages}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: t.preview.tabs.lab }));
    const frame = screen.getByTitle(t.preview.labFrame(slug));
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
    expect(frame.getAttribute('src')).toBe(`/admin/content/labs/${slug}`);
  });

  it('hides a lab that this build does not carry', () => {
    wrap(
      <LessonPreviewScreen
        lesson={{ ...lesson, labSlug: 'y8-not-bundled' }}
        signPictures={actionsMock().signLessonImages}
      />,
    );
    expect(screen.queryByRole('tab', { name: t.preview.tabs.lab })).toBeNull();
  });
});
