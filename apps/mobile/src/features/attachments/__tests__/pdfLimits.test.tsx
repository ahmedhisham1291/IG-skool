// A PDF the page cannot show ends in the error state with its retry, never in a skeleton for
// ever: the page answers "failed" above the page cap, and the viewer stops waiting after a time.
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import {
  MAX_PDF_PAGES,
  PDF_DRAW_LIMIT_MS,
  VIEWER_SCRIPT,
  parsePdfPageMessage,
} from '../model/pdfPage';
import { FileViewerView } from '../screens/FileViewerView';

/** Runs the page's own script against a stand-in pdf.js with `numPages` pages. */
async function pageAnswer(numPages: number) {
  const sent: string[] = [];
  const element = () => ({
    dataset: {},
    style: {},
    appendChild: () => undefined,
    remove: () => undefined,
  });
  const pdfjsLib = {
    getDocument: () => ({
      promise: Promise.resolve({
        numPages,
        getPage: async () => ({ getViewport: () => ({ width: 100, height: 140 }) }),
      }),
    }),
  };
  const page = {
    globalThis: { pdfjsLib },
    document: {
      getElementById: (id: string) =>
        id === 'file'
          ? { ...element(), textContent: 'JVBERi0x' }
          : { ...element(), clientWidth: 300 },
      createElement: element,
    },
    window: { ReactNativeWebView: { postMessage: (m: string) => sent.push(m) } },
    IntersectionObserver: class {
      observe() {}
    },
  };
  // The page's script reads these as globals; here they are the parameters of one function.
  const run = new Function(...Object.keys(page), VIEWER_SCRIPT);
  run(...Object.values(page));
  for (let i = 0; i < 50 && sent.length === 0; i += 1) await new Promise((r) => setTimeout(r, 0));
  return sent.map(parsePdfPageMessage);
}

describe('the page cap', () => {
  it('answers "failed" inside the page above the cap', async () => {
    await expect(pageAnswer(MAX_PDF_PAGES + 1)).resolves.toEqual([{ type: 'failed' }]);
  });

  it('shows a document at the cap and below it', async () => {
    await expect(pageAnswer(2)).resolves.toEqual([{ type: 'shown', pages: 2 }]);
  });
});

describe('the drawing time limit', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('ends a drawing that never answers in the error state, and retries', async () => {
    await render(
      <FileViewerView
        title="Worksheet"
        state={{ status: 'ready', data: { kind: 'pdf', base64: 'JVBERi0x' } }}
        onClose={jest.fn()}
        onRetry={jest.fn()}
      />,
    );
    expect(screen.getByTestId('pdf-view')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(PDF_DRAW_LIMIT_MS - 1);
    });
    expect(screen.queryByText(strings.attachments.openFailed)).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(screen.getByText(strings.attachments.openFailed)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.errorState.retry }));
    expect(screen.getByTestId('pdf-view')).toBeTruthy();
  });

  it('keeps a drawn PDF once the page answers', async () => {
    await render(
      <FileViewerView
        title="Worksheet"
        state={{ status: 'ready', data: { kind: 'pdf', base64: 'JVBERi0x' } }}
        onClose={jest.fn()}
        onRetry={jest.fn()}
      />,
    );
    await fireEvent(screen.getByTestId('pdf-view'), 'message', {
      nativeEvent: { data: '{"type":"shown","pages":2}' },
    });
    await act(async () => {
      jest.advanceTimersByTime(PDF_DRAW_LIMIT_MS * 2);
    });
    expect(screen.queryByText(strings.attachments.openFailed)).toBeNull();
    expect(screen.getByText('2 pages')).toBeTruthy();
  });
});
