// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { strings } from '@/strings';
import { Arc } from './arc';

// An arc with no label of its own speaks its share by the one rule of packages/shared
// (docs/adr/0099): 0.995 is "99% complete", never "100% complete" before it is.
afterEach(cleanup);

describe('Arc', () => {
  it('speaks a share that is almost full as 99%', () => {
    render(<Arc value={0.995} />);
    expect(screen.getByRole('img', { name: strings.ui.arc.progress(99) })).toBeTruthy();
  });

  it('speaks a full arc as 100%', () => {
    render(<Arc value={1} />);
    expect(screen.getByRole('img', { name: strings.ui.arc.progress(100) })).toBeTruthy();
  });
});
