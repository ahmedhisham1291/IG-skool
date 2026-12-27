import { act, render, screen } from '@testing-library/react-native';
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
});
