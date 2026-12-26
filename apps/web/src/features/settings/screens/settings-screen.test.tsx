// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { FEATURE_DEFAULTS, type AdminSettings } from '@ig-skool/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import type { SaveSettings } from '../model/types';
import { SettingsScreen } from './settings-screen';

const router = { refresh: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = strings.settings;
const settings: AdminSettings = {
  free_period: true,
  features: { ...FEATURE_DEFAULTS },
  exam_time_limit_s: 1200,
  exam_max_attempts: 2,
  guardian_consent: { version: 'v1', text: 'I agree.' },
};

function setup() {
  const save = vi.fn<SaveSettings>(async (input) => ({ ok: true, data: input.wanted }));
  render(
    <ToastProvider>
      <SettingsScreen settings={settings} save={save} />
    </ToastProvider>,
  );
  return save;
}

describe('SettingsScreen', () => {
  it('lists the switches about teachers only while teachers are on', () => {
    const { teachers, teacher_mode: mode } = t.features.switches;
    setup();
    expect(screen.queryByText(teachers.label)).toBeNull();
    expect(screen.queryByText(mode.label)).toBeNull();
    expect(document.body.textContent).not.toMatch(/teacher|class/i);
    cleanup();
    const on = { ...settings, features: { ...settings.features, teachers: true } };
    render(
      <ToastProvider>
        <SettingsScreen settings={on} save={vi.fn<SaveSettings>()} />
      </ToastProvider>,
    );
    expect(screen.getByText(teachers.label)).toBeTruthy();
    expect(screen.getByText(mode.label)).toBeTruthy();
  });

  it('saves the exam defaults in seconds', async () => {
    const save = setup();
    fireEvent.change(screen.getByLabelText(t.exams.minutes), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText(t.exams.attempts), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith({
        loaded: settings,
        wanted: { ...settings, exam_time_limit_s: 1800, exam_max_attempts: 3 },
      }),
    );
    expect(await screen.findByText(t.saved)).toBeTruthy();
  });

  it('asks for a new version when the consent words change', async () => {
    const save = setup();
    fireEvent.change(screen.getByLabelText(t.consent.text), { target: { value: 'New words.' } });
    expect(await screen.findAllByText(t.consent.newVersionNeeded)).not.toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() => expect(screen.getAllByText(t.consent.newVersionNeeded).length).toBe(2));
    expect(save).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(t.consent.version), { target: { value: 'v2' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith({
        loaded: settings,
        wanted: { ...settings, guardian_consent: { version: 'v2', text: 'New words.' } },
      }),
    );
  });

  it('says when a version was already published with other words', async () => {
    const save = vi.fn(async () => ({ ok: false as const, code: 'bad_request' as const }));
    render(
      <ToastProvider>
        <SettingsScreen settings={settings} save={save} />
      </ToastProvider>,
    );
    fireEvent.change(screen.getByLabelText(t.consent.text), { target: { value: 'New words.' } });
    fireEvent.change(screen.getByLabelText(t.consent.version), { target: { value: 'v0' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    expect(await screen.findByText(t.consent.versionUsed)).toBeTruthy();
    expect(save).toHaveBeenCalled();
  });

  it('turns the notifications and the weekly email off with a plain explanation', async () => {
    const save = setup();
    const notifications = screen.getByRole('checkbox', {
      name: new RegExp(t.features.switches.notifications.label),
    });
    expect(screen.getByText(t.features.switches.notifications.hint)).toBeTruthy();
    expect((notifications as HTMLInputElement).checked).toBe(true);
    fireEvent.click(notifications);
    fireEvent.click(
      screen.getByRole('checkbox', { name: new RegExp(t.features.switches.weekly_email.label) }),
    );
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith({
        loaded: settings,
        wanted: {
          ...settings,
          features: { ...settings.features, notifications: false, weekly_email: false },
        },
      }),
    );
  });

  it('shows one switch per feature (without the hidden ones) and warns next to WhatsApp codes', () => {
    setup();
    for (const name of Object.keys(FEATURE_DEFAULTS) as (keyof typeof FEATURE_DEFAULTS)[]) {
      if (name === 'teachers' || name === 'teacher_mode') continue;
      expect(screen.getByText(t.features.switches[name].label)).toBeTruthy();
    }
    expect(screen.getByText(t.features.whatsappWarning)).toBeTruthy();
  });

  it('refuses an exam limit outside the rules', async () => {
    const save = setup();
    fireEvent.change(screen.getByLabelText(t.exams.attempts), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    expect(await screen.findByText(t.exams.attemptsError)).toBeTruthy();
    expect(save).not.toHaveBeenCalled();
  });
});

// C-W2: another admin's change to a setting this admin did not touch must survive a save.
describe('SettingsScreen with another admin at work', () => {
  const fresher: AdminSettings = {
    ...settings,
    features: { ...settings.features, notifications: false },
    guardian_consent: { version: 'v2', text: 'New words.' },
  };

  it('sends what the page loaded with what the admin wants, and shows what is stored', async () => {
    const save = vi.fn<SaveSettings>(async (input) => ({
      ok: true,
      data: { ...fresher, exam_time_limit_s: input.wanted.exam_time_limit_s },
    }));
    render(
      <ToastProvider>
        <SettingsScreen settings={settings} save={save} />
      </ToastProvider>,
    );
    fireEvent.change(screen.getByLabelText(t.exams.minutes), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith({
        loaded: settings,
        wanted: { ...settings, exam_time_limit_s: 2400 },
      }),
    );
    // The page now shows the other admin's changes, and saves over them next time.
    await waitFor(() =>
      expect((screen.getByLabelText(t.consent.version) as HTMLInputElement).value).toBe('v2'),
    );
    fireEvent.change(screen.getByLabelText(t.exams.attempts), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() =>
      expect(save).toHaveBeenLastCalledWith({
        loaded: { ...fresher, exam_time_limit_s: 2400 },
        wanted: { ...fresher, exam_time_limit_s: 2400, exam_max_attempts: 3 },
      }),
    );
  });

  it('keeps the edits after a conflict and loads the latest only on request', async () => {
    const save = vi.fn(async () => ({ ok: false as const, code: 'conflict' as const }));
    const view = render(
      <ToastProvider>
        <SettingsScreen settings={settings} save={save} />
      </ToastProvider>,
    );
    fireEvent.change(screen.getByLabelText(t.exams.minutes), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    expect(await screen.findByText(strings.ui.stale.message)).toBeTruthy();
    expect((screen.getByLabelText(t.exams.minutes) as HTMLInputElement).value).toBe('40');

    // Fresh page data does not overwrite what was typed.
    view.rerender(
      <ToastProvider>
        <SettingsScreen settings={fresher} save={save} />
      </ToastProvider>,
    );
    expect((screen.getByLabelText(t.exams.minutes) as HTMLInputElement).value).toBe('40');
    expect((screen.getByLabelText(t.consent.version) as HTMLInputElement).value).toBe('v1');

    fireEvent.click(screen.getByRole('button', { name: strings.ui.stale.reload }));
    expect(router.refresh).toHaveBeenCalled();
    await waitFor(() =>
      expect((screen.getByLabelText(t.consent.version) as HTMLInputElement).value).toBe('v2'),
    );
    expect((screen.getByLabelText(t.exams.minutes) as HTMLInputElement).value).toBe('20');
    expect(screen.queryByText(strings.ui.stale.message)).toBeNull();
  });

  it('takes fresh page data while it holds no edits, and saves over it', async () => {
    const save = vi.fn<SaveSettings>(async (input) => ({ ok: true, data: input.wanted }));
    const view = render(
      <ToastProvider>
        <SettingsScreen settings={settings} save={save} />
      </ToastProvider>,
    );
    view.rerender(
      <ToastProvider>
        <SettingsScreen settings={fresher} save={save} />
      </ToastProvider>,
    );
    await waitFor(() =>
      expect((screen.getByLabelText(t.consent.version) as HTMLInputElement).value).toBe('v2'),
    );
    fireEvent.change(screen.getByLabelText(t.exams.minutes), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith({
        loaded: fresher,
        wanted: { ...fresher, exam_time_limit_s: 2400 },
      }),
    );
  });
});
