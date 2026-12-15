// The number inside the grade arc follows the one rule for a percentage (src/lib/format.ts).
import { render, screen } from '@testing-library/react-native';
import { SummaryCard } from '../components/SummaryCard';

describe('SummaryCard', () => {
  it('never shows full marks inside the arc before they are reached', async () => {
    await render(
      <SummaryCard summary={{ lessonsTotal: 2, lessonsCompleted: 2, gradePct: 99.5 }} />,
    );
    expect(screen.getByText('99')).toBeTruthy();
    expect(screen.queryByText('100')).toBeNull();
  });

  it('rounds a grade to nearest, as every row does', async () => {
    await render(
      <SummaryCard summary={{ lessonsTotal: 2, lessonsCompleted: 1, gradePct: 66.67 }} />,
    );
    expect(screen.getByText('67')).toBeTruthy();
  });
});
