import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { SectionRows } from '../components/SectionRows';
import { sampleThreeBookSections as rows } from '../model/samples';

// docs/adr/0118: the parent's page of a child reads the same rows as the kid's outline, ordered
// by position across two subjects, so the books of Year 7 and Year 8 arrive interleaved, with an
// old unit without a book at chapter 1's position. It shows Learner 7, 8 and 9, each once.
describe("the parent's page of a child", () => {
  it('shows Learner 7, 8 and 9 once each, collapsed, and no unit without a book', async () => {
    await render(<SectionRows sections={rows} onOpen={jest.fn()} />);
    const books = screen.getAllByRole('button', { name: /^Learner \d, collapsed/ });
    expect(books).toHaveLength(3);
    for (const book of ['Learner 7', 'Learner 8', 'Learner 9'])
      expect(
        screen.getAllByRole('button', { name: strings.kit.disclosure.expand(book) }),
      ).toHaveLength(1);
    await fireEvent.press(
      screen.getByRole('button', { name: strings.kit.disclosure.expand('Learner 7') }),
    );
    expect(screen.getByText('Chapter 1: Integers')).toBeTruthy();
    expect(screen.getByText('Chapter 2: Expressions, formulae and equations')).toBeTruthy();
    expect(screen.queryByText(/Number$/)).toBeNull();
  });

  it('does not promise lessons in a chapter that has nothing to finish (D-41)', async () => {
    const other = '80000000-0000-4000-8000-000000000009'; // Another child: every book is closed.
    const none = { lessons_total: 0, lessons_completed: 0 };
    const recaps = { ...rows[0]!, ...none, kid_id: other, book: 'Learner 7' };
    await render(<SectionRows sections={[recaps]} onOpen={jest.fn()} />);
    await fireEvent.press(
      screen.getByRole('button', { name: strings.kit.disclosure.expand('Learner 7') }),
    );
    expect(screen.queryByText(strings.family.lesson.comingSoon)).toBeNull();
    expect(screen.getAllByText('No lessons to finish yet')).toHaveLength(2);
  });
});
