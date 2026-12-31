import { fireEvent, render, screen } from '@testing-library/react-native';
import { learnSamples } from '@/features/learn';
import { strings } from '@/strings';
import { badgesOf } from '../model/badges';
import { sampleBadgeOutline } from '../model/samples';
import { BadgesView } from '../screens/BadgesScreen';

jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));

const words = strings.progress.badges;
const ids = (outline = sampleBadgeOutline(), best = 0) =>
  badgesOf(outline, best).earned.map((b) => b.id);

describe('badges', () => {
  it('are earned by whole chapters, lessons and the longest streak', () => {
    const { earned, next } = badgesOf(sampleBadgeOutline(), 31);
    const chapters = earned.filter((b) => b.kind === 'chapter');
    expect(chapters.map((b) => b.kind === 'chapter' && b.star)).toEqual([true, false]);
    expect(earned.map((b) => b.id)).toEqual(
      expect.arrayContaining(['lessons-1', 'streak-7', 'streak-30']),
    );
    expect(next.map((n) => n.badge.id)).toContain('streak-100');
    for (const { progress } of next) expect(progress).toBeLessThan(1);
  });

  it('count a lesson placed in two chapters once', () => {
    const outline = sampleBadgeOutline();
    const twice = { ...outline, books: [...outline.books, ...outline.books] };
    const lessons = (o: typeof outline) => ids(o).filter((id) => id.startsWith('lessons'));
    expect(lessons(twice)).toEqual(lessons(outline));
  });

  it('start with none', () => {
    expect(badgesOf({ ...learnSamples.sampleOutline(), books: [] }, 0)).toMatchObject({
      earned: [],
      next: [{ progress: 0 }, { progress: 0 }],
    });
  });
});

it('opens the certificate of a finished chapter, which a kid cannot send', async () => {
  const data = badgesOf(sampleBadgeOutline(), 0);
  await render(
    <BadgesView
      state={{ status: 'ready', data }}
      name="Omar"
      onRetry={jest.fn()}
      onBack={jest.fn()}
    />,
  );
  expect(screen.getByText(words.chapterStar)).toBeTruthy();
  await fireEvent.press(screen.getByTestId(`badge-${data.earned[0]!.id}`));
  expect(screen.getByText(strings.rewards.certificate.askParent)).toBeTruthy();
  expect(screen.queryByText(strings.rewards.certificate.share)).toBeNull();
});
