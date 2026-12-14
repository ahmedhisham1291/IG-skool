// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Activity } from 'react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { emptyAssessmentValues } from '../model/assessment-form';
import { emptyQuestionValues } from '../model/question-form';
import { AssessmentEditorScreen } from './assessment-editor-screen';
import { QuestionEditorScreen } from './question-editor-screen';

// With cacheComponents, Next.js keeps a page it leaves in a hidden <Activity> and shows it again
// on the next visit. The page of a new question or quiz must come back empty after a create
// (review of 14 Dec, E-4; e2e/new-forms.live.spec.ts runs it in a browser).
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
const saved = async () => ({
  ok: true as const,
  data: { id: ID, updatedAt: '2026-12-14T10:00:00.000001+00:00' },
});
const removed = async () => ({ ok: true as const, data: undefined });

/** Renders a page, then hides it and shows it again as the client cache does. */
function cached(page: React.ReactNode) {
  const view = render(
    <ToastProvider>
      <Activity mode="visible">{page}</Activity>
    </ToastProvider>,
  );
  const show = (mode: 'hidden' | 'visible') =>
    act(() =>
      view.rerender(
        <ToastProvider>
          <Activity mode={mode}>{page}</Activity>
        </ToastProvider>,
      ),
    );
  const revisit = () => {
    show('hidden');
    show('visible');
  };
  return Object.assign(revisit, { show });
}

describe('the page of a new item, shown again after a create', () => {
  it('opens an empty question', async () => {
    const revisit = cached(
      <QuestionEditorScreen
        id={null}
        version={null}
        initial={emptyQuestionValues('numeric')}
        image={{ url: null, stored: false }}
        usedIn={0}
        save={saved}
        remove={removed}
      />,
    );
    const t = strings.questions.form;
    fireEvent.change(screen.getByLabelText(t.stem), { target: { value: 'Half of 8?' } });
    fireEvent.change(screen.getByLabelText(t.value), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith(`/admin/questions/${ID}`));
    // The navigation is a transition: the page is left once the save has settled.
    await screen.findByRole('button', { name: t.save });
    revisit();
    expect((screen.getByLabelText(t.stem) as HTMLTextAreaElement).value).toBe('');
    expect((screen.getByLabelText(t.value) as HTMLInputElement).value).toBe('');
  });

  it('opens an empty quiz or exam', async () => {
    const revisit = cached(
      <AssessmentEditorScreen
        id={null}
        version={null}
        initial={emptyAssessmentValues()}
        sections={[]}
        save={saved}
        remove={removed}
        find={async () => ({ ok: true as const, data: [] })}
      />,
    );
    const t = strings.questions.builder;
    fireEvent.change(screen.getByLabelText(t.title), { target: { value: 'Ratio quiz' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith(`/admin/questions/assessments/${ID}`),
    );
    // The navigation is a transition: the page is left once the save has settled.
    await screen.findByRole('button', { name: t.save });
    revisit();
    expect((screen.getByLabelText(t.title) as HTMLInputElement).value).toBe('');
  });

  it('opens an empty quiz or exam when it was left before the create answered', async () => {
    let answer: (value: Awaited<ReturnType<typeof saved>>) => void = () => undefined;
    const slow = vi.fn(() => new Promise<Awaited<ReturnType<typeof saved>>>((r) => (answer = r)));
    const revisit = cached(
      <AssessmentEditorScreen
        id={null}
        version={null}
        initial={emptyAssessmentValues()}
        sections={[]}
        save={slow}
        remove={removed}
        find={async () => ({ ok: true as const, data: [] })}
      />,
    );
    const t = strings.questions.builder;
    fireEvent.change(screen.getByLabelText(t.title), { target: { value: 'Ratio quiz' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() => expect(slow).toHaveBeenCalled());
    // The editor goes to another page while the save is on its way.
    revisit.show('hidden');
    await act(async () => answer(await saved()));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith(`/admin/questions/assessments/${ID}`),
    );
    revisit.show('visible');
    expect((screen.getByLabelText(t.title) as HTMLInputElement).value).toBe('');
  });

  it('keeps what was typed when it is left before saving', () => {
    const revisit = cached(
      <QuestionEditorScreen
        id={null}
        version={null}
        initial={emptyQuestionValues('numeric')}
        image={{ url: null, stored: false }}
        usedIn={0}
        save={saved}
        remove={removed}
      />,
    );
    const stem = strings.questions.form.stem;
    fireEvent.change(screen.getByLabelText(stem), { target: { value: 'Half of 8?' } });
    revisit();
    expect((screen.getByLabelText(stem) as HTMLTextAreaElement).value).toBe('Half of 8?');
  });
});
