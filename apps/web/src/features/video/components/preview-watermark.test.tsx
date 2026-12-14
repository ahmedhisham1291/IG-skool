// @vitest-environment jsdom
import { WATERMARK_MOVE_MS } from '@ig-skool/shared';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PreviewWatermark } from './preview-watermark';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('PreviewWatermark', () => {
  it('is one plain line of small, regular, faint grey text, with no blend or outline', () => {
    render(<PreviewWatermark text="omar.k" random={() => 0} />);
    const mark = screen.getByTestId('preview-watermark');
    expect(mark.textContent).toBe('omar.k');
    expect(mark.children).toHaveLength(0);
    expect(mark.getAttribute('aria-hidden')).toBe('true');
    const classes = mark.className.split(' ');
    for (const c of ['pointer-events-none', 'text-watermark', 'text-[11px]', 'font-normal']) {
      expect(classes).toContain(c);
    }
    expect(mark.className).not.toMatch(/mix-blend|stroke|shadow|bg-/);
  });

  it('moves to another corner every 10 seconds', () => {
    vi.useFakeTimers();
    const draws = [0, 0.5, 0.9, 0.2];
    let i = 0;
    render(<PreviewWatermark text="omar.k" random={() => draws[i++ % draws.length] ?? 0} />);
    const mark = screen.getByTestId('preview-watermark');
    let previous = mark.dataset.corner;
    expect(previous).toBe('topLeft');
    for (let step = 0; step < 4; step += 1) {
      act(() => vi.advanceTimersByTime(WATERMARK_MOVE_MS));
      expect(mark.dataset.corner).not.toBe(previous);
      previous = mark.dataset.corner;
    }
  });
});
