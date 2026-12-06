import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import type { OwnProfile } from '../api/profile';
import { useSessionStore } from '../hooks/sessionStore';
import { useSessionGate } from '../hooks/useSessionGate';
import { routeFor, ROUTES } from '../model/route';
import type { KidDevice, SecondStep } from '../model/types';

const mockProfile = jest.fn<Promise<OwnProfile>, [string]>();
const mockSecondStep = jest.fn<Promise<SecondStep>, []>();
const mockRegister = jest.fn<Promise<KidDevice>, []>();
const mockSwitches = jest.fn();

jest.mock('../api/profile', () => ({
  fetchOwnProfile: (id: string) => mockProfile(id),
  fetchFeatureSwitches: () => mockSwitches(),
}));
jest.mock('../api/mfa', () => ({ fetchSecondStep: () => mockSecondStep() }));
jest.mock('../api/registerSession', () => ({ registerSession: () => mockRegister() }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function profile(role: OwnProfile['role']): OwnProfile {
  return { id: 'u1', role, displayName: 'Omar', username: role === 'kid' ? 'omar' : null };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSwitches.mockResolvedValue({ whatsapp_codes: true });
});

describe('useSessionGate', () => {
  it('is loading until the stored session is read, then signed out', async () => {
    useSessionStore.setState({ ready: false, session: null });
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    expect(result.current.gate.status).toBe('loading');
    useSessionStore.getState().set(null);
    await waitFor(() => expect(result.current.gate.status).toBe('signedOut'));
  });

  it("registers a kid's device and never asks for an adult second step", async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockProfile.mockResolvedValue(profile('kid'));
    mockRegister.mockResolvedValue({ status: 'registered' });
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(routeFor(result.current.gate)).toBe(ROUTES.kidHome));
    expect(mockSecondStep).not.toHaveBeenCalled();
    expect(result.current.displayName).toBe('Omar');
  });

  it('sends a parent with a factor and a weak session to the second step', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockProfile.mockResolvedValue(profile('parent'));
    mockSecondStep.mockResolvedValue({
      current: 'aal1',
      next: 'aal2',
      hasPhone: true,
      hasTotp: false,
      maskedPhone: '+20 ••• ••• 4821',
    });
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(routeFor(result.current.gate)).toBe(ROUTES.twoStep));
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('keeps going with default switches when they cannot be read', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockSwitches.mockRejectedValue(new Error('offline'));
    mockProfile.mockResolvedValue(profile('parent'));
    mockSecondStep.mockResolvedValue({
      current: 'aal1',
      next: 'aal1',
      hasPhone: false,
      hasTotp: false,
      maskedPhone: null,
    });
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(routeFor(result.current.gate)).toBe(ROUTES.addAuthenticator));
  });

  it('reports a failed profile read instead of guessing', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockProfile.mockRejectedValue(new Error('down'));
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.gate.status).toBe('loading');
  });
});
