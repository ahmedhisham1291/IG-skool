// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { afterEach, describe, expect, it } from 'vitest';

import { beginSave, keepTyped } from './begin-save';

afterEach(cleanup);

interface Form {
  title: string;
  notes: string;
  switches: { email: boolean; push: boolean };
}
function Probe({ saved }: { saved: Form }) {
  const settle = useRef<((values: Form) => void) | null>(null);
  const form = useForm<Form>({
    defaultValues: { title: 'One', notes: '', switches: { email: true, push: true } },
  });
  return (
    <form>
      <input aria-label="Title" {...form.register('title')} />
      <input aria-label="Notes" {...form.register('notes')} />
      <input type="checkbox" aria-label="Push" {...form.register('switches.push')} />
      <button type="button" onClick={() => (settle.current = beginSave(form))}>
        Send
      </button>
      <button type="button" onClick={() => settle.current?.(saved)}>
        Answer
      </button>
      <p>{form.formState.isDirty ? 'unsaved' : 'saved'}</p>
    </form>
  );
}
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const valueOf = (label: string) => (screen.getByLabelText(label) as HTMLInputElement).value;

describe('beginSave', () => {
  it('keeps what was typed during the save as unsaved, over the saved base', () => {
    render(<Probe saved={{ title: 'Two', notes: '', switches: { email: true, push: true } }} />);
    type('Title', ' Two ');
    press('Send');
    type('Notes', 'typed while saving');
    press('Answer');
    expect(valueOf('Title')).toBe('Two');
    expect(valueOf('Notes')).toBe('typed while saving');
    expect(screen.getByText('unsaved')).toBeTruthy();
    type('Notes', '');
    expect(screen.getByText('saved')).toBeTruthy();
  });

  it('reads as saved, in the words the server kept, when nothing was typed meanwhile', () => {
    render(<Probe saved={{ title: 'Two', notes: '', switches: { email: false, push: false } }} />);
    type('Title', ' Two ');
    press('Send');
    press('Answer');
    expect(valueOf('Title')).toBe('Two');
    expect((screen.getByLabelText('Push') as HTMLInputElement).checked).toBe(false);
    expect(screen.getByText('saved')).toBeTruthy();
    type('Title', 'Three');
    expect(screen.getByText('unsaved')).toBeTruthy();
  });
});

describe('keepTyped', () => {
  it('goes field by field inside a group and takes a list as a whole', () => {
    expect(
      keepTyped(
        { a: true, b: true, list: [1] },
        { a: false, b: true, list: [1, 2] },
        { a: true, b: false, list: [1] },
      ),
    ).toEqual({ a: false, b: false, list: [1, 2] });
  });
});
