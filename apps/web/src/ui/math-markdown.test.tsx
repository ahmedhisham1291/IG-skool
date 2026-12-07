// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { MathMarkdown } from './math-markdown';
import { renderMathMarkdown } from './math-markdown-render';

afterEach(cleanup);

const html = (source: string, inline = false) => renderMathMarkdown(source, inline);

describe('renderMathMarkdown', () => {
  it('renders Markdown', () => {
    const out = html('## Area\n\nThe **radius** is *r*.\n\n- one\n- two');
    expect(out).toContain('<h2>Area</h2>');
    expect(out).toContain('<strong>radius</strong>');
    expect(out).toContain('<li>one</li>');
  });

  it('renders inline and display maths as MathML', () => {
    const out = html('Area is $\\pi r^2$.\n\n$$\nA = \\frac{1}{2}bh\n$$');
    expect(out).toContain('<math');
    expect(out).toContain('<mi>π</mi>');
    expect(out).toContain('class="math-display"');
    expect(out).toContain('display="block"');
  });

  it('renders $$...$$ inside a line and on one line', () => {
    expect(html('so $$x^2$$ here')).toContain('display="block"');
    expect(html('$$ x + 1 $$')).toContain('class="math-display"');
  });

  it('never writes a style attribute, which the CSP would refuse', () => {
    const out = html(
      '$\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}$ $\\boxed{x}$ $\\color{red}{y}$ $\\rule{1em}{1em}$ $\\hspace{2em}z$',
    );
    expect(out).not.toMatch(/\sstyle=/);
  });

  it('shows HTML in the source as text', () => {
    const out = html('<script>alert(1)</script> <img src=x onerror=alert(1)> <b>bold</b>');
    expect(out).not.toContain('<script');
    expect(out).not.toContain('<img');
    expect(out).not.toContain('<b>');
    expect(out).toContain('&lt;script&gt;');
  });

  it('refuses unsafe links and keeps safe ones', () => {
    expect(html('[x](javascript:alert(1))')).not.toContain('href');
    expect(html('[x](data:text/html,hi)')).not.toContain('href');
    expect(html('[x](ftp://example.com)')).not.toContain('href');
    const safe = html('[Mux](https://example.com/a)');
    expect(safe).toContain('href="https://example.com/a"');
    expect(safe).toContain('rel="noopener noreferrer nofollow"');
    expect(safe).toContain('target="_blank"');
  });

  it('does not render images', () => {
    expect(html('![tracker](https://example.com/pixel.png)')).not.toContain('<img');
  });

  it('runs KaTeX with trust off', () => {
    const out = html(
      '$\\href{javascript:alert(1)}{x}$ $\\htmlId{a}{b}$ $\\includegraphics{x.png}$',
    );
    expect(out).not.toMatch(/\shref=/);
    expect(out).toContain('mathcolor');
    expect(out).not.toContain('id="a"');
    expect(out).not.toContain('<img');
  });

  it('marks a formula it cannot read and shows its source as text', () => {
    const out = html('Bad: $\\frac{1}{$ and $\\notacommand<b>$');
    expect(out).toContain('class="math-error"');
    expect(out).toContain('\\notacommand&lt;b&gt;');
    expect(out).not.toContain('<b>');
  });

  it('keeps prices as text', () => {
    const out = html('It costs $5 and $10, or \\$3.');
    expect(out).not.toContain('<math');
    expect(out).toContain('$5 and $10');
    expect(out).toContain('$3');
  });

  it('does not treat a dollar followed by a space as maths', () => {
    expect(html('$ x $')).not.toContain('<math');
  });

  it('keeps Markdown characters inside maths', () => {
    const out = html('$a_1 * b_2 * c$');
    expect(out).not.toContain('<em>');
    expect(out).toContain('<msub>');
  });

  it('renders one line without a paragraph when inline', () => {
    const out = html('Find $x$ when **y** is 2', true);
    expect(out.startsWith('<p>')).toBe(false);
    expect(out).toContain('<strong>y</strong>');
  });
});

describe('MathMarkdown', () => {
  it('renders a block in a div and inline text in a span', () => {
    const { container, rerender } = render(<MathMarkdown source="Hello $x$" />);
    expect(container.querySelector('div[data-slot="math-markdown"] p math')).toBeTruthy();
    rerender(<MathMarkdown source="Hello $x$" inline />);
    expect(container.querySelector('span[data-slot="math-markdown"] > p')).toBeNull();
    expect(container.querySelector('span[data-slot="math-markdown"] math')).toBeTruthy();
  });
});
