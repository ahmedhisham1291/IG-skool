import { render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { TimeSpent } from '../components/TimeSpent';
import { formatSpent, timeSpentText } from '../model/timeSpent';

const words = strings.family.timeSpent;

describe('time spent', () => {
  it('rounds down and reads as hours and minutes', () => {
    expect(formatSpent(59)).toBe(words.lessThanMinute);
    expect(formatSpent(119)).toBe('1 min');
    expect(formatSpent(3_600)).toBe('1 h');
    expect(formatSpent(4_260)).toBe('1 h 11 min');
  });

  it('says what the total is made of, and that quizzes are not timed', () => {
    expect(timeSpentText({ video_s: 4_260, exam_s: 1_470, exams: 2 })).toEqual({
      total: '1 h 35 min',
      detail: 'Video 1 h 11 min, 2 exams 24 min. Quizzes are not timed.',
    });
    expect(timeSpentText({ video_s: 600, exam_s: 0, exams: 0 }).detail).toBe(
      'Video 10 min. Quizzes are not timed.',
    );
    expect(timeSpentText({ video_s: 0, exam_s: 0, exams: 0 })).toEqual({
      total: words.none,
      detail: null,
    });
  });

  it('shows its loading and failed states', async () => {
    const { rerender } = await render(<TimeSpent state={{ status: 'loading' }} />);
    expect(screen.getByLabelText(strings.kit.loading)).toBeTruthy();
    await rerender(
      <TimeSpent state={{ status: 'error', message: 'x', offline: false, retrying: false }} />,
    );
    expect(screen.getByText(words.failed)).toBeTruthy();
    await rerender(
      <TimeSpent state={{ status: 'ready', data: { video_s: 4_260, exam_s: 0, exams: 0 } }} />,
    );
    expect(screen.getByTestId('time-spent')).toBeTruthy();
  });
});
