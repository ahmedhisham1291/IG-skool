// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { emptyQuestionValues } from '../model/question-form';
import { QuestionEditorScreen } from './question-editor-screen';

const router = { replace: vi.fn(), refresh: vi.fn(), push: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router, unstable_rethrow: () => undefined }));
vi.mock('@/ui/math-markdown', () => ({
  MathMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.questions.form;
const QID = '40000000-0000-4000-8000-000000000001';

const drawn = {
  v: 1 as const,
  figure: { kind: 'bricks' as const, rows: [[null], ['2', '5']] },
};

function setup() {
  const save = vi.fn(async (form: FormData) => {
    void form;
    return { ok: true as const, data: { id: QID, updatedAt: '2026-12-07T10:00:00.000000+00:00' } };
  });
  const remove = vi.fn(async () => ({ ok: true as const, data: undefined }));
  render(
    <ToastProvider>
      <QuestionEditorScreen
        id={null}
        version={null}
        initial={emptyQuestionValues('numeric')}
        image={{ url: null, stored: false }}
        usedIn={0}
        save={save}
        remove={remove}
      />
    </ToastProvider>,
  );
  return { save };
}

describe('QuestionEditorScreen', () => {
  it('shows field messages and does not save an incomplete question', async () => {
    const { save } = setup();
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    expect(await screen.findByText(t.errors.stem_md)).toBeTruthy();
    expect(screen.getByText(t.errors.value)).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
  });

  it('saves the authored question and opens it', async () => {
    const { save } = setup();
    fireEvent.change(screen.getByLabelText(t.stem), { target: { value: 'What is $2+2$?' } });
    fireEvent.change(screen.getByLabelText(t.value), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const sent = save.mock.calls[0]?.[0] as FormData;
    expect(JSON.parse(String(sent.get('question')))).toMatchObject({
      type: 'numeric',
      stem_md: 'What is $2+2$?',
      answer_key: { value: 4 },
    });
    expect(sent.get('id')).toBeNull();
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith(`/admin/questions/${QID}`));
  });

  it('marks a try-it answer with the key being edited', async () => {
    setup();
    fireEvent.change(screen.getByLabelText(t.stem), { target: { value: 'Half of 9?' } });
    fireEvent.change(screen.getByLabelText(t.value), { target: { value: '4.5' } });
    fireEvent.change(screen.getByLabelText(strings.questions.tryIt.answer), {
      target: { value: '4.5' },
    });
    fireEvent.click(screen.getByRole('button', { name: strings.questions.tryIt.check }));
    expect(await screen.findByText(strings.questions.tryIt.result.correct)).toBeTruthy();
  });

  it('shows the stored figures, and says why another answer is refused', async () => {
    const save = vi.fn(async () => ({
      ok: false as const,
      code: 'conflict' as const,
      field: 'figureKey',
    }));
    render(
      <ToastProvider>
        <QuestionEditorScreen
          id={QID}
          version="2026-12-07T10:00:00.000000+00:00"
          initial={{
            ...emptyQuestionValues('numeric'),
            stem_md: 'The top brick?',
            value: '8',
            marks: '1',
          }}
          image={{ url: null, stored: false }}
          figures={{ figure: drawn, solutionFigure: drawn }}
          usedIn={1}
          save={save}
          remove={vi.fn()}
        />
      </ToastProvider>,
    );
    expect(screen.getAllByText('5')).toHaveLength(2);
    expect(screen.getByText(t.solutionFigure)).toBeTruthy();
    expect(screen.getByText(t.figureNote)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    expect(await screen.findByText(t.errors.figureKey)).toBeTruthy();
    expect(screen.getByText(/LS-105/)).toBeTruthy();
  });
});
