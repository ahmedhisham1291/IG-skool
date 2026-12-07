// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { QuestionPicker } from './question-picker';

vi.mock('@/ui/math-markdown', () => ({
  MathMarkdown: ({ source }: { source: string }) => <span>{source}</span>,
}));

afterEach(cleanup);

const t = strings.questions.builder;

function setup() {
  const find = vi.fn(async () => ({ ok: true as const, data: [] }));
  const submit = vi.fn((event: React.FormEvent) => event.preventDefault());
  render(
    <form onSubmit={submit}>
      <QuestionPicker find={find} chosen={new Set()} onAdd={() => undefined} />
    </form>,
  );
  return { find, submit };
}

describe('QuestionPicker', () => {
  it('searches with Find without submitting the builder around it', async () => {
    const { find, submit } = setup();
    fireEvent.change(screen.getByLabelText(t.pickerSearch), { target: { value: 'ratio' } });
    fireEvent.click(screen.getByRole('button', { name: t.pickerFind }));
    await waitFor(() => expect(find).toHaveBeenCalledWith({ text: 'ratio' }));
    expect(submit).not.toHaveBeenCalled();
  });

  it('searches with Enter in the search field', async () => {
    const { find, submit } = setup();
    const input = screen.getByLabelText(t.pickerSearch);
    fireEvent.change(input, { target: { value: 'ratio' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(find).toHaveBeenCalledTimes(1));
    expect(submit).not.toHaveBeenCalled();
  });
});
