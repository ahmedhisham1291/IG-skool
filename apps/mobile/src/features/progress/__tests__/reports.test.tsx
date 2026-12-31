import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { progressGallery } from '../screens/gallery';
import { ReportsView } from '../screens/ReportsScreen';

const words = strings.progress.reports;
const show = (id: string) => render(<>{progressGallery.find((e) => e.id === id)!.render()}</>);

describe('exam reports', () => {
  it('lists the finished exams, for a parent with the name of the child', async () => {
    await show('exam-reports');
    expect(screen.getByText(words.hintFor('Omar'))).toBeTruthy();
    expect(screen.getAllByText(/^Exam, attempt/).length).toBeGreaterThan(1);
  });

  it('says what will be here while there is none', async () => {
    await show('exam-reports-empty');
    expect(screen.getByText(words.empty.title)).toBeTruthy();
  });

  it('opens a report', async () => {
    const onOpen = jest.fn();
    const row = {
      attempt_id: 'a1',
      kid_id: 'k',
      assessment_id: 'e',
      kind: 'exam' as const,
      assessment_title: 'Training 1',
      lesson_id: null,
      lesson_title: null,
      section_id: 's',
      subject_id: 'x',
      status: 'submitted' as const,
      attempt_number: 1,
      max_attempts: 2,
      started_at: '2026-12-31T12:00:00Z',
      deadline_at: null,
      submitted_at: '2026-12-31T12:40:00Z',
      score: 30,
      max_score: 40,
      percent: 75,
      counts_for_grade: true,
    };
    await render(
      <ReportsView
        state={{ status: 'ready', data: [row] }}
        hasMore={false}
        loadingMore={false}
        onMore={jest.fn()}
        onRetry={jest.fn()}
        onOpen={onOpen}
        onBack={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByText('Training 1'));
    expect(onOpen).toHaveBeenCalledWith('a1');
  });
});
