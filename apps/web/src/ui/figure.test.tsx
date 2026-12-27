// @vitest-environment jsdom
import { describeFigure, fitFigure, UNKNOWN_FIGURE, type DrawnFigure } from '@ig-skool/shared';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { strings } from '@/strings';
import { Figure } from './figure';
import { sampleFigures } from './gallery/figures';

afterEach(cleanup);
const t = strings.ui.figure;

describe('Figure', () => {
  it.each(sampleFigures.map((s) => [s.kind, s.question.figure as DrawnFigure] as const))(
    'draws %s with every label as an SVG text and its description as the name',
    (_kind, figure) => {
      const { container } = render(<Figure figure={figure} />);
      const texts = fitFigure(figure, 312, 1).panels.flatMap((p) =>
        p.scene.items.flatMap((item) => (item.t === 'text' ? [item.text] : [])),
      );
      expect([...container.querySelectorAll('svg text')].map((n) => n.textContent)).toEqual(
        expect.arrayContaining(texts),
      );
      expect(screen.getByRole('img', { name: describeFigure(figure) })).toBeTruthy();
    },
  );

  it('shows a label with markup as the characters it is', () => {
    const figure: DrawnFigure = {
      v: 1,
      figure: { kind: 'bricks', rows: [[null], ['<img src=x>', '5']] },
    };
    const { container } = render(<Figure figure={figure} />);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('<img src=x>')).toBeTruthy();
  });

  it('opens large on a press', () => {
    render(<Figure figure={sampleFigures[0]?.question.figure ?? UNKNOWN_FIGURE} />);
    fireEvent.click(screen.getByRole('button', { name: t.open }));
    expect(screen.getByRole('dialog', { name: t.title })).toBeTruthy();
    expect(
      within(screen.getByRole('dialog')).getByRole('img').getAttribute('aria-label'),
    ).toBeTruthy();
  });

  it('promises nothing for a figure that is too new for the page or switched off', () => {
    render(<Figure figure={UNKNOWN_FIGURE} />);
    expect(
      screen.getByText('This picture cannot be shown right now. Loading the page again may help.'),
    ).toBeTruthy();
  });
});
