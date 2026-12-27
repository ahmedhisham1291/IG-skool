import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { strings } from '@/strings';
import { fetchGuardianConsent } from '../api/consent';
import { createKid } from '../api/kids';
import { sampleConsent } from '../model/samples';
import { AddKidScreen } from '../screens/AddKidScreen';

jest.mock('../api/consent', () => ({ fetchGuardianConsent: jest.fn() }));
jest.mock('../api/kids', () => ({ createKid: jest.fn() }));
jest.mock('@/lib/pushPrompt', () => ({ askForPushAfter: jest.fn() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

const fetchConsent = jest.mocked(fetchGuardianConsent);
const create = jest.mocked(createKid);
const words = strings.family;

let client: QueryClient;

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

async function acceptAndSubmit() {
  await fireEvent.press(await screen.findByRole('checkbox', { name: words.consent.accept }));
  await fireEvent.press(screen.getByRole('button', { name: words.consent.continue }));
  await fireEvent.changeText(screen.getByLabelText(words.form.firstName), 'Nour');
  await fireEvent.changeText(screen.getByLabelText(words.form.username), 'nour');
  await fireEvent.press(screen.getByRole('radio', { name: words.form.year(9) }));
  await fireEvent.press(screen.getByRole('button', { name: words.form.add }));
}

beforeEach(() => {
  fetchConsent.mockReset();
  create.mockReset();
  client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
});

afterEach(() => {
  client.clear();
});

describe('AddKidScreen', () => {
  it('sends the version of the words the parent accepted', async () => {
    fetchConsent.mockResolvedValue(sampleConsent);
    create.mockResolvedValue({ kid: { id: 'k', username: 'nour', first_name: 'Nour' } });
    await render(<AddKidScreen />, { wrapper });
    await acceptAndSubmit();
    expect(create).toHaveBeenCalledWith({
      first_name: 'Nour',
      username: 'nour',
      school_year: 9,
      consent_text_version: sampleConsent.version,
    });
  });

  it('shows the new words again when the server has replaced them', async () => {
    const replaced = { version: 'later version', text: 'New words to read.' };
    fetchConsent.mockResolvedValueOnce(sampleConsent).mockResolvedValue(replaced);
    create.mockRejectedValue(new AppError('consent_outdated'));
    await render(<AddKidScreen />, { wrapper });
    await acceptAndSubmit();
    expect(await screen.findByText('New words to read.')).toBeTruthy();
    expect(screen.getByText(words.consent.changed)).toBeTruthy();
    const box = screen.getByRole('checkbox', { name: words.consent.accept });
    expect(box.props.accessibilityState).toEqual({ checked: false });
  });

  it('says the family is full, not that something changed, when there is no place left', async () => {
    fetchConsent.mockResolvedValue(sampleConsent);
    create.mockRejectedValue(new AppError('conflict'));
    await render(<AddKidScreen />, { wrapper });
    await acceptAndSubmit();
    expect(await screen.findByText(/Code: GE-103/)).toBeTruthy();
    expect(
      screen.getByText('Your account already has the most children it can have.'),
    ).toBeTruthy();
    expect(screen.queryByText(strings.errors.conflict)).toBeNull();
  });

  it('adds no child while the consent cannot be read', async () => {
    fetchConsent.mockRejectedValue(new AppError('network'));
    await render(<AddKidScreen />, { wrapper });
    expect(await screen.findByText(strings.kit.errorState.offlineTitle)).toBeTruthy();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(create).not.toHaveBeenCalled();
  });
});
