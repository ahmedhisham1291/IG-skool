// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { FEATURE_DEFAULTS, type AdminSettings } from '@ig-skool/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { ToastProvider } from '@/ui/toast';
import { SettingsScreen } from './settings-screen';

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
  const save = vi.fn(async (input: typeof settings) => ({ ok: true as const, data: input }));
  render(
    <ToastProvider>
      <SettingsScreen settings={settings} save={save} />
    </ToastProvider>,
  );
  return save;
}

describe('SettingsScreen', () => {
  it('saves the exam defaults in seconds', async () => {
    const save = setup();
    fireEvent.change(screen.getByLabelText(t.exams.minutes), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText(t.exams.attempts), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: t.save }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith({
        ...settings,
        exam_time_limit_s: 1800,
        exam_max_attempts: 3,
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
        ...settings,
        guardian_consent: { version: 'v2', text: 'New words.' },
      }),
    );
  });

  it('says when a version was already published with other words', async () => {
    const save = vi.fn(async () => ({ ok: false as const, code: 'conflict' as const }));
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
        ...settings,
        features: { ...settings.features, notifications: false, weekly_email: false },
      }),
    );
  });

  it('shows one switch per feature and warns next to WhatsApp codes', () => {
    setup();
    for (const name of Object.keys(FEATURE_DEFAULTS) as (keyof typeof FEATURE_DEFAULTS)[]) {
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
