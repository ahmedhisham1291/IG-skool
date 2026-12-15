// The number inside the grade arc follows the one rule for a percentage (src/lib/format.ts).
import { render, screen } from '@testing-library/react-native';
import { SummaryPanel } from '../components/SummaryPanel';

describe('SummaryPanel', () => {
  it('never shows full marks inside the arc before they are reached', async () => {
    await render(<SummaryPanel gradePct={99.5} stats={[]} />);
    expect(screen.getByText('99')).toBeTruthy();
    expect(screen.queryByText('100')).toBeNull();
  });

  it('rounds a grade to nearest, as every row does', async () => {
    await render(<SummaryPanel gradePct={66.67} stats={[]} />);
    expect(screen.getByText('67')).toBeTruthy();
  });
});
