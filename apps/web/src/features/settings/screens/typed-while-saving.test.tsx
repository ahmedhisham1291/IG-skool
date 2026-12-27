// @vitest-environment jsdom
import { FEATURE_DEFAULTS, type AdminSettings } from '@ig-skool/shared';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import type { SaveSettings } from '../model/types';
import { SettingsScreen } from './settings-screen';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
afterEach(cleanup);

const t = strings.settings;
const settings: AdminSettings = {
  free_period: true,
  features: { ...FEATURE_DEFAULTS },
  exam_time_limit_s: 1200,
  exam_max_attempts: 2,
  guardian_consent: { version: 'v1', text: 'I agree.' },
};

// E-22: the answer of a save put the form back to what was sent.
it('keeps what was changed while a save is under way, and can save it', async () => {
  const answers: (() => void)[] = [];
  const save = vi.fn<SaveSettings>(
    (input) =>
      new Promise((resolve) => answers.push(() => resolve({ ok: true, data: input.wanted }))),
  );
  render(
    <ToastProvider>
      <SettingsScreen settings={settings} save={save} />
    </ToastProvider>,
  );
  const minutes = screen.getByLabelText(t.exams.minutes) as HTMLInputElement;
  const attempts = screen.getByLabelText(t.exams.attempts) as HTMLInputElement;
  fireEvent.change(minutes, { target: { value: ' 30 ' } });
  fireEvent.click(screen.getByRole('button', { name: t.save }));
  await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
  fireEvent.change(attempts, { target: { value: '3' } });
  await act(async () => answers[0]?.());
  expect(await screen.findByText(t.saved)).toBeTruthy();
  expect([minutes.value, attempts.value]).toEqual(['30', '3']);
  const button = screen.getByRole('button', { name: t.save }) as HTMLButtonElement;
  await waitFor(() => expect(button.disabled).toBe(false));
  fireEvent.click(button);
  await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
  const first = { ...settings, exam_time_limit_s: 1800 };
  expect(save.mock.calls[1]?.[0]).toEqual({
    loaded: first,
    wanted: { ...first, exam_max_attempts: 3 },
  });
});
