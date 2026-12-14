// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { emptyAssessmentValues, type AssessmentFormValues } from '../model/assessment-form';
import { emptyQuestionValues, type QuestionFormValues } from '../model/question-form';
import type { ActionResult } from '../model/types';
import { AssessmentEditorScreen } from './assessment-editor-screen';
import { QuestionEditorScreen } from './question-editor-screen';

// With cacheComponents, Next.js brings back an earlier state of the route and hands the editor
// fresh data. A clean form takes it and its version; a form with typed edits keeps them, is
// refused, and can load the latest from the screen (review of 14 Dec night, items 1 and 2).
const router = { replace: vi.fn(), refresh: vi.fn(), push: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router, unstable_rethrow: () => undefined }));
vi.mock('@/ui/math-markdown', () => ({
  MathMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const ID = '40000000-0000-4000-8000-000000000001';
const LOADED = '2026-12-14T09:00:00.123456+00:00';
const FRESH = '2026-12-14T09:30:00.654321+00:00';
const SAVED = '2026-12-14T10:00:00.000001+00:00';
type Saved = ActionResult<{ id: string; updatedAt: string }>;
const saved: Saved = { ok: true, data: { id: ID, updatedAt: SAVED } };
const conflict: Saved = { ok: false, code: 'conflict' };
const stale = strings.ui.stale;

/** Renders an editor, and hands it new page data as a revisit of the cached route does. */
function mount<P>(Screen: React.ComponentType<P>, props: P) {
  const view = render(
    <ToastProvider>
      <Screen {...(props as P & React.JSX.IntrinsicAttributes)} />
    </ToastProvider>,
  );
  return (next: Partial<P>) =>
    view.rerender(
      <ToastProvider>
        <Screen {...({ ...props, ...next } as P & React.JSX.IntrinsicAttributes)} />
      </ToastProvider>,
    );
}

const answers = <I,>(...queue: Saved[]) =>
  vi.fn(async (input: I) => {
    void input;
    return queue.shift() ?? saved;
  });

describe('QuestionEditorScreen with fresh page data', () => {
  const t = strings.questions.form;
  const initial = (stem: string): QuestionFormValues => ({
    ...emptyQuestionValues('numeric'),
    stem_md: stem,
    value: '4',
  });

  function setup(...queue: Saved[]) {
    const save = answers<FormData>(...queue);
    const remove = vi.fn(async (): Promise<ActionResult> => ({ ok: false, code: 'conflict' }));
    const handOver = mount(QuestionEditorScreen, {
      id: ID,
      version: LOADED,
      initial: initial('Half of 8?'),
      image: { url: null, stored: false },
      usedIn: 0,
      save,
      remove,
    });
    const sent = (n: number) => (save.mock.calls[n]?.[0] as FormData).get('version');
    const stem = () => screen.getByLabelText(t.stem) as HTMLTextAreaElement;
    const submit = () => fireEvent.click(screen.getByRole('button', { name: t.save }));
    return { save, remove, handOver, sent, stem, submit };
  }

  it('takes fresh data and its version while nothing was typed', async () => {
    const { save, handOver, sent, stem, submit } = setup();
    handOver({ version: FRESH, initial: initial('Half of 12?') });
    expect(stem().value).toBe('Half of 12?');
    submit();
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(sent(0)).toBe(FRESH);
  });

  it('keeps typed edits, is refused, and loads the latest from the screen', async () => {
    const { save, handOver, sent, stem, submit } = setup(conflict);
    fireEvent.change(stem(), { target: { value: 'Half of 10?' } });
    handOver({ version: FRESH, initial: initial('Half of 12?') });
    expect(stem().value).toBe('Half of 10?');
    submit();
    expect(await screen.findByText(strings.ui.stale.message)).toBeTruthy();
    expect(sent(0)).toBe(LOADED);
    expect(stem().value).toBe('Half of 10?');
    fireEvent.click(screen.getByRole('button', { name: stale.reload }));
    expect(router.refresh).toHaveBeenCalled();
    expect(stem().value).toBe('Half of 12?');
    expect(screen.queryByText(strings.ui.stale.message)).toBeNull();
    submit();
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect(sent(1)).toBe(FRESH);
  });

  it('says the save conflicted, not the delete, after a refused delete', async () => {
    const { submit } = setup(conflict);
    fireEvent.click(screen.getByRole('button', { name: t.delete }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: t.delete }));
    expect(await screen.findByText(t.deleteInUse(0))).toBeTruthy();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    submit();
    expect(await screen.findByText(strings.ui.stale.message)).toBeTruthy();
    expect(screen.queryByText(t.deleteInUse(0))).toBeNull();
  });
});

describe('AssessmentEditorScreen with fresh page data', () => {
  const t = strings.questions.builder;
  const initial = (title: string): AssessmentFormValues => ({ ...emptyAssessmentValues(), title });

  function setup(...queue: Saved[]) {
    const save = answers<unknown>(...queue);
    const remove = vi.fn(async (): Promise<ActionResult> => ({ ok: false, code: 'conflict' }));
    const handOver = mount(AssessmentEditorScreen, {
      id: ID,
      version: LOADED,
      initial: initial('Ratio quiz'),
      sections: [],
      save,
      remove,
      find: async () => ({ ok: true as const, data: [] }),
    });
    const sent = (n: number) =>
      (save.mock.calls[n]?.[0] as { expected_updated_at?: string }).expected_updated_at;
    const title = () => screen.getByLabelText(t.title) as HTMLInputElement;
    const submit = () => fireEvent.click(screen.getByRole('button', { name: t.save }));
    return { save, remove, handOver, sent, title, submit };
  }

  it('takes fresh data and its version while nothing was typed', async () => {
    const { save, handOver, sent, title, submit } = setup();
    handOver({ version: FRESH, initial: initial('Ratio exam') });
    expect(title().value).toBe('Ratio exam');
    submit();
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(sent(0)).toBe(FRESH);
  });

  it('keeps typed edits, is refused, and loads the latest from the screen', async () => {
    const { save, handOver, sent, title, submit } = setup(conflict);
    fireEvent.change(title(), { target: { value: 'Ratio quiz, part 2' } });
    handOver({ version: FRESH, initial: initial('Ratio exam') });
    expect(title().value).toBe('Ratio quiz, part 2');
    submit();
    expect(await screen.findByText(strings.ui.stale.message)).toBeTruthy();
    expect(sent(0)).toBe(LOADED);
    fireEvent.click(screen.getByRole('button', { name: stale.reload }));
    expect(router.refresh).toHaveBeenCalled();
    expect(title().value).toBe('Ratio exam');
    submit();
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect(sent(1)).toBe(FRESH);
  });

  it('says the save conflicted, not the delete, after a refused delete', async () => {
    const { submit } = setup(conflict);
    fireEvent.click(screen.getByRole('button', { name: t.delete }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: t.delete }));
    expect(await screen.findByText(t.deleteHasAttempts)).toBeTruthy();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    submit();
    expect(await screen.findByText(strings.ui.stale.message)).toBeTruthy();
    expect(screen.queryByText(t.deleteHasAttempts)).toBeNull();
  });
});
