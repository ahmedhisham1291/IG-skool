// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { CodeInput } from './code-input';
import { TextField } from './field';
import { PasswordInput } from './password-input';

afterEach(cleanup);

function Code({ onComplete }: { onComplete: (v: string) => void }) {
  const [value, setValue] = useState('');
  return <CodeInput value={value} onChange={setValue} onComplete={onComplete} />;
}

describe('CodeInput', () => {
  it('is one labelled input that accepts a pasted code and completes once', () => {
    const onComplete = vi.fn();
    render(<Code onComplete={onComplete} />);
    const input = screen.getByLabelText(strings.ui.code.label);
    expect(input).toHaveProperty('autocomplete', 'one-time-code');
    fireEvent.change(input, { target: { value: '12 34 56' } });
    expect(onComplete).toHaveBeenCalledWith('123456');
    expect((input as HTMLInputElement).value).toBe('123456');
  });
});

describe('PasswordInput', () => {
  it('shows and hides the password with a labelled toggle', () => {
    render(<PasswordInput label="Password" defaultValue="secret" />);
    const input = screen.getByLabelText('Password');
    expect(input.getAttribute('type')).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: strings.ui.password.show }));
    expect(input.getAttribute('type')).toBe('text');
    expect(
      screen.getByRole('button', { name: strings.ui.password.hide }).getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('shows the strength when asked', () => {
    render(<PasswordInput label="New" strength={3} />);
    expect(screen.getByText(strings.ui.password.strengthLabel('Good'))).toBeTruthy();
  });
});

describe('TextField', () => {
  it('ties the error to the input for screen readers', () => {
    render(<TextField label="Title" error="Enter a title." />);
    const input = screen.getByLabelText('Title');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const message = document.getElementById(input.getAttribute('aria-describedby') ?? '');
    expect(message?.textContent).toBe('Enter a title.');
  });
});
