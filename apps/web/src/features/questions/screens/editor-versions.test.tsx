// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { emptyAssessmentValues } from '../model/assessment-form';
import { emptyQuestionValues } from '../model/question-form';
import type { ActionResult } from '../model/types';
import { AssessmentEditorScreen } from './assessment-editor-screen';
import { QuestionEditorScreen } from './question-editor-screen';

// The editors send the version they were loaded with, move to the new one after a save, and on
// a conflict say that the item changed while keeping what was typed (review of 14 Dec, E-3).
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
const SAVED = '2026-12-14T10:00:00.000001+00:00';
type Saved = ActionResult<{ id: string; updatedAt: string }>;
const saved: Saved = { ok: true, data: { id: ID, updatedAt: SAVED } };
const conflict: Saved = { ok: false, code: 'conflict' };

describe('QuestionEditorScreen versions', () => {
  function setup(...answers: Saved[]) {
    const save = vi.fn(async (form: FormData) => {
      void form;
      return answers.shift() ?? saved;
    });
    render(
      <ToastProvider>
        <QuestionEditorScreen
          id={ID}
          version={LOADED}
          initial={{ ...emptyQuestionValues('numeric'), stem_md: 'Half of 8?', value: '4' }}
          image={{ url: null, stored: false }}
          usedIn={0}
          save={save}
          remove={vi.fn(async () => ({ ok: true as const, data: undefined }))}
        />
      </ToastProvider>,
    );
    const sent = (n: number) => (save.mock.calls[n]?.[0] as FormData).get('version');
    return { save, sent };
  }

  it('sends the version it was loaded with, then the one the save answered', async () => {
    const { save, sent } = setup();
    const button = screen.getByRole('button', { name: strings.questions.form.save });
    fireEvent.click(button);
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(sent(0)).toBe(LOADED);
    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
    await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(button);
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect(sent(1)).toBe(SAVED);
  });

  it('says the question changed and keeps what was typed', async () => {
    setup(conflict);
    const stem = screen.getByLabelText(strings.questions.form.stem);
    fireEvent.change(stem, { target: { value: 'Half of 10?' } });
    fireEvent.click(screen.getByRole('button', { name: strings.questions.form.save }));
    expect(await screen.findByText(strings.ui.stale.message)).toBeTruthy();
    expect((stem as HTMLTextAreaElement).value).toBe('Half of 10?');
  });
});

describe('AssessmentEditorScreen versions', () => {
  function setup(...answers: Saved[]) {
    const save = vi.fn(async (input: unknown) => {
      void input;
      return answers.shift() ?? saved;
    });
    render(
      <ToastProvider>
        <AssessmentEditorScreen
          id={ID}
          version={LOADED}
          initial={{ ...emptyAssessmentValues(), title: 'Ratio quiz' }}
          sections={[]}
          save={save}
          remove={vi.fn(async () => ({ ok: true as const, data: undefined }))}
          find={vi.fn(async () => ({ ok: true as const, data: [] }))}
        />
      </ToastProvider>,
    );
    const sent = (n: number) =>
      (save.mock.calls[n]?.[0] as { expected_updated_at?: string }).expected_updated_at;
    return { save, sent };
  }

  it('sends the version it was loaded with, then the one the save answered', async () => {
    const { save, sent } = setup();
    const button = screen.getByRole('button', { name: strings.questions.builder.save });
    fireEvent.click(button);
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(sent(0)).toBe(LOADED);
    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
    await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(button);
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    expect(sent(1)).toBe(SAVED);
  });

  it('says the quiz changed and keeps what was typed', async () => {
    setup(conflict);
    const title = screen.getByLabelText(strings.questions.builder.title);
    fireEvent.change(title, { target: { value: 'Ratio quiz, part 2' } });
    fireEvent.click(screen.getByRole('button', { name: strings.questions.builder.save }));
    expect(await screen.findByText(strings.ui.stale.message)).toBeTruthy();
    expect((title as HTMLInputElement).value).toBe('Ratio quiz, part 2');
  });
});
