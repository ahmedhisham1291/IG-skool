import katex from 'katex';
import { render, screen } from '@testing-library/react-native';
import { isOwnPage, MathView } from '../../components/MathView';
import {
  buildDocument,
  HEIGHT_SCRIPT,
  HEIGHT_SCRIPT_SHA256,
  parseHeightMessage,
} from '../document';
import { blocksToHtml, escapeHtml } from '../html';
import { KATEX_VERSION } from '../katexCss.generated';
import { hasMath, parseInline, parseMarkdown, stripHtml } from '../markdown';

const style = { fontSize: 17, lineHeight: 26, color: '#0F2542', fontFamily: 'Inter' };

describe('parseMarkdown', () => {
  it('reads paragraphs, headings, lists and display maths', () => {
    const blocks = parseMarkdown(
      '# Area\n\nThe area is $\\pi r^2$.\n\n- one\n- two\n\n$$\nA = \\pi r^2\n$$',
    );
    expect(blocks.map((b) => b.t)).toEqual(['h', 'p', 'list', 'math']);
    expect(blocks[3]).toEqual({ t: 'math', v: 'A = \\pi r^2' });
  });

  it('keeps a list with blank lines between its items', () => {
    const blocks = parseMarkdown('1. one\n\n2. two\n\nAfter');
    expect(blocks.map((b) => b.t)).toEqual(['list', 'p']);
  });

  it('reads inline maths, bold, italic and code', () => {
    expect(parseInline('**Find** *x* in `y` and $x^2$')).toEqual([
      { t: 'strong', c: [{ t: 'text', v: 'Find' }] },
      { t: 'text', v: ' ' },
      { t: 'em', c: [{ t: 'text', v: 'x' }] },
      { t: 'text', v: ' in ' },
      { t: 'code', v: 'y' },
      { t: 'text', v: ' and ' },
      { t: 'math', v: 'x^2', display: false },
    ]);
  });

  it('leaves prices and escaped dollars as text', () => {
    expect(hasMath(parseMarkdown('It costs $5 and $6 today.'))).toBe(false);
    expect(hasMath(parseMarkdown('Pay \\$3 now'))).toBe(false);
    expect(parseInline('Pay \\$3 now')).toEqual([{ t: 'text', v: 'Pay $3 now' }]);
  });

  it('drops HTML tags and comments from text', () => {
    expect(stripHtml('a<script>alert(1)</script>b<!-- c -->d<img src=x onerror=y>')).toBe(
      'aalert(1)bd',
    );
    expect(parseInline('$a<b$ and <b>c</b>')).toEqual([
      { t: 'math', v: 'a<b', display: false },
      { t: 'text', v: ' and c' },
    ]);
  });
});

describe('blocksToHtml', () => {
  it('escapes text', () => {
    expect(escapeHtml(`<a href="x">'&`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
    const html = blocksToHtml(parseMarkdown('5 &lt; 6 & "q" <i onclick=1>x</i>'));
    expect(html).toBe('<p>5 &amp;lt; 6 &amp; &quot;q&quot; x</p>');
  });

  it('renders maths with KaTeX and trust off', () => {
    const html = blocksToHtml(parseMarkdown('$\\frac{1}{2}$ $\\href{javascript:alert(1)}{x}$'));
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('href="javascript');
    expect(html).not.toContain('<a ');
    expect(blocksToHtml(parseMarkdown('$\\htmlId{x}{y}$ $\\includegraphics{z.png}$'))).not.toMatch(
      /<img|id="x"/,
    );
  });

  it('shows broken LaTeX as text instead of failing', () => {
    expect(blocksToHtml(parseMarkdown('$\\frac{1$'))).toContain('katex-error');
  });
});

describe('the WebView page', () => {
  it('allows only its own script, by hash', async () => {
    const digest = await globalThis.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(HEIGHT_SCRIPT),
    );
    expect(btoa(String.fromCharCode(...new Uint8Array(digest)))).toBe(HEIGHT_SCRIPT_SHA256);
    const page = buildDocument('<p>x</p>', style);
    expect(page).toContain(`script-src 'sha256-${HEIGHT_SCRIPT_SHA256}'`);
    expect(page).toContain("default-src 'none'");
    expect(page).not.toMatch(/https?:\/\//);
  });

  it('bundles the installed KaTeX', () => {
    expect(KATEX_VERSION).toBe(katex.version);
  });

  it('reads only well-formed height messages', () => {
    expect(parseHeightMessage('{"type":"height","value":120.4}')).toBe(121);
    expect(parseHeightMessage('{"type":"height","value":-1}')).toBeNull();
    expect(parseHeightMessage('{"type":"height","value":1e9}')).toBeNull();
    expect(parseHeightMessage('{"type":"navigate","value":1}')).toBeNull();
    expect(parseHeightMessage('not json')).toBeNull();
    expect(parseHeightMessage(`{"type":"height","value":1,"x":"${'a'.repeat(80)}"}`)).toBeNull();
    expect(parseHeightMessage(42)).toBeNull();
  });

  it('refuses navigation away from the page', () => {
    expect(isOwnPage('about:blank')).toBe(true);
    expect(isOwnPage('https://example.com')).toBe(false);
    expect(isOwnPage('file:///etc/hosts')).toBe(false);
  });
});

describe('MathView', () => {
  it('draws plain text natively', async () => {
    await render(<MathView content="Work out **the area**." />);
    expect(screen.queryByTestId('webview')).toBeNull();
    expect(screen.getByText(/Work out/)).toBeTruthy();
  });

  it('puts maths in the sandboxed WebView', async () => {
    await render(<MathView content="Find $x$." />);
    const web = screen.getByTestId('webview');
    expect(web.props.javaScriptEnabled).toBe(true);
    expect(web.props.allowFileAccess).toBe(false);
    expect(web.props.onShouldStartLoadWithRequest({ url: 'https://example.com' })).toBe(false);
    expect(web.props.source.html).toContain('class="katex"');
  });
});
