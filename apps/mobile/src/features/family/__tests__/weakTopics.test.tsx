import type { LessonMistakesRow, LessonProgressRow } from '@ig-skool/shared';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { WeakTopicsView } from '../components/WeakTopics';
import { MAX_TOPICS, weakTopics } from '../model/weak';

const words = strings.family.kid.weak;
const missed = (id: string, mistakes: number): LessonMistakesRow => ({
  lesson_id: id,
  lesson_title: `Lesson ${id}`,
  mistakes,
});
const lesson = (id: string) =>
  ({ lesson_id: id, section_id: `section of ${id}` }) as LessonProgressRow;

it('names the lessons with the most mistakes, and only those the parent can open', () => {
  const rows = [missed('a', 1), missed('b', 4), missed('gone', 9), missed('c', 2), missed('d', 1)];
  const topics = weakTopics(rows, ['a', 'b', 'c', 'd'].map(lesson));
  expect(topics.map((t) => t.lessonId)).toEqual(['b', 'c', 'a']);
  expect(topics).toHaveLength(MAX_TOPICS);
  expect(topics[0]?.sectionId).toBe('section of b');
});

it('opens the chapter, and is not there without a mistake', async () => {
  const onOpen = jest.fn();
  const topics = weakTopics([missed('a', 2)], [lesson('a')]);
  await render(<WeakTopicsView name="Laila" topics={topics} onOpen={onOpen} />);
  await fireEvent.press(screen.getByText('Lesson a'));
  expect(onOpen).toHaveBeenCalledWith('section of a');
  expect(screen.getByText(words.mistakes(2))).toBeTruthy();
  await screen.rerender(<WeakTopicsView name="Laila" topics={[]} onOpen={onOpen} />);
  expect(screen.queryByTestId('weak-topics')).toBeNull();
});
