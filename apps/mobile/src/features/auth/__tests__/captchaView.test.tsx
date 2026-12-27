import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { CaptchaView } from '../components/CaptchaView';
import { useCaptcha } from '../hooks/useCaptcha';
import { captchaConfig } from '../model/captcha';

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
    expect(screen.queryByLabelText('Robot check by Cloudflare')).toBeNull();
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

  it('takes a pass only from the captcha page, and renews after use', async () => {
    let state: ReturnType<typeof useCaptcha> | null = null;
    await render(<Harness on onState={(s) => (state = s)} />);
    const web = screen.getByLabelText('Robot check by Cloudflare');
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
    expect(state!.round).toBe(1);
    expect(
      web.props.onShouldStartLoadWithRequest({ url: 'https://evil.example.com', isTopFrame: true }),
    ).toBe(false);
  });

  describe('a page that does not load (D-36)', () => {
    let state: ReturnType<typeof useCaptcha> | null = null;
    const web = () => screen.queryByLabelText('Robot check by Cloudflare');
    const wait = (ms: number) =>
      act(async () => {
        await jest.advanceTimersByTimeAsync(ms);
      });
    const fail = () => act(async () => web()!.props.onError());
    const pass = () =>
      act(() => {
        const data = '{"source":"igs-captcha","type":"token","token":"a pass"}';
        web()!.props.onMessage({ nativeEvent: { url: config!.pageUrl, data } });
      });

    beforeEach(async () => {
      jest.useFakeTimers();
      await render(<Harness on onState={(s) => (state = s)} />);
    });
    afterEach(() => jest.useRealTimers());

    it('is loaded again by itself, and the press that waits for it goes on', async () => {
      const run = jest.fn();
      await act(() => state!.withPass(run));
      await fail();
      expect(state!.round).toBe(0);
      await wait(15_000);
      expect(state!.round).toBe(1);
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
      expect(state!.round).toBe(1);
      // A frame inside the page is not the page.
      const url = 'https://challenges.cloudflare.com/frame';
      await act(async () => web()!.props.onHttpError({ nativeEvent: { url } }));
      await wait(15_000);
      expect(state!.round).toBe(1);
      const data = '{"source":"igs-captcha","type":"expired"}';
      await act(() => web()!.props.onMessage({ nativeEvent: { url: config!.pageUrl, data } }));
      await wait(15_000);
      expect(state!.round).toBe(2);
    });

    it('keeps the page when a pass arrives before the next try', async () => {
      await fail();
      await pass();
      await wait(60_000);
      expect(state!.round).toBe(0);
      expect(state!.token).toBe('a pass');
    });
  });
});
