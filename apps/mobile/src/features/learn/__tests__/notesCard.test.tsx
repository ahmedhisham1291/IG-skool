// A revision card (docs/adr/0112): Remember in a formula box, Watch out as a warning card, the rest
// as plain notes; other notes draw as before. The rule is cardParts() of packages/shared.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Text } from 'react-native';
import { strings } from '@/strings';
import { MistakesPanel, NotesPanel } from '../components/LessonPanels';
import type { LessonDetail } from '../model/lesson';
import { sampleCardLesson, sampleRecapCardLesson } from '../model/samples';
import { LessonView } from '../screens/LessonScreen';

const LESSON = '50000000-0000-4000-8000-000000000001';

function wrap(node: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}

/** The notes tab of the lesson page, as LessonScreen shows it. */
function notesTab(data: LessonDetail) {
  return wrap(
    <LessonView
      state={{ status: 'ready', data }}
      stats={null}
      video={<Text>video</Text>}
      tab="notes"
      onTab={jest.fn()}
      onBack={jest.fn()}
      onRetry={jest.fn()}
      onStartQuiz={jest.fn()}
      freshQuiz={false}
      onOpenLesson={jest.fn()}
    />,
  );
}

describe('the revision card', () => {
  it('draws Remember as a formula box and Watch out as a warning card, labelled', async () => {
    await wrap(<NotesPanel lessonId={LESSON} kind="lesson" notes={sampleCardLesson.notesMd} />);
    expect(screen.getByTestId('notes-formula')).toBeTruthy();
    expect(screen.getByLabelText(strings.learn.notesCard.formula('Remember'))).toBeTruthy();
    expect(screen.getByTestId('notes-watch-out')).toBeTruthy();
    expect(screen.getByLabelText(strings.learn.notesCard.watchOut)).toBeTruthy();
    expect(screen.getByText('Remember')).toBeTruthy();
    expect(screen.getByText('Watch out')).toBeTruthy();
  });

  it('leaves notes that are not a card as they were', async () => {
    await wrap(<NotesPanel lessonId={LESSON} kind="lesson" notes={'## Steps\n\nAdd the parts.'} />);
    expect(screen.queryByTestId('notes-formula')).toBeNull();
    expect(screen.queryByTestId('notes-watch-out')).toBeNull();
    expect(screen.getByTestId('lesson-notes')).toBeTruthy();
  });

  it("draws a recap's Remember plain, also with no Key formulas (D-31)", async () => {
    await wrap(<NotesPanel lessonId={LESSON} kind="recap" notes={sampleRecapCardLesson.notesMd} />);
    expect(screen.queryByTestId('notes-formula')).toBeNull();
    expect(screen.getByText('Remember')).toBeTruthy();
    expect(screen.getByTestId('notes-watch-out')).toBeTruthy();
  });

  it("the lesson page passes a recap's kind to its notes", async () => {
    await notesTab(sampleRecapCardLesson);
    expect(screen.getByTestId('notes-watch-out')).toBeTruthy();
    expect(screen.queryByTestId('notes-formula')).toBeNull();
  });

  it("the lesson page passes a lesson's kind to its notes", async () => {
    await notesTab({ ...sampleRecapCardLesson, kind: 'lesson' });
    expect(screen.getByTestId('notes-formula')).toBeTruthy();
  });

  it('shows the common mistakes field: the wrong way, why, and the right way', async () => {
    await wrap(
      <MistakesPanel
        mistakes={[
          { wrong_md: 'Square the diameter', why_md: 'The formula uses r', right_md: 'Halve it' },
        ]}
      />,
    );
    expect(screen.getByTestId('lesson-mistakes')).toBeTruthy();
    expect(screen.getByText(strings.learn.mistakes.wrong)).toBeTruthy();
    expect(screen.getByText(strings.learn.mistakes.why)).toBeTruthy();
    expect(screen.getByText(strings.learn.mistakes.right)).toBeTruthy();
  });
});
