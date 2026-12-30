import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { logger } from '@/lib/logger';
import { strings } from '@/strings';
import { CaptchaView } from '../components/CaptchaView';
import {
  PASS_LIFE_MS,
  PASS_TIMEOUT_MS,
  TAP_TIMEOUT_MS,
  useCaptcha,
  useEarlyPass,
} from '../hooks/useCaptcha';
import { captchaConfig } from '../model/captcha';

/** Out of sight unless a tap is asked for, so it is looked for among the hidden ones too. */
const HIDDEN = { includeHiddenElements: true };
const config = captchaConfig('https://panel.example.com', '1x00000000000000000000AA');

function Harness({
  on,
  onState,
}: {
  on: boolean;
  onState: (s: ReturnType<typeof useCaptcha>) => void;
}) {
  const captcha = useCaptcha(on ? config : null);
  onState(captcha);
  return <CaptchaView captcha={captcha} />;
}

describe('CaptchaView', () => {
  it('is nothing while Turnstile is off, and requests go without a pass', async () => {
    let state: ReturnType<typeof useCaptcha> | null = null;
    await render(<Harness on={false} onState={(s) => (state = s)} />);
    expect(screen.queryByLabelText('Robot check by Cloudflare', HIDDEN)).toBeNull();
    expect(state!.ready).toBe(true);
    expect(state!.token).toBeUndefined();
  });

  it('holds a call until there is a pass, then runs it once', async () => {
    let state: ReturnType<typeof useCaptcha> | null = null;
    await render(<Harness on onState={(s) => (state = s)} />);
    const run = jest.fn();
    await act(() => state!.withPass(run));
    expect(run).not.toHaveBeenCalled();
    expect(state!.waiting).toBe(true);
    await act(() => state!.setToken('a pass'));
    expect(run.mock.calls).toEqual([['a pass']]);
    expect(state!.waiting).toBe(false);
    await act(() => state!.renew());
    await act(() => state!.setToken('another pass'));
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('loads nothing until a request asks for a pass, nor after the pass was used', async () => {
    let state: ReturnType<typeof useCaptcha> | null = null;
    await render(<Harness on onState={(s) => (state = s)} />);
    const web = () => screen.queryByLabelText('Robot check by Cloudflare', HIDDEN);
    expect(web()).toBeNull();
    await act(() => state!.withPass(jest.fn()));
    expect(web()).toBeTruthy();
    expect(screen.queryByLabelText('Robot check by Cloudflare')).toBeNull();
    await act(() => state!.setToken('a pass'));
    expect(web()).toBeNull();
    await act(() => state!.renew());
    expect(web()).toBeNull();
  });

  it('forgets a request that was cancelled', async () => {
    let state: ReturnType<typeof useCaptcha> | null = null;
    await render(<Harness on onState={(s) => (state = s)} />);
    const run = jest.fn();
    await act(() => state!.withPass(run));
    await act(() => state!.cancel());
    expect(state!.waiting).toBe(false);
    await act(() => state!.setToken('a late pass'));
    expect(run).not.toHaveBeenCalled();
  });

  it('takes a pass only from the captcha page, and renews after use', async () => {
    let state: ReturnType<typeof useCaptcha> | null = null;
    await render(<Harness on onState={(s) => (state = s)} />);
    await act(() => state!.reload());
    const web = screen.getByLabelText('Robot check by Cloudflare', HIDDEN);
    expect(web.props.source).toEqual({ uri: config!.pageUrl });
    expect(state!.ready).toBe(false);

    const send = async (url: string, data: string) =>
      act(() => {
        web.props.onMessage({ nativeEvent: { url, data } });
      });
    await send(
      'https://evil.example.com/captcha',
      '{"source":"igs-captcha","type":"token","token":"x"}',
    );
    expect(state!.ready).toBe(false);
    await send(config!.pageUrl, '{"source":"igs-captcha","type":"token","token":"a pass"}');
    expect(state!.token).toBe('a pass');

    await act(() => {
      state!.renew();
    });
    expect(state!.token).toBeUndefined();
    expect(
      web.props.onShouldStartLoadWithRequest({ url: 'https://evil.example.com', isTopFrame: true }),
    ).toBe(false);
  });

  describe('a page that does not load (D-36)', () => {
    let state: ReturnType<typeof useCaptcha> | null = null;
    let start = 0;
    const web = () => screen.queryByLabelText('Robot check by Cloudflare', HIDDEN);
    const wait = (ms: number) =>
      act(async () => {
        await jest.advanceTimersByTimeAsync(ms);
      });
    const fail = () => act(async () => web()!.props.onError({ nativeEvent: {} }));
    const say = (type: string) =>
      act(() => {
        const data = JSON.stringify({ source: 'igs-captcha', type });
        web()!.props.onMessage({ nativeEvent: { url: config!.pageUrl, data } });
      });
    const pass = () =>
      act(() => {
        const data = '{"source":"igs-captcha","type":"token","token":"a pass"}';
        web()!.props.onMessage({ nativeEvent: { url: config!.pageUrl, data } });
      });

    beforeEach(async () => {
      jest.useFakeTimers();
      await render(<Harness on onState={(s) => (state = s)} />);
      await act(() => state!.reload());
      start = state!.round;
    });
    afterEach(() => jest.useRealTimers());

    it('is loaded again by itself, and the press that waits for it goes on', async () => {
      const run = jest.fn();
      await act(() => state!.withPass(run));
      await fail();
      expect(state!.round).toBe(start);
      await wait(15_000);
      expect(state!.round).toBe(start + 1);
      expect(state!.waiting).toBe(true);
      await pass();
      expect(run.mock.calls).toEqual([['a pass']]);
    });

    it('stops after a few tries, lets the button go and offers Retry', async () => {
      await act(() => state!.withPass(jest.fn()));
      for (let i = 0; i < 4 && web(); i++) {
        await fail();
        await wait(15_000);
      }
      expect(web()).toBeNull();
      expect(state!.waiting).toBe(false);
      const { round } = state!;
      await wait(60_000);
      expect(state!.round).toBe(round);
      expect(screen.getByText(strings.auth.captcha.failed)).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: strings.auth.captcha.retry }));
      expect(web()).toBeTruthy();
      await pass();
      expect(state!.ready).toBe(true);
    });

    it("names Cloudflare's number for a check it refused", async () => {
      const log = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
      const data = '{"source":"igs-captcha","type":"reason","code":"600010"}';
      for (let i = 0; i < 4 && web(); i++) {
        await act(() => web()!.props.onMessage({ nativeEvent: { url: config!.pageUrl, data } }));
        await say('expired');
        await wait(15_000);
      }
      expect(screen.getByText('Cloudflare 600010')).toBeTruthy();
      expect(screen.getByText(/RC-101/)).toBeTruthy();
      expect(log).toHaveBeenCalledWith('captcha.refused', { reason: '600010' });
      log.mockRestore();
    });

    it('is loaded again too when the form is sent while it had given up', async () => {
      for (let i = 0; i < 4 && web(); i++) {
        await fail();
        await wait(15_000);
      }
      const run = jest.fn();
      await act(() => state!.withPass(run));
      expect(web()).toBeTruthy();
      await pass();
      expect(run).toHaveBeenCalledTimes(1);
    });

    it('counts a page our website could not serve, and its own word that the check failed', async () => {
      await act(async () => web()!.props.onHttpError({ nativeEvent: { url: config!.pageUrl } }));
      await wait(15_000);
      expect(state!.round).toBe(start + 1);
      // A frame inside the page is not the page.
      const url = 'https://challenges.cloudflare.com/frame';
      await act(async () => web()!.props.onHttpError({ nativeEvent: { url } }));
      await wait(15_000);
      expect(state!.round).toBe(start + 1);
      await act(() => state!.reload());
      const data = '{"source":"igs-captcha","type":"expired"}';
      await act(() => web()!.props.onMessage({ nativeEvent: { url: config!.pageUrl, data } }));
      await wait(15_000);
      expect(state!.round).toBe(start + 3);
    });

    it('offers Retry with a code when the widget never answers, and lets the button go', async () => {
      await act(() => state!.withPass(jest.fn()));
      await wait(PASS_TIMEOUT_MS - 1);
      expect(web()).toBeTruthy();
      await wait(1);
      expect(web()).toBeNull();
      expect(state!.waiting).toBe(false);
      expect(screen.getByText(strings.auth.captcha.stuck)).toBeTruthy();
      expect(screen.getByText(/RC-201-/)).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: strings.auth.captcha.retry }));
      expect(web()).toBeTruthy();
      await wait(PASS_TIMEOUT_MS);
      expect(web()).toBeNull();
    });

    it('gives the person time once Cloudflare asks for a tap (M-1)', async () => {
      const run = jest.fn();
      await act(() => state!.withPass(run));
      await say('interactive');
      await wait(PASS_TIMEOUT_MS * 2);
      expect(web()).toBeTruthy();
      expect(state!.round).toBe(start);
      expect(state!.waiting).toBe(true);
      await pass();
      expect(run.mock.calls).toEqual([['a pass']]);
    });

    it('offers a fresh widget beside one that hangs after a tap was asked for', async () => {
      const retry = () => screen.queryByRole('button', { name: strings.auth.captcha.retry });
      await say('interactive');
      await wait(PASS_TIMEOUT_MS - 1);
      expect(retry()).toBeNull();
      await wait(1);
      expect(web()).toBeTruthy();
      await fireEvent.press(retry()!);
      expect(state!.round).toBe(start + 1);
      expect(retry()).toBeNull();
      await pass();
      expect(state!.ready).toBe(true);
    });

    it('gives a widget that hangs after the tap the short time only', async () => {
      await say('interactive');
      await wait(PASS_TIMEOUT_MS * 2);
      await say('tapped');
      await wait(PASS_TIMEOUT_MS - 1);
      expect(web()).toBeTruthy();
      await wait(1);
      expect(web()).toBeNull();
      expect(screen.getByText(strings.auth.captcha.stuck)).toBeTruthy();
    });

    it('throws an unused pass away before Cloudflare does, and loads no other by itself', async () => {
      await pass();
      await wait(PASS_LIFE_MS - 1);
      expect(state!.token).toBe('a pass');
      await wait(1);
      expect(state!.ready).toBe(false);
      expect(state!.token).toBeUndefined();
      expect(web()).toBeNull();
    });

    it('shows the box and asks for the tap until a pass, a failure or a new round', async () => {
      const tap = 'Tap the box to show you are not a robot.';
      const seen = () => screen.queryByLabelText('Robot check by Cloudflare');
      expect(seen()).toBeNull();
      await say('interactive');
      expect(seen()).toBeTruthy();
      expect(screen.getByText(tap)).toBeTruthy();
      await act(() => state!.reload());
      expect(seen()).toBeNull();
      expect(screen.queryByText(tap)).toBeNull();
      await say('interactive');
      await say('expired');
      expect(seen()).toBeNull();
      await say('interactive');
      await pass();
      expect(screen.queryByText(tap)).toBeNull();
    });

    it('still ends in Retry when the tap never comes, told by Cloudflare or not', async () => {
      for (let i = 0; i < 4 && web(); i++) {
        await say('interactive');
        await wait(PASS_TIMEOUT_MS * 2);
        await say('expired');
        await wait(15_000);
      }
      expect(web()).toBeNull();
      await fireEvent.press(screen.getByRole('button', { name: strings.auth.captcha.retry }));
      await say('interactive');
      await wait(TAP_TIMEOUT_MS);
      expect(web()).toBeNull();
      // The next widget starts with the short time again.
      await fireEvent.press(screen.getByRole('button', { name: strings.auth.captcha.retry }));
      await wait(PASS_TIMEOUT_MS);
      expect(web()).toBeNull();
    });

    it('sends every address to our own check, and names a refused frame without its path', async () => {
      const log = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
      const { originWhitelist, onShouldStartLoadWithRequest: ask, ...props } = web()!.props;
      expect(originWhitelist).toEqual(['*']);
      expect(props.incognito).toBeUndefined();
      expect(ask({ url: 'about:srcdoc', isTopFrame: false })).toBe(true);
      expect(log).not.toHaveBeenCalled();
      expect(ask({ url: 'https://x.example.com/a?token=b', isTopFrame: false })).toBe(false);
      expect(log.mock.calls).toEqual([
        ['captcha.frame_blocked', { where: 'https://x.example.com' }],
      ]);
      await wait(PASS_TIMEOUT_MS);
      expect(screen.getByText('Blocked: https://x.example.com')).toBeTruthy();
      log.mockRestore();
    });

    describe('fetched early', () => {
      function Early({ onState }: { onState: (s: ReturnType<typeof useCaptcha>) => void }) {
        const captcha = useCaptcha(config);
        useEarlyPass(captcha);
        onState(captcha);
        return <CaptchaView captcha={captcha} />;
      }
      beforeEach(async () => {
        await screen.unmount();
        await render(<Early onState={(s) => (state = s)} />);
      });

      it('is used by the press at once, and once', async () => {
        await pass();
        const run = jest.fn();
        await act(() => state!.withPass(run));
        expect(run.mock.calls).toEqual([['a pass']]);
        await act(() => state!.withPass(run));
        expect(run).toHaveBeenCalledTimes(1);
        await pass();
        expect(run).toHaveBeenCalledTimes(2);
      });

      it('is waited for by a press that comes first, with its whole time', async () => {
        const run = jest.fn();
        await wait(PASS_TIMEOUT_MS - 1000);
        await act(() => state!.withPass(run));
        expect(state!.round).toBe(1);
        await wait(PASS_TIMEOUT_MS - 1000);
        await pass();
        expect(run.mock.calls).toEqual([['a pass']]);
      });

      it('is kept when the person turns from student to parent', async () => {
        await pass();
        await act(() => state!.cancel());
        const run = jest.fn();
        await act(() => state!.withPass(run));
        expect(run.mock.calls).toEqual([['a pass']]);
      });

      it('goes on loading through that turn, and drops only the request that waited', async () => {
        const dropped = jest.fn();
        const run = jest.fn();
        await act(() => state!.withPass(dropped));
        await act(() => state!.cancel());
        expect(web()).toBeTruthy();
        expect(state!.round).toBe(1);
        await act(() => state!.withPass(run));
        await pass();
        expect(dropped).not.toHaveBeenCalled();
        expect(run.mock.calls).toEqual([['a pass']]);
      });

      it('does not make a press sit out the pause after a failed round', async () => {
        await fail();
        await act(() => state!.withPass(jest.fn()));
        expect(state!.round).toBe(2);
      });

      it('is fetched again after a refused sign-in', async () => {
        await pass();
        await act(() => state!.withPass(jest.fn()));
        expect(web()).toBeNull();
        await act(() => {
          state!.renew();
          state!.warm();
        });
        expect(web()).toBeTruthy();
      });

      it('fails without a word, and the press tries again', async () => {
        await wait(PASS_TIMEOUT_MS);
        expect(web()).toBeNull();
        expect(state!.failure).toBeNull();
        await act(() => state!.withPass(jest.fn()));
        expect(web()).toBeTruthy();
        await wait(PASS_TIMEOUT_MS);
        expect(screen.getByText(strings.auth.captcha.stuck)).toBeTruthy();
      });
    });

    it('never gives up on a pass that has arrived', async () => {
      await pass();
      await wait(PASS_TIMEOUT_MS * 2);
      expect(state!.ready).toBe(true);
    });

    it('keeps the page when a pass arrives before the next try', async () => {
      await fail();
      await pass();
      await wait(60_000);
      expect(state!.round).toBe(start);
      expect(state!.token).toBe('a pass');
    });
  });
});
