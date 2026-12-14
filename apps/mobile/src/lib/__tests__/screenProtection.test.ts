// Screenshot blocking must hold even when the first call is refused (on iOS, before the window
// is attached: expo-screen-capture's NoKeyWindowException and SecureCanvasAttachmentException).
import { act, renderHook } from '@testing-library/react-native';
import * as ScreenCapture from 'expo-screen-capture';
import { AppState, type AppStateStatus } from 'react-native';
import { logger } from '../logger';
import { startScreenProtection, useScreenProtection } from '../screenProtection';

const prevent = jest.mocked(ScreenCapture.preventScreenCaptureAsync);
const switcher = jest.mocked(ScreenCapture.enableAppSwitcherProtectionAsync);
const refused = Object.assign(new Error('a refusal with a long text'), { code: 'ERR_NO_WINDOW' });

let toFront: ((state: AppStateStatus) => void) | null = null;
const sink = jest.fn();

beforeEach(() => {
  jest.useFakeTimers();
  prevent.mockReset().mockResolvedValue(undefined);
  switcher.mockReset().mockResolvedValue(undefined);
  sink.mockReset();
  logger.setSink(sink);
  toFront = null;
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    toFront = listener;
    return { remove: jest.fn() };
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

/** Lets the pending promises settle and moves the clock on. */
async function wait(ms: number) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
}

describe('useScreenProtection', () => {
  it('tries again with a growing delay until the module accepts, logging a code only', async () => {
    prevent.mockRejectedValueOnce(refused).mockRejectedValueOnce(refused);
    await renderHook(() => useScreenProtection());
    await wait(0);
    expect(prevent).toHaveBeenCalledTimes(1);
    await wait(60_000);
    expect(prevent).toHaveBeenCalledTimes(3);
    expect(sink).toHaveBeenCalledTimes(2);
    expect(sink).toHaveBeenCalledWith('Screen capture protection failed', {
      where: 'preventScreenCapture',
      reason: 'ERR_NO_WINDOW',
    });
    expect(switcher).toHaveBeenCalledTimes(1);
  });

  it('stops after a few tries, and tries again when the app comes to the front', async () => {
    prevent.mockRejectedValue(refused);
    switcher.mockRejectedValueOnce(refused);
    await renderHook(() => useScreenProtection());
    await wait(60_000);
    const tries = prevent.mock.calls.length;
    expect(tries).toBeGreaterThan(2);
    expect(tries).toBeLessThan(10);
    expect(switcher).toHaveBeenCalledTimes(2);
    expect(sink).toHaveBeenCalledWith('App switcher protection failed', {
      where: 'appSwitcherProtection',
      reason: 'ERR_NO_WINDOW',
    });
    await wait(60_000);
    expect(prevent).toHaveBeenCalledTimes(tries);

    prevent.mockResolvedValue(undefined);
    await act(async () => toFront?.('background'));
    expect(prevent).toHaveBeenCalledTimes(tries);
    await act(async () => toFront?.('active'));
    await wait(0);
    expect(prevent).toHaveBeenCalledTimes(tries + 1);
    // Held now: coming to the front again asks nothing more.
    await act(async () => toFront?.('active'));
    await wait(60_000);
    expect(prevent).toHaveBeenCalledTimes(tries + 1);
    expect(switcher).toHaveBeenCalledTimes(2);
  });

  it('has no app switcher step on Android, and nothing to do on the web', async () => {
    const stop = startScreenProtection('android');
    await wait(0);
    expect(prevent).toHaveBeenCalledTimes(1);
    expect(switcher).not.toHaveBeenCalled();
    stop();
    startScreenProtection('web')();
    expect(prevent).toHaveBeenCalledTimes(1);
  });
});
