// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { PreviewWatermark } from './preview-watermark';

afterEach(cleanup);

describe('PreviewWatermark', () => {
  it('blends white letters by difference over an ink ring kept outside the letters', () => {
    render(<PreviewWatermark text="omar.k" />);
    const box = screen.getByTestId('preview-watermark');
    expect(box.getAttribute('aria-hidden')).toBe('true');
    expect(box.className).toContain('pointer-events-none');
    expect(box.className).toContain('text-transparent');
    const [ringSvg, blendSvg] = Array.from(box.querySelectorAll('svg'));
    expect(blendSvg?.getAttribute('class')).toContain('mix-blend-difference');
    expect(blendSvg?.querySelector('text')?.getAttribute('class')).toBe('fill-on-ink');
    expect(blendSvg?.textContent).toBe('omar.k');
    const mask = ringSvg?.querySelector('mask');
    const ring = ringSvg?.querySelector(':scope > text');
    expect(ring?.getAttribute('class')).toContain('stroke-ink');
    expect(ring?.getAttribute('mask')).toBe(`url(#${mask?.getAttribute('id')})`);
    expect(mask?.getAttribute('id')).toMatch(/^wm[a-zA-Z0-9]+$/);
  });
});
