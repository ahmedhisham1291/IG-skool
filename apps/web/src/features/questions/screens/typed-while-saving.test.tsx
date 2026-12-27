// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { emptyAssessmentValues } from '../model/assessment-form';
import { emptyQuestionValues } from '../model/question-form';
import type { ActionResult } from '../model/types';
import { AssessmentEditorScreen } from './assessment-editor-screen';
import { QuestionEditorScreen } from './question-editor-screen';

// E-22: the answer of a save put the form back to what was sent.
const router = { replace: vi.fn(), refresh: vi.fn(), push: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router, unstable_rethrow: () => undefined }));
vi.mock('@/ui/math-markdown', () => ({
  MathMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}));

const ID = '40000000-0000-4000-8000-000000000001';
type Saved = ActionResult<{ id: string; updatedAt: string }>;
const saved: Saved = { ok: true, data: { id: ID, updatedAt: '2026-12-27T10:00:00+00:00' } };
let answer: (result: Saved) => void = () => undefined;
const save = vi.fn((input: unknown) => {
  void input;
  return new Promise<Saved>((resolve) => (answer = resolve));
});
const remove = vi.fn(async () => ({ ok: true as const, data: undefined }));

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:picture');
  URL.revokeObjectURL = vi.fn();
});
afterEach(async () => {
  // React keeps every async transition pending while one of them, in any root, has no answer.
  await act(async () => answer(saved));
  cleanup();
  vi.clearAllMocks();
});

const clickSave = async (name: string) => {
  fireEvent.click(screen.getByRole('button', { name }));
  await waitFor(() => expect(save).toHaveBeenCalled());
};
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const valueOf = (label: string) => (screen.getByLabelText(label) as HTMLInputElement).value;

describe('the question editor', () => {
  const t = strings.questions.form;
  const editor = (id: string | null) =>
    render(
      <ToastProvider>
        <QuestionEditorScreen
          id={id}
          version={id && '2026-12-27T09:00:00+00:00'}
          initial={{ ...emptyQuestionValues('numeric'), stem_md: 'Half of 8?', value: '4' }}
          image={{ url: null, stored: false }}
          usedIn={0}
          save={save}
          remove={remove}
        />
      </ToastProvider>,
    );
  const choose = (name: string) =>
    fireEvent.change(document.querySelector('input[type=file]') as HTMLInputElement, {
      target: { files: [new File(['x'], name, { type: 'image/png' })] },
    });

  it('keeps the words and the picture chosen while a save is under way', async () => {
    editor(ID);
    type(t.stem, 'Half of 10?');
    choose('first.png');
    await clickSave(t.save);
    type(t.stem, 'Half of 10 apples?');
    choose('second.png');
    await act(async () => answer(saved));
    expect(await screen.findByText(t.saved)).toBeTruthy();
    expect(valueOf(t.stem)).toBe('Half of 10 apples?');
    await clickSave(t.save);
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    const second = save.mock.calls[1]?.[0] as FormData;
    expect(String(second.get('question'))).toContain('Half of 10 apples?');
    expect((second.get('image') as File).name).toBe('second.png');
  });

  it('takes no typing while a new question is created: its own page opens next', async () => {
    editor(null);
    const form = screen.getByRole('form', { name: t.newTitle });
    expect(form.hasAttribute('inert')).toBe(false);
    await clickSave(t.save);
    await waitFor(() => expect(form.hasAttribute('inert')).toBe(true));
    await act(async () => answer(saved));
    await waitFor(() => expect(router.replace).toHaveBeenCalled());
    expect(form.hasAttribute('inert')).toBe(true);
  });

  it('takes typing again when a new question was refused', async () => {
    editor(null);
    await clickSave(t.save);
    await act(async () => answer({ ok: false, code: 'internal' }));
    const form = document.querySelector('form') as HTMLFormElement;
    await waitFor(() => expect(form.hasAttribute('inert')).toBe(false));
  });
});

describe('the quiz builder', () => {
  const t = strings.questions.builder;
  const editor = (id: string | null) =>
    render(
      <ToastProvider>
        <AssessmentEditorScreen
          id={id}
          version={id && '2026-12-27T09:00:00+00:00'}
          initial={{ ...emptyAssessmentValues(), title: 'Ratio quiz' }}
          sections={[]}
          save={save}
          remove={remove}
          find={vi.fn(async () => ({ ok: true as const, data: [] }))}
        />
      </ToastProvider>,
    );

  it('keeps the words typed while a save is under way', async () => {
    editor(ID);
    type(t.title, 'Ratio quiz, part 1');
    await clickSave(t.save);
    type(t.title, 'Ratio quiz, part 1 and 2');
    await act(async () => answer(saved));
    expect(await screen.findByText(t.saved)).toBeTruthy();
    expect(valueOf(t.title)).toBe('Ratio quiz, part 1 and 2');
  });

  it('takes no typing while a new quiz is created: its own page opens next', async () => {
    editor(null);
    await clickSave(t.save);
    const form = document.querySelector('form') as HTMLFormElement;
    await waitFor(() => expect(form.hasAttribute('inert')).toBe(true));
  });
});
