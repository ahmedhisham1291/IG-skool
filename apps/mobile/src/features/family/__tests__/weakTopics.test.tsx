import type { LessonMistakesRow, LessonProgressRow } from '@ig-skool/shared';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { mistakeChaptersSample } from '@/features/practice';
import { WeakTopicsView } from '../components/WeakTopics';
import { MAX_TOPICS, weakTopics } from '../model/weak';
import { KidMistakesView } from '../screens/KidMistakesScreen';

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
  const onAll = jest.fn();
  const view = { name: 'Laila', onOpen, onAll };
  await render(<WeakTopicsView {...view} topics={topics} waiting={5} />);
  await fireEvent.press(screen.getByText('Lesson a'));
  expect(onOpen).toHaveBeenCalledWith('section of a');
  expect(screen.getByText(words.mistakes(2))).toBeTruthy();
  await fireEvent.press(screen.getByText(strings.family.kid.mistakes.row));
  expect(onAll).toHaveBeenCalled();
  expect(screen.getByText(strings.practice.waiting(5))).toBeTruthy();
  await screen.rerender(<WeakTopicsView {...view} topics={[]} waiting={0} />);
  expect(screen.queryByTestId('weak-topics')).toBeNull();
});

it('shows the parent the same chapters the child chooses from', async () => {
  const onOpen = jest.fn();
  const view = { name: 'Laila', onRetry: jest.fn(), onOpen, onBack: jest.fn() };
  const ready = { status: 'ready', data: mistakeChaptersSample } as const;
  await render(<KidMistakesView {...view} state={{ ...ready, data: [...ready.data] }} />);
  expect(screen.getByText(strings.family.kid.mistakes.intro('Laila'))).toBeTruthy();
  expect(screen.getByText(strings.practice.waiting(12))).toBeTruthy();
  await fireEvent.press(screen.getByText(strings.learn.chapter(1, 'Integers')));
  expect(onOpen).toHaveBeenCalledWith(mistakeChaptersSample[1]!.section_id);
  await screen.rerender(<KidMistakesView {...view} state={{ status: 'ready', data: [] }} />);
  expect(screen.getByText(strings.family.kid.mistakes.empty.body('Laila'))).toBeTruthy();
});
