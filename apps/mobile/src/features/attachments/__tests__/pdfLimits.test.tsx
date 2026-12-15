// A PDF the page cannot show ends in the error state with its retry, never in a skeleton for
// ever: the page answers "failed" above the page cap, and the viewer stops waiting after a time.
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import {
  MAX_PDF_PAGES,
  PDF_DRAW_LIMIT_MS,
  PDF_TOTAL_LIMIT_MS,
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
  for (let i = 0; i < 200 && !sent.some((m) => !m.includes('progress')); i += 1)
    await new Promise((r) => setTimeout(r, 0));
  return sent.map(parsePdfPageMessage);
}

describe('the page cap', () => {
  it('answers "failed" inside the page above the cap', async () => {
    await expect(pageAnswer(MAX_PDF_PAGES + 1)).resolves.toEqual([{ type: 'failed' }]);
  });

  it('shows a document below the cap, saying first that it was read', async () => {
    await expect(pageAnswer(2)).resolves.toEqual([
      { type: 'progress', pages: 0 },
      { type: 'shown', pages: 2 },
    ]);
  });

  it('says how far it got while it reads a long document', async () => {
    await expect(pageAnswer(60)).resolves.toEqual([
      { type: 'progress', pages: 0 },
      { type: 'progress', pages: 25 },
      { type: 'progress', pages: 50 },
      { type: 'shown', pages: 60 },
    ]);
  });
});

describe('progress messages', () => {
  it('are read only in their exact shape and range', () => {
    expect(parsePdfPageMessage('{"type":"progress","pages":25}')).toEqual({
      type: 'progress',
      pages: 25,
    });
    expect(parsePdfPageMessage('{"type":"progress","pages":0}')).toEqual({
      type: 'progress',
      pages: 0,
    });
    for (const data of [
      '{"type":"progress"}',
      '{"type":"progress","pages":-1}',
      '{"type":"progress","pages":2.5}',
      '{"type":"progress","pages":"25"}',
      `{"type":"progress","pages":${MAX_PDF_PAGES + 1}}`,
      `{"type":"progress","pages":25,"pad":"${'x'.repeat(40)}"}`,
    ]) {
      expect(parsePdfPageMessage(data)).toBeNull();
    }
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

  it('waits longer after each retry, so a slow file opens in the end', async () => {
    await render(
      <FileViewerView
        title="Worksheet"
        state={{ status: 'ready', data: { kind: 'pdf', base64: 'JVBERi0x' } }}
        onClose={jest.fn()}
        onRetry={jest.fn()}
      />,
    );
    await act(async () => {
      jest.advanceTimersByTime(PDF_DRAW_LIMIT_MS);
    });
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.errorState.retry }));
    await act(async () => {
      jest.advanceTimersByTime(PDF_DRAW_LIMIT_MS * 2 - 1);
    });
    expect(screen.queryByText(strings.attachments.openFailed)).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(screen.getByText(strings.attachments.openFailed)).toBeTruthy();
  });

  it('starts the wait again on every progress message from the page', async () => {
    await render(
      <FileViewerView
        title="Worksheet"
        state={{ status: 'ready', data: { kind: 'pdf', base64: 'JVBERi0x' } }}
        onClose={jest.fn()}
        onRetry={jest.fn()}
      />,
    );
    for (const pages of [0, 25, 50]) {
      await act(async () => {
        jest.advanceTimersByTime(PDF_DRAW_LIMIT_MS - 1);
      });
      await fireEvent(screen.getByTestId('pdf-view'), 'message', {
        nativeEvent: { data: `{"type":"progress","pages":${pages}}` },
      });
    }
    expect(screen.queryByText(strings.attachments.openFailed)).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(PDF_DRAW_LIMIT_MS);
    });
    expect(screen.getByText(strings.attachments.openFailed)).toBeTruthy();
  });

  it('stops waiting after the whole limit, even with progress just under the wait', async () => {
    await render(
      <FileViewerView
        title="Worksheet"
        state={{ status: 'ready', data: { kind: 'pdf', base64: 'JVBERi0x' } }}
        onClose={jest.fn()}
        onRetry={jest.fn()}
      />,
    );
    let waited = 0;
    while (waited + PDF_DRAW_LIMIT_MS - 1 < PDF_TOTAL_LIMIT_MS) {
      await act(async () => {
        jest.advanceTimersByTime(PDF_DRAW_LIMIT_MS - 1);
      });
      waited += PDF_DRAW_LIMIT_MS - 1;
      await fireEvent(screen.getByTestId('pdf-view'), 'message', {
        nativeEvent: { data: '{"type":"progress","pages":25}' },
      });
    }
    expect(screen.queryByText(strings.attachments.openFailed)).toBeNull();
    await act(async () => {
      jest.advanceTimersByTime(PDF_TOTAL_LIMIT_MS - waited);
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
