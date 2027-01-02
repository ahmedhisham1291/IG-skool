// The lab closes from its X only: the route has no back swipe, and Android back asks first.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { BackHandler } from 'react-native';
import LabRoute from '../../../../app/(kid)/(study)/kid/lab/[slug]';
import { strings } from '@/strings';
import { labScreenOptions } from '../model/routes';

const mockRouter = { back: jest.fn(), replace: jest.fn(), canGoBack: () => true };
const mockScreenOptions = jest.fn();

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    useFocusEffect: (effect: () => () => void) => useEffect(effect, [effect]),
    useRouter: () => mockRouter,
    useLocalSearchParams: () => ({ slug: 'y8-1-3-square-cube-roots' }),
    Stack: {
      Screen: ({ options }: { options: unknown }) => {
        mockScreenOptions(options);
        return null;
      },
    },
  };
});

const words = strings.labs;
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);
type Listener = Parameters<typeof BackHandler.addEventListener>[1];

function captureBack() {
  const listeners: Listener[] = [];
  const remove = jest.fn();
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, listener) => {
    listeners.push(listener);
    return { remove };
  });
  return { press: () => listeners.at(-1)?.({ timestamp: 0 } as never), remove };
}

beforeEach(() => {
  mockRouter.back.mockReset();
  mockScreenOptions.mockReset();
});
afterEach(() => jest.restoreAllMocks());

describe('the lab route', () => {
  it('turns every back swipe off for this screen only', async () => {
    captureBack();
    await render(<LabRoute />, { wrapper });
    expect(mockScreenOptions).toHaveBeenCalledWith(labScreenOptions);
    expect(labScreenOptions).toEqual({
      presentation: 'card',
      gestureEnabled: false,
      fullScreenGestureEnabled: false,
    });
  });

  it('closes from the X at once', async () => {
    captureBack();
    await render(<LabRoute />, { wrapper });
    await fireEvent.press(screen.getByRole('button', { name: words.close }));
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(words.leave.title)).toBeNull();
  });

  it('keeps the lab on Android back and asks first', async () => {
    const back = captureBack();
    const view = await render(<LabRoute />, { wrapper });
    let handled: boolean | null | undefined;
    await act(async () => {
      handled = back.press();
    });
    expect(handled).toBe(true);
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect(screen.getByText(words.leave.title)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.leave.stay }));
    expect(screen.queryByText(words.leave.title)).toBeNull();
    expect(mockRouter.back).not.toHaveBeenCalled();

    await act(async () => {
      back.press();
    });
    await fireEvent.press(screen.getByRole('button', { name: words.leave.confirm }));
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    await view.unmount();
    expect(back.remove).toHaveBeenCalled();
  });
});
