import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { NotesPanel } from '../components/LessonPanels';

const mockFetch = jest.fn();
jest.mock('@/lib/functions', () => ({
  callFunction: (...args: unknown[]) => mockFetch(...args),
}));

const NAME = '5b000000-0000-4000-8000-000000000001.png';
const LESSON = '50000000-0000-4000-8000-000000000001';

function wrap(node: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}

beforeEach(() => mockFetch.mockReset());

describe('notes with pictures', () => {
  it('asks image-url for the lesson and shows the picture', async () => {
    mockFetch.mockResolvedValue({
      images: [{ ref: NAME, url: 'https://storage.test/a.png' }],
      expires_at: '2099-01-01T00:00:00.000Z',
    });
    await wrap(
      <NotesPanel
        lessonId={LESSON}
        kind="lesson"
        notes={`Look:\n\n![A triangle](lesson-image:${NAME})`}
      />,
    );
    await waitFor(() => expect(screen.getByLabelText('Picture: A triangle')).toBeTruthy());
    expect(mockFetch).toHaveBeenCalledWith(
      'image-url',
      { kind: 'lesson', lesson_id: LESSON },
      expect.anything(),
    );
  });

  it('asks for nothing when the notes have no picture of ours', async () => {
    await wrap(
      <NotesPanel lessonId={LESSON} kind="lesson" notes="![x](https://example.org/x.png)" />,
    );
    expect(screen.getByTestId('lesson-notes')).toBeTruthy();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('offers a retry when no link can be had', async () => {
    mockFetch.mockRejectedValue(new Error('offline'));
    await wrap(
      <NotesPanel lessonId={LESSON} kind="lesson" notes={`![A triangle](lesson-image:${NAME})`} />,
    );
    await waitFor(() => expect(screen.getByText('This picture did not load.')).toBeTruthy());
  });
});
