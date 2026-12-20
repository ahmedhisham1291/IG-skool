// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { emptyAssessmentValues } from '../model/assessment-form';
import { mockPooledItems } from '../model/gallery-mocks';
import type { ActionResult } from '../model/types';
import { AssessmentEditorScreen } from './assessment-editor-screen';

// The builder and slots (docs/adr/0115): the alternatives of a slot are one question with one
// mark, counted once, and the database's refusal of the question rules is named under the list.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn(), push: vi.fn() }),
  unstable_rethrow: () => undefined,
}));
vi.mock('@/ui/math-markdown', () => ({
  MathMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}));

afterEach(cleanup);

const t = strings.questions.builder;
const ID = '40000000-0000-4000-8000-000000000001';
type Saved = ActionResult<{ id: string; updatedAt: string }>;

function setup(answer: Saved) {
  const save = vi.fn(async (input: unknown) => {
    void input;
    return answer;
  });
  render(
    <ToastProvider>
      <AssessmentEditorScreen
        id={ID}
        version="2026-12-14T09:00:00.123456+00:00"
        initial={{ ...emptyAssessmentValues(), title: 'Ratio quiz', items: mockPooledItems }}
        sections={[]}
        save={save}
        remove={vi.fn(async () => ({ ok: true as const, data: undefined }))}
        find={vi.fn(async () => ({ ok: true as const, data: [] }))}
      />
    </ToastProvider>,
  );
  return save;
}

describe('AssessmentEditorScreen with slots', () => {
  it('counts one question per slot and gives a slot one mark for all its alternatives', async () => {
    const save = setup({ ok: true, data: { id: ID, updatedAt: '2026-12-14T10:00:00.000001Z' } });
    expect(screen.getByText(t.questionsCount(3, 6, 5))).toBeTruthy();
    expect(screen.getAllByText(t.slotHeading(2))).toHaveLength(2);
    expect(screen.queryByLabelText(t.itemMarks(4))).toBeNull();
    fireEvent.change(screen.getByLabelText(t.itemMarks(1)), { target: { value: '4' } });
    expect(screen.getByText(t.questionsCount(3, 8, 5))).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const sent = save.mock.calls[0]?.[0] as { items: { marks: number }[] };
    expect(sent.items.map((i) => i.marks)).toEqual([4, 4, 3, 3, 1]);
  });

  it('says so under the questions when a mark is not a whole number', async () => {
    const save = setup({ ok: false, code: 'internal' });
    fireEvent.change(screen.getByLabelText(t.itemMarks(3)), { target: { value: 'two' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    expect(await screen.findByText(t.errors.marks)).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
  });

  it('names the question rules when the database refuses them', async () => {
    setup({ ok: false, code: 'bad_request', field: 'itemRules' });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    expect(await screen.findByText(t.errors.itemRules)).toBeTruthy();
    expect(screen.queryByText(strings.errors.bad_request)).toBeNull();
  });
});
