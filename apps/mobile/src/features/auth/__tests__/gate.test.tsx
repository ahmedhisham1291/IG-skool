import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import type { OwnProfile } from '../api/profile';
import { useAuthFlowStore, useSessionStore } from '../hooks/sessionStore';
import { useReplacedWatch } from '../hooks/useReplacedWatch';
import { useSessionGate } from '../hooks/useSessionGate';
import { routeFor, ROUTES } from '../model/route';
import type { SecondStep } from '../model/types';

const mockProfile = jest.fn<Promise<OwnProfile>, [string]>();
const mockSecondStep = jest.fn<Promise<SecondStep>, []>();
const mockKidSession = jest.fn<Promise<boolean>, []>();
const mockSwitches = jest.fn();
const mockReplaced = jest.fn<Promise<boolean>, []>();
jest.mock('../api/replaced', () => ({ isSessionReplaced: () => mockReplaced() }));

jest.mock('../api/profile', () => ({
  fetchOwnProfile: (id: string) => mockProfile(id),
  fetchFeatureSwitches: () => mockSwitches(),
}));
jest.mock('../api/mfa', () => ({ fetchSecondStep: () => mockSecondStep() }));
jest.mock('../api/kidSignIn', () => ({ isRegisteredKidSession: () => mockKidSession() }));
const mockSignOut = jest.fn<Promise<void>, []>();
jest.mock('../api/auth', () => ({ signOut: () => mockSignOut() }));
const mockObserveForRole = jest.fn<void, [string | null]>();
jest.mock('@/lib/observe', () => ({ observeForRole: (r: string | null) => mockObserveForRole(r) }));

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
  mockReplaced.mockResolvedValue(false);
});

describe('useSessionGate', () => {
  it('is loading until the stored session is read, then signed out', async () => {
    useSessionStore.setState({ ready: false, session: null });
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    expect(result.current.gate.status).toBe('loading');
    useSessionStore.getState().set(null);
    await waitFor(() => expect(result.current.gate.status).toBe('signedOut'));
  });

  it('tells Observe the role only once it is known (docs/adr/0105)', async () => {
    useSessionStore.setState({ ready: false, session: null });
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    expect(mockObserveForRole).not.toHaveBeenCalled();
    useSessionStore.getState().set(null);
    await waitFor(() => expect(result.current.gate.status).toBe('signedOut'));
    expect(mockObserveForRole).toHaveBeenLastCalledWith(null);
    mockObserveForRole.mockClear();
    mockProfile.mockResolvedValue(profile('kid'));
    mockKidSession.mockResolvedValue(true);
    useSessionStore.setState({ session: { userId: 'u1' } });
    await waitFor(() => expect(mockObserveForRole).toHaveBeenCalledWith('kid'));
    expect(mockObserveForRole).not.toHaveBeenCalledWith(null);
  });

  it('lets a registered kid session in, with no adult second step', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockProfile.mockResolvedValue(profile('kid'));
    mockKidSession.mockResolvedValue(true);
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(routeFor(result.current.gate)).toBe(ROUTES.kidHome));
    expect(mockSecondStep).not.toHaveBeenCalled();
    expect(result.current.displayName).toBe('Omar');
    expect(result.current.kidReplaced).toBe(false);
  });

  it("checks a kid's session beside the profile, and waits for both (docs/adr/0153)", async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1', kid: true } });
    let answer: (p: OwnProfile) => void = () => undefined;
    mockProfile.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    mockKidSession.mockResolvedValue(true);
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(mockKidSession).toHaveBeenCalledTimes(1));
    expect(result.current.gate.status).toBe('loading');
    answer(profile('kid'));
    await waitFor(() => expect(routeFor(result.current.gate)).toBe(ROUTES.kidHome));
    expect(mockKidSession).toHaveBeenCalledTimes(1);
  });

  it("asks for an adult's second step beside the profile, and never for a kid's", async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1', kid: false } });
    mockProfile.mockReturnValue(new Promise(() => undefined));
    mockSecondStep.mockReturnValue(new Promise(() => undefined));
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(mockSecondStep).toHaveBeenCalledTimes(1));
    expect(mockKidSession).not.toHaveBeenCalled();
    expect(result.current.gate.status).toBe('loading');
  });

  it('marks a kid session that another device replaced, and never lets it in', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockProfile.mockResolvedValue(profile('kid'));
    mockKidSession.mockResolvedValue(false);
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(result.current.kidReplaced).toBe(true));
    expect(result.current.gate.status).toBe('loading');
  });

  it('sends a parent with a factor and a weak session to the second step', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockProfile.mockResolvedValue(profile('parent'));
    mockSecondStep.mockResolvedValue({
      strong: false,
      required: true,
      hasPhone: true,
      hasTotp: false,
      maskedPhone: '+20 ••• ••• 4821',
      canReplaceNumber: false,
      whatsappAvailable: true,
      totpAvailable: true,
    });
    const { result } = await renderHook(() => useSessionGate(), { wrapper });
    await waitFor(() => expect(routeFor(result.current.gate)).toBe(ROUTES.twoStep));
    expect(mockKidSession).not.toHaveBeenCalled();
  });

  it('follows the server on what is offered, without the feature switches', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockSwitches.mockRejectedValue(new Error('offline'));
    mockProfile.mockResolvedValue(profile('parent'));
    mockSecondStep.mockResolvedValue({
      strong: false,
      required: true,
      hasPhone: false,
      hasTotp: false,
      maskedPhone: null,
      canReplaceNumber: false,
      whatsappAvailable: false,
      totpAvailable: true,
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

describe('useReplacedWatch', () => {
  it('signs a replaced kid out of this device and says why', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    useAuthFlowStore.setState({ notice: null });
    mockProfile.mockResolvedValue(profile('kid'));
    mockKidSession.mockResolvedValue(false);
    mockSignOut.mockResolvedValue();
    await renderHook(() => useReplacedWatch(), { wrapper });
    await waitFor(() => expect(mockSignOut).toHaveBeenCalled());
    expect(useAuthFlowStore.getState().notice).toBe('kid_replaced');
  });

  it('signs a parent out when the account was opened somewhere else, and says so', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    useAuthFlowStore.setState({ notice: null });
    mockProfile.mockResolvedValue(profile('parent'));
    mockSecondStep.mockRejectedValue(new Error('unauthenticated'));
    mockReplaced.mockResolvedValue(true);
    mockSignOut.mockResolvedValue();
    await renderHook(() => useReplacedWatch(), { wrapper });
    await waitFor(() => expect(mockSignOut).toHaveBeenCalled());
    expect(useAuthFlowStore.getState().notice).toBe('parent_replaced');
  });

  it('leaves a registered kid and every adult signed in', async () => {
    useSessionStore.setState({ ready: true, session: { userId: 'u1' } });
    mockProfile.mockResolvedValue(profile('kid'));
    mockKidSession.mockResolvedValue(true);
    const { result } = await renderHook(
      () => {
        useReplacedWatch();
        return useSessionGate();
      },
      { wrapper },
    );
    await waitFor(() => expect(routeFor(result.current.gate)).toBe(ROUTES.kidHome));
    expect(mockSignOut).not.toHaveBeenCalled();
  });
});
