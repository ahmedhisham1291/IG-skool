// The Learn page as books and chapters (docs/adr/0112): everything collapsed at first, a chevron
// opens a book or a chapter in place, a chapter's title enters it, recaps sit below their lessons
// and never lead the Continue card, the chapter lab lists every lab of the chapter once.
import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import {
  OPEN_KEYS_MAX,
  bookKey,
  chapterKey,
  parseOpenState,
  serializeOpenState,
  toggled,
} from '@/lib/openParts';
import '@/slots';
import { buildOutline, findSection } from '../model/outline';
import {
  sampleChapterOutline,
  sampleId,
  sampleComingSoonChapter,
  sampleLessonRows,
  sampleSectionRows,
  sampleSubjectRows,
} from '../model/samples';
import { ChapterLabView } from '../screens/ChapterLabScreen';
import { LearnView } from '../screens/LearnScreen';
import { SectionView } from '../screens/SectionScreen';

const words = strings.learn;
const BOOK = bookKey(sampleId(1), 0);
const NUMBER = chapterKey(sampleId(10));

let mockWindow = { width: 390, height: 844, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => mockWindow,
}));

describe('open state', () => {
  it('starts closed, toggles, and survives a round trip through the device store', () => {
    expect(parseOpenState(null)).toEqual({});
    const one = toggled({}, BOOK);
    expect(one).toEqual({ [BOOK]: true });
    expect(toggled(one, BOOK)).toEqual({});
    expect(parseOpenState(serializeOpenState(toggled(one, NUMBER)))).toEqual({
      [BOOK]: true,
      [NUMBER]: true,
    });
  });

  it('reads anything unexpected as all closed, and keeps a bounded number of keys', () => {
    expect(parseOpenState('not json')).toEqual({});
    expect(parseOpenState('{"b:x": true}')).toEqual({});
    expect(parseOpenState('["<script>", 3, "c:ok"]')).toEqual({ 'c:ok': true });
    const many = JSON.stringify(Array.from({ length: OPEN_KEYS_MAX + 50 }, (_, i) => `c:${i}`));
    expect(Object.keys(parseOpenState(many))).toHaveLength(OPEN_KEYS_MAX);
  });

  it("keeps a book open whatever its title: a bracket, a full stop, an apostrophe, a letter like 'É'", async () => {
    const title = "Learner 8 (2nd ed.) Élan's";
    const outline = sampleChapterOutline();
    const books = outline.books.map((b) => ({ ...b, title }));
    const onToggle = jest.fn();
    await render(
      <LearnView
        title="Learn"
        state={{ status: 'ready', data: { ...outline, books } }}
        onRetry={jest.fn()}
        onOpenLesson={jest.fn()}
        onOpenSection={jest.fn()}
        onToggle={onToggle}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: strings.kit.disclosure.expand(title) }),
    );
    const key: unknown = onToggle.mock.calls[0]?.[0];
    if (typeof key !== 'string') throw new Error('no toggle');
    expect(parseOpenState(serializeOpenState(toggled({}, key)))).toEqual({ [key]: true });
  });

  it('drops a book key of an earlier version, which held the title, and keeps its chapters', () => {
    const earlier = JSON.stringify([`b:${sampleId(1)}:Learner 8`, NUMBER]);
    expect(parseOpenState(earlier)).toEqual({ [NUMBER]: true });
  });
});

describe('chapters', () => {
  it('lists a recap item after its lessons, never in the Continue card', () => {
    const outline = sampleChapterOutline();
    const number = findSection(outline, sampleId(10));
    expect(number?.lessons.at(-1)).toMatchObject({ kind: 'recap', coversCount: 6 });
    expect(number?.lessons[0]).toMatchObject({ kind: 'lesson', recapId: sampleId(106) });
    expect(outline.next?.lessonId).not.toBe(sampleId(106));
  });

  it('takes the labs of a chapter from the server, those of hidden lessons included', () => {
    const number = findSection(sampleChapterOutline(), sampleId(10));
    expect(number?.labs.map((l) => l.title)).toEqual([
      'Fractions and decimals',
      'A lesson still hidden',
      'Standard form',
    ]);
    expect(number?.lessons.map((l) => l.title)).not.toContain('A lesson still hidden');
  });

  it('falls back to the lessons shown, never the recap, for an answer without that list', () => {
    const outline = buildOutline({
      subjects: sampleSubjectRows,
      sections: sampleSectionRows,
      lessons: sampleLessonRows.map((l) =>
        l.lesson_id === sampleId(103) ? { ...l, kind: 'recap' as const } : l,
      ),
      open: true,
      labs: new Map([
        [sampleId(102), 'y8-1-4-indices'],
        [sampleId(103), 'y8-1-3-square-cube-roots'],
      ]),
    });
    expect(findSection(outline, sampleId(10))?.labs.map((l) => l.slug)).toEqual(['y8-1-4-indices']);
  });
});

async function renderLearn(openParts = {}, more: Partial<Parameters<typeof LearnView>[0]> = {}) {
  const props = {
    title: 'Learn',
    state: { status: 'ready' as const, data: sampleChapterOutline() },
    onRetry: jest.fn(),
    onOpenLesson: jest.fn(),
    onOpenSection: jest.fn(),
    onOpenChapterLab: jest.fn(),
    onOpenUnitTest: jest.fn(),
    onToggle: jest.fn(),
    openParts,
    ...more,
  };
  await render(<LearnView {...props} />);
  return { props };
}

describe.each([
  ['phone', 390],
  ['tablet', 1024],
])('the Learn page on a %s', (_name, width) => {
  beforeEach(() => {
    mockWindow = { width, height: 900, scale: 2, fontScale: 1 };
  });

  it('starts with every book collapsed and says so', async () => {
    const { props } = await renderLearn();
    const toggle = await screen.findByRole('button', {
      name: strings.kit.disclosure.expand('Learner 8'),
    });
    expect(toggle.props.accessibilityState).toMatchObject({ expanded: false });
    expect(screen.queryByText(words.chapter(1, 'Number'))).toBeNull();
    await fireEvent.press(toggle);
    expect(props.onToggle).toHaveBeenCalledWith(BOOK);
  });

  it('shows the chapters of an open book, "Chapter 1: Number", collapsed', async () => {
    const { props } = await renderLearn({ [BOOK]: true });
    expect(await screen.findByText(words.chapter(1, 'Number'))).toBeTruthy();
    expect(screen.queryByTestId(`recap-${sampleId(106)}`)).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', {
        name: strings.kit.disclosure.expand(words.chapter(1, 'Number')),
      }),
    );
    expect(props.onToggle).toHaveBeenCalledWith(NUMBER);
    await fireEvent.press(
      screen.getByRole('button', {
        name: strings.kit.disclosure.enter(`${words.chapter(1, 'Number')}, ${words.important}`),
      }),
    );
    expect(props.onOpenSection).toHaveBeenCalledWith(sampleId(10));
  });

  it('shows an open chapter: lessons, the recap, the chapter lab and the chapter exam', async () => {
    const { props } = await renderLearn({ [BOOK]: true, [NUMBER]: true });
    expect(await screen.findByTestId(`recap-${sampleId(106)}`)).toBeTruthy();
    expect(screen.getByText(words.recap.covers(6))).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`chapter-lab-${sampleId(10)}`));
    expect(props.onOpenChapterLab).toHaveBeenCalledWith(sampleId(10));
    expect(screen.getByText(words.unitTest.heading)).toBeTruthy();
  });
});

describe('a chapter whose lessons are all coming soon (docs/adr/0182)', () => {
  const renderSection = async (labs: boolean) => {
    const open = { lesson: jest.fn(), lab: jest.fn(), exam: jest.fn() };
    await render(
      <SectionView
        state={{ status: 'ready', data: sampleComingSoonChapter(labs) }}
        onBack={jest.fn()}
        onRetry={jest.fn()}
        onOpenLesson={open.lesson}
        onOpenUnitTest={open.exam}
        onOpenChapterLab={open.lab}
      />,
    );
    return open;
  };

  it('lists them closed, and opens its chapter lab', async () => {
    const open = await renderSection(true);
    await fireEvent.press(screen.getByText('Tree diagrams'));
    expect(open.lesson).not.toHaveBeenCalled();
    expect(screen.getByLabelText(`2. Tree diagrams, ${words.lesson.comingSoon}`)).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`chapter-lab-${sampleId(14)}`));
    expect(open.lab).toHaveBeenCalledWith(sampleId(14));
  });

  it('always has a chapter lab and a chapter exam, coming soon when there is none', async () => {
    const open = await renderSection(false);
    const soon = words.lesson.comingSoon;
    await fireEvent.press(screen.getByLabelText(`${words.chapterLab.title}, ${soon}`));
    await fireEvent.press(screen.getByLabelText(`${words.unitTest.heading}, ${soon}`));
    expect(open.lab).not.toHaveBeenCalled();
    expect(open.exam).not.toHaveBeenCalled();
  });
});

describe('the chapter lab', () => {
  it('shows every lab once, numbered, with its title written one time', async () => {
    const number = findSection(sampleChapterOutline(), sampleId(10));
    await render(
      <ChapterLabView
        state={{ status: 'ready', data: number }}
        onBack={jest.fn()}
        onRetry={jest.fn()}
        sample="ready"
      />,
    );
    for (const lab of number?.labs ?? []) expect(screen.getAllByText(lab.title)).toHaveLength(1);
    const words = strings.labs;
    expect(
      screen.getByRole('button', { name: `1. Fractions and decimals, ${words.progress(3, 8)}` }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: `3. Standard form, ${words.notStarted}` }),
    ).toBeTruthy();
    expect(screen.queryByText(words.panelBody)).toBeNull();
  });

  it('lists only the labs the app carries', async () => {
    const number = findSection(sampleChapterOutline(), sampleId(10));
    await render(
      <ChapterLabView
        state={{ status: 'ready', data: number }}
        onBack={jest.fn()}
        onRetry={jest.fn()}
        carries={(slug) => slug === 'y8-1-4-indices'}
        sample="ready"
      />,
    );
    expect(screen.getByText('Standard form')).toBeTruthy();
    expect(screen.queryByText('Fractions and decimals')).toBeNull();
  });

  it('says so when the chapter has no lesson lab yet', async () => {
    const number = findSection(sampleChapterOutline(), sampleId(11));
    await render(
      <ChapterLabView
        state={{ status: 'ready', data: number }}
        onBack={jest.fn()}
        onRetry={jest.fn()}
        carries={() => true}
      />,
    );
    expect(screen.getByText(words.chapterLab.empty.title)).toBeTruthy();
  });
});
