import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import type { Outline } from '../model/outline';
import { sampleOutline } from '../model/samples';
import { findLessons, MAX_HITS, plainWords } from '../model/search';
import { SearchView } from '../screens/SearchScreen';

const words = strings.learn.search;
const base = sampleOutline();
const section = base.books[0]!.sections[0]!;
const lesson = section.lessons[0]!;

/** An outline of one chapter with these lesson titles. */
function outline(chapter: string, titles: string[]): Outline {
  const lessons = titles.map((title, i) => ({ ...lesson, id: `l${i}`, title }));
  return {
    ...base,
    books: [{ ...base.books[0]!, sections: [{ ...section, title: chapter, lessons }] }],
  };
}
const found = (o: Outline, typed: string) => findLessons(o, typed).map((h) => h.lesson.title);

describe('findLessons', () => {
  const o = outline('Fractions', ['Adding mixed numbers', 'Area of a circle', 'Parts of a circle']);

  it('fits each typed word to the beginning of a word, best first', () => {
    expect(found(o, 'circ')).toEqual(['Area of a circle', 'Parts of a circle']);
    expect(found(o, 'PARTS, of')).toEqual(['Parts of a circle']);
    expect(found(o, 'circle area')).toEqual(['Area of a circle']);
    expect(found(o, 'ircle')).toEqual([]);
  });

  it('finds a lesson by its chapter too', () => {
    expect(found(o, 'fraction mixed')).toEqual(['Adding mixed numbers']);
    expect(found(o, 'fractions')).toHaveLength(3);
  });

  it('answers nothing for no word, and no more than fits', () => {
    expect(found(o, '  ?! ')).toEqual([]);
    expect(plainWords('Café: 2/3')).toBe('cafe 2 3');
    const many = outline(
      'A',
      Array.from({ length: 50 }, (_, i) => `Angles ${i}`),
    );
    expect(found(many, 'angles')).toHaveLength(MAX_HITS);
  });

  it('lists a lesson placed in two chapters once', () => {
    const book = o.books[0]!;
    const twice = { ...o, books: [book, { ...book, key: 'other', title: 'Other' }] };
    expect(found(twice, 'area')).toEqual(['Area of a circle']);
  });
});

describe('SearchView', () => {
  it('shows lessons while typing and opens one', async () => {
    const onOpen = jest.fn();
    const props = { onRetry: jest.fn(), onOpen, onBack: jest.fn() };
    const data = outline('Circles', ['Area of a circle']);
    await render(<SearchView state={{ status: 'ready', data }} {...props} />);
    await fireEvent.changeText(screen.getByTestId('search-input'), 'zebra');
    expect(screen.getByText(words.none.title)).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('search-input'), 'area');
    await fireEvent.press(screen.getByTestId('hit-l0'));
    expect(onOpen).toHaveBeenCalledWith('l0');
  });

  it('does not open a lesson that is not included', async () => {
    const onOpen = jest.fn();
    const data = outline('Circles', ['Area of a circle']);
    data.books[0]!.sections[0]!.lessons[0]!.state = 'locked';
    await render(
      <SearchView
        state={{ status: 'ready', data }}
        initial="area"
        onRetry={jest.fn()}
        onOpen={onOpen}
        onBack={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByTestId('hit-l0'));
    expect(onOpen).not.toHaveBeenCalled();
    expect(screen.getByText(strings.learn.lockedLesson)).toBeTruthy();
  });
});
