// Every lesson of the map shown (docs/adr/0117): a lesson with nothing in it yet is a quiet
// "Coming soon" row, never the Continue card's target, never counted; chapters and books read
// "done of ready, ready of planned"; the lesson opens to a calm page with one way on.
import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { bookKey, chapterKey } from '@/lib/openParts';
import { countsLine, countsProgress, sectionCounts, sumCounts } from '../model/chapter';
import { isComingSoon } from '../model/lesson';
import { findLesson, findSection } from '../model/outline';
import {
  SAMPLE_SOON,
  sampleId,
  sampleSoonLesson,
  sampleSoonLessonNoRecap,
  sampleLabsOnly,
  sampleSoonOutline,
} from '../model/samples';
import { countsText } from '../components/OutlineRows';
import { VideoComing } from '../components/VideoComing';
import { LearnView } from '../screens/LearnScreen';
import { LessonView } from '../screens/LessonScreen';

const words = strings.learn;
const noop = () => undefined;

let mockWindow = { width: 390, height: 844, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => mockWindow,
}));

describe('counts', () => {
  it('reads done of all while every lesson is ready', () => {
    expect(countsLine({ done: 2, ready: 5, planned: 5 })).toEqual({
      kind: 'done',
      done: 2,
      total: 5,
    });
    expect(countsText({ done: 2, ready: 5, planned: 5 })).toBe('2 of 5 lessons done');
  });
  it('adds how many are ready while some are coming soon, and never lowers the share', () => {
    const c = { done: 3, ready: 4, planned: 6 };
    expect(countsText(c)).toBe('3 of 4 done, 4 of 6 ready');
    expect(countsProgress(c)).toBe(0.75);
  });
  it('says coming soon, with no arc, while none is ready', () => {
    expect(countsText({ done: 0, ready: 0, planned: 1 })).toBe('Coming soon: 1 lesson');
    expect(countsText({ done: 0, ready: 0, planned: 15 })).toBe('Coming soon: 15 lessons');
    expect(countsProgress({ done: 0, ready: 0, planned: 15 })).toBeNull();
    // Recap items only: no "0 of 0 lessons done" (docs/adr/0137).
    expect(countsText({ done: 0, ready: 0, planned: 0 })).toBe('Recap videos');
  });
  it('says how many labs a chapter with no lesson yet has, and only then (docs/adr/0177)', () => {
    const labs = sectionCounts(sampleLabsOnly());
    expect(countsText(labs)).toBe('2 labs, lessons coming soon');
    expect(countsText({ ...labs, labs: 1 })).toBe('1 lab, lessons coming soon');
    expect(countsProgress(labs)).toBeNull();
    // Beside a chapter with lessons, the book counts the lessons.
    expect(countsText(sumCounts([labs, { done: 2, ready: 5, planned: 5 }]))).toBe(
      '2 of 5 lessons done',
    );
  });
  it('adds a book up from its chapters', () => {
    const outline = sampleSoonOutline();
    const sections = outline.subjects[0]!.sections;
    expect(sumCounts(sections.map(sectionCounts))).toEqual({
      done: 4,
      ready: 6,
      planned: 11,
      labs: 0,
    });
  });
});

describe('the outline', () => {
  it('marks the empty lessons, plans them in their chapter and keeps the server counts', () => {
    const outline = sampleSoonOutline();
    const number = findSection(outline, sampleId(10))!;
    expect(number.lessons.filter((l) => l.comingSoon).map((l) => l.id)).toEqual(
      SAMPLE_SOON.slice(0, 2),
    );
    expect(sectionCounts(number)).toMatchObject({ done: 3, ready: 4, planned: 6 });
    const geometry = findSection(outline, sampleId(12))!;
    expect(geometry.lessons).toHaveLength(2);
    expect(sectionCounts(geometry)).toMatchObject({ done: 0, ready: 0, planned: 2 });
  });
  it('never leads the Continue card to a lesson coming soon', () => {
    const outline = sampleSoonOutline();
    expect(outline.next?.lessonId).toBe(sampleId(103));
    expect(SAMPLE_SOON).not.toContain(outline.next?.lessonId);
  });
  it('treats a lesson the server did not describe as ready, as before', () => {
    const lesson = findLesson(sampleSoonOutline(), sampleId(100))!.lesson;
    expect(lesson.comingSoon).toBe(false);
  });
});

describe('the Learn page', () => {
  it('shows every chapter, with its counts, and quiet rows for the lessons coming soon', async () => {
    await render(
      <LearnView
        title="Hi"
        state={{ status: 'ready', data: sampleSoonOutline() }}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenSection={noop}
        openParts={{
          [bookKey(sampleId(1), 0)]: true,
          [chapterKey(sampleId(10))]: true,
          [chapterKey(sampleId(12))]: true,
        }}
      />,
    );
    expect(screen.getByText('3 of 4 done, 4 of 6 ready')).toBeTruthy();
    expect(screen.getByText('Coming soon: 2 lessons')).toBeTruthy();
    expect(screen.getByText('4 of 6 done, 6 of 11 ready')).toBeTruthy();
    const row = screen.getByLabelText(`5. Upper and lower bounds, ${words.lesson.comingSoon}`);
    expect(row).toBeTruthy();
    expect(screen.getAllByText(words.lesson.comingSoon).length).toBe(4);
  });
  it('opens a lesson coming soon like any other', async () => {
    const open = jest.fn();
    await render(
      <LearnView
        title="Hi"
        state={{ status: 'ready', data: sampleSoonOutline() }}
        onRetry={noop}
        onOpenLesson={open}
        onOpenSection={noop}
        openParts={{ [bookKey(sampleId(1), 0)]: true, [chapterKey(sampleId(12))]: true }}
      />,
    );
    await fireEvent.press(
      screen.getByLabelText(`1. Angles and parallel lines, ${words.lesson.comingSoon}`),
    );
    expect(open).toHaveBeenCalledWith(sampleId(120));
  });
});

describe('a lesson coming soon', () => {
  it('is one the server says has nothing to complete and that has nothing else to show', () => {
    expect(isComingSoon(sampleSoonLesson, { lab: false })).toBe(true);
    expect(isComingSoon(sampleSoonLesson, { lab: true })).toBe(false);
    expect(isComingSoon({ ...sampleSoonLesson, notesMd: '## Remember' }, { lab: false })).toBe(
      false,
    );
    expect(isComingSoon({ ...sampleSoonLesson, completable: true }, { lab: false })).toBe(false);
    expect(isComingSoon({ ...sampleSoonLesson, kind: 'recap' }, { lab: false })).toBe(false);
  });

  async function view(data = sampleSoonLesson, onBack = noop) {
    await render(
      <LessonView
        state={{ status: 'ready', data }}
        stats={null}
        video={<VideoComing recap={data.recap} onOpenRecap={noop} soon />}
        tab="notes"
        onTab={noop}
        onBack={onBack}
        onRetry={noop}
        onStartQuiz={noop}
        freshQuiz={false}
        onOpenLesson={noop}
      />,
    );
  }

  it('opens to a calm page: no tabs, no steps, the recap as the one way on', async () => {
    await view();
    expect(screen.getAllByText(words.comingSoon.title).length).toBeGreaterThan(0);
    expect(screen.getByText(words.comingSoon.bodyRecap)).toBeTruthy();
    expect(screen.getByLabelText(`${words.videoComing.watchRecap}: Recap: Number`)).toBeTruthy();
    expect(screen.queryByText(words.comingSoon.back)).toBeNull();
    expect(screen.queryByText(words.tabs.notes)).toBeNull();
    expect(screen.queryByTestId('completion-steps')).toBeNull();
  });

  it('without a recap, leads back to the chapter', async () => {
    const back = jest.fn();
    await view(sampleSoonLessonNoRecap, back);
    await fireEvent.press(screen.getByText(words.comingSoon.back));
    expect(back).toHaveBeenCalled();
  });
});
