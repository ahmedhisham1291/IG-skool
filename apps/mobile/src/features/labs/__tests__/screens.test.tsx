import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { LabPage } from '../components/LabPage';
import { LabPanelView } from '../components/LabPanel';
import { useLabProgressStore } from '../hooks/useLabProgress';
import { labPage } from '../model/page';
import { LabView, type LabViewProps } from '../screens/LabScreen';

const words = strings.labs;
const html = labPage('y8-1-3-square-cube-roots') ?? '';

function props(over: Partial<LabViewProps> = {}): LabViewProps {
  return {
    html,
    status: 'ready',
    progress: null,
    onClose: jest.fn(),
    onRetry: jest.fn(),
    onProgress: jest.fn(),
    onLoaded: jest.fn(),
    onFailed: jest.fn(),
    ...over,
  };
}

const message = (data: string) => ({ nativeEvent: { data } });

describe('LabPage', () => {
  it('loads only the bundled page, with no file access, windows or storage', async () => {
    await render(
      <LabPage
        html={html}
        title="Lab"
        onProgress={jest.fn()}
        onLoaded={jest.fn()}
        onFailed={jest.fn()}
      />,
    );
    const web = screen.getByTestId('webview');
    expect(web.props.source.html).toContain('http-equiv="Content-Security-Policy"');
    expect(web.props.source.uri).toBeUndefined();
    expect(web.props.javaScriptEnabled).toBe(true);
    expect(web.props.allowFileAccess).toBe(false);
    expect(web.props.allowFileAccessFromFileURLs).toBe(false);
    expect(web.props.allowUniversalAccessFromFileURLs).toBe(false);
    expect(web.props.setSupportMultipleWindows).toBe(false);
    expect(web.props.javaScriptCanOpenWindowsAutomatically).toBe(false);
    expect(web.props.domStorageEnabled).toBe(false);
    expect(web.props.incognito).toBe(true);
    // Every URL reaches our check, so nothing is handed to the system's browser.
    expect(web.props.originWhitelist).toEqual(['*']);
    const allow = web.props.onShouldStartLoadWithRequest;
    expect(allow({ url: 'about:blank' })).toBe(true);
    expect(allow({ url: 'https://example.com' })).toBe(false);
    // Before the load has ended, a script cannot send the WebView to a page without the policy.
    expect(allow({ url: 'data:text/html,<script>1</script>' })).toBe(false);
    await act(() => web.props.onLoadEnd());
    expect(allow({ url: 'about:blank' })).toBe(false);
    expect(allow({ url: 'about:blank#top' })).toBe(true);
  });

  it('refuses a data page once the load has started, where the first load is not asked', async () => {
    await render(
      <LabPage
        html={html}
        title="Lab"
        onProgress={jest.fn()}
        onLoaded={jest.fn()}
        onFailed={jest.fn()}
      />,
    );
    const web = screen.getByTestId('webview');
    await act(() => web.props.onLoadStart());
    expect(web.props.onShouldStartLoadWithRequest({ url: 'data:text/html,x' })).toBe(false);
    expect(web.props.onShouldStartLoadWithRequest({ url: 'about:blank#top' })).toBe(true);
  });

  it('does not zoom, stretch or bounce on either platform', async () => {
    await render(
      <LabPage
        html={html}
        title="Lab"
        onProgress={jest.fn()}
        onLoaded={jest.fn()}
        onFailed={jest.fn()}
      />,
    );
    const web = screen.getByTestId('webview');
    expect(web.props.source.html).toContain('user-scalable=no');
    expect(web.props.source.html).toContain('touch-action:pan-x pan-y!important');
    // Android: no pinch zoom and no zoom buttons; no overscroll glow or stretch.
    expect(web.props.setBuiltInZoomControls).toBe(false);
    expect(web.props.setDisplayZoomControls).toBe(false);
    expect(web.props.overScrollMode).toBe('never');
    // iOS: no rubber band, and no back and forward swipe inside the page.
    expect(web.props.bounces).toBe(false);
    expect(web.props.allowsBackForwardNavigationGestures).toBe(false);
    // The device text size is left as it is.
    expect(web.props.textZoom).toBeUndefined();
  });

  it('reads only lab-progress messages', async () => {
    const onProgress = jest.fn();
    await render(
      <LabPage
        html={html}
        title="Lab"
        onProgress={onProgress}
        onLoaded={jest.fn()}
        onFailed={jest.fn()}
      />,
    );
    const web = screen.getByTestId('webview');
    web.props.onMessage(message('{"type":"navigate","url":"https://example.com"}'));
    web.props.onMessage(message('{"type":"lab-progress","done":9,"total":6}'));
    web.props.onMessage(message('not json'));
    expect(onProgress).not.toHaveBeenCalled();
    web.props.onMessage(message('{"type":"lab-progress","done":2,"total":6}'));
    expect(onProgress).toHaveBeenCalledWith({ done: 2, total: 6 });
  });

  it('reports a crash of the page', async () => {
    const onFailed = jest.fn();
    await render(
      <LabPage
        html={html}
        title="Lab"
        onProgress={jest.fn()}
        onLoaded={jest.fn()}
        onFailed={onFailed}
      />,
    );
    screen.getByTestId('webview').props.onRenderProcessGone();
    expect(onFailed).toHaveBeenCalled();
  });
});

describe('LabView', () => {
  it('shows the lab title and how far the kid got', async () => {
    await render(<LabView {...props({ progress: { done: 2, total: 6 } })} />);
    expect(screen.getByText('Square roots and cube roots lab')).toBeTruthy();
    expect(screen.getByTestId('lab-progress').props.children).toBe(words.progress(2, 6));
    expect(screen.getByTestId('webview')).toBeTruthy();
  });

  it('closes', async () => {
    const p = props();
    await render(<LabView {...p} />);
    expect(screen.getByText(words.notStarted)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.close }));
    expect(p.onClose).toHaveBeenCalled();
  });

  it('asks before leaving when Android back was pressed', async () => {
    const onStay = jest.fn();
    const p = props({ leaving: true, onStay });
    await render(<LabView {...p} />);
    expect(screen.getByText(words.leave.title)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.leave.stay }));
    expect(onStay).toHaveBeenCalled();
    expect(p.onClose).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: words.leave.confirm }));
    expect(p.onClose).toHaveBeenCalled();
  });

  it('covers the page while it loads', async () => {
    await render(<LabView {...props({ status: 'loading' })} />);
    expect(screen.getByLabelText(words.loading)).toBeTruthy();
  });

  it('offers Retry when the page stops', async () => {
    const p = props({ status: 'failed' });
    await render(<LabView {...p} />);
    expect(screen.queryByTestId('webview')).toBeNull();
    expect(screen.getByText(words.failed)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.errorState.retry }));
    expect(p.onRetry).toHaveBeenCalled();
  });

  it('says when the app does not carry the lab', async () => {
    const p = props({ html: null });
    await render(<LabView {...p} />);
    expect(screen.getByText(words.missing.title)).toBeTruthy();
    expect(screen.queryByTestId('webview')).toBeNull();
    expect(screen.queryByTestId('lab-progress')).toBeNull();
  });
});

describe('LabPanelView', () => {
  it('opens the lab and shows progress', async () => {
    const onOpen = jest.fn();
    const view = await render(<LabPanelView title="A lab" progress={null} onOpen={onOpen} />);
    expect(screen.getByText(words.notStarted)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.open }));
    expect(onOpen).toHaveBeenCalled();
    await view.rerender(
      <LabPanelView
        title="A lab"
        progress={{ done: 3, total: 6, finished: false }}
        onOpen={onOpen}
      />,
    );
    expect(screen.getByText(words.progress(3, 6))).toBeTruthy();
    expect(screen.getByRole('button', { name: words.openAgain })).toBeTruthy();
    await view.rerender(
      <LabPanelView
        title="A lab"
        progress={{ done: 6, total: 6, finished: true }}
        onOpen={onOpen}
      />,
    );
    expect(screen.getByText(words.finished)).toBeTruthy();
    expect(screen.getByRole('button', { name: words.playAgain })).toBeTruthy();
  });
});

describe('the session progress', () => {
  it('keeps the last report of each lab in memory', () => {
    const { report } = useLabProgressStore.getState();
    report('y8-a', { done: 1, total: 4 });
    report('y8-a', { done: 2, total: 4 });
    expect(useLabProgressStore.getState().bySlug['y8-a']).toEqual({ done: 2, total: 4 });
  });
});
