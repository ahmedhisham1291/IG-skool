// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { mockUsage } from '../model/gallery-mocks';
import { MissesTable } from './misses-table';
import { SectionsTable } from './sections-table';
import { UsageSummaryCard } from './usage-summary';

// The usage report reads a percentage by the one rule of packages/shared (docs/adr/0099): 99.5
// is 99%, as the phone and the class pages show it. Before, it rounded to nearest and showed 100%.
afterEach(cleanup);

const ALMOST = 99.5;

function expectOnly99() {
  expect(screen.getAllByText(/99%/).length).toBeGreaterThan(0);
  expect(document.body.innerHTML).not.toContain('100%');
}

describe('the usage report never shows 100% before it is reached', () => {
  it('the summary grade', () => {
    render(<UsageSummaryCard summary={{ ...mockUsage.summary, avgExamPct: ALMOST }} />);
    expectOnly99();
  });

  it('the grade of each section', () => {
    const [first] = mockUsage.sections;
    render(<SectionsTable rows={[{ ...first!, avgExamPct: ALMOST }]} />);
    expectOnly99();
  });

  it('the share of answers wrong', () => {
    const [first] = mockUsage.misses;
    render(<MissesTable rows={[{ ...first!, wrongPct: ALMOST }]} />);
    expectOnly99();
  });
});
