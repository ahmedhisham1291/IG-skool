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
import { INTER_FAMILY } from '../interCss.generated';
import { KATEX_VERSION } from '../katexCss.generated';
import { ESCAPABLE, hasMath, parseInline, parseMarkdown } from '../markdown';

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

  it('unescapes every ASCII punctuation mark, as the web does (W121)', () => {
    expect(parseInline('He said \\"no\\".')).toEqual([{ t: 'text', v: 'He said "no".' }]);
    for (const c of ESCAPABLE)
      expect(parseInline(`a\\${c}b`)).toEqual([{ t: 'text', v: `a${c}b` }]);
  });

  it('keeps a backslash before anything else, and inside maths and code', () => {
    expect(parseInline('a\\b \\1')).toEqual([{ t: 'text', v: 'a\\b \\1' }]);
    expect(parseInline('$\\{x\\}$')).toEqual([{ t: 'math', v: '\\{x\\}', display: false }]);
    expect(parseInline('`\\"`')).toEqual([{ t: 'code', v: '\\"' }]);
    expect(parseInline('\\*not bold\\*')).toEqual([{ t: 'text', v: '*not bold*' }]);
  });

  it('an escaped mark at the start of a line is text, not a heading or a list', () => {
    expect(parseMarkdown('\\# one\n\n\\- two\n\n1\\. three')).toEqual([
      { t: 'p', c: [{ t: 'text', v: '# one' }] },
      { t: 'p', c: [{ t: 'text', v: '- two' }] },
      { t: 'p', c: [{ t: 'text', v: '1. three' }] },
    ]);
  });

  it('an escaped angle bracket stays text, never markup', () => {
    expect(blocksToHtml(parseMarkdown('\\<b\\>x'))).not.toContain('<b>');
  });
});

describe('blocksToHtml', () => {
  it('escapes text', () => {
    expect(escapeHtml(`<a href="x">'&`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
    const html = blocksToHtml(parseMarkdown('5 &lt; 6 & "q" <i onclick=1>x</i>'));
    expect(html).toBe('<p>5 &amp;lt; 6 &amp; &quot;q&quot; &lt;i onclick=1&gt;x&lt;/i&gt;</p>');
  });

  const HOSTILE = [
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<!-- <script>alert(1)</script> -->',
    '<scr<script>ipt>alert(1)</scr</script>ipt>',
    '<<script>script>alert(1)<</script>/script>',
    '<!--<!-- x --><script>alert(1)</script>',
    '<a href="javascript:alert(1)">x</a>',
    '[x](javascript:alert(1))',
    '**<b>bold</b>** *<i>em</i>* `<code>`',
    '- <li>item</li>\n1. <ol>x</ol>',
    '# <h1 onclick=1>x</h1>',
    '$x$<svg onload=alert(1)>$y$',
    '$\\href{javascript:alert(1)}{x}$ $\\url{javascript:alert(1)}$',
    '$$\\htmlData{x=1}{y}$$',
  ];

  /** Tag names our Markdown renderer and KaTeX write; nothing else may appear as a tag. */
  const OWN_TAGS = new Set(
    'p h3 h4 h5 ul ol li strong em code div span math semantics mrow mi mn mo msup msub msubsup mfrac msqrt mroot mtext mspace mstyle mpadded mover munder annotation svg path line'.split(
      ' ',
    ),
  );

  it.each(HOSTILE)('writes no markup from content: %s', (source) => {
    const html = blocksToHtml(parseMarkdown(source));
    const tags = html.match(/<[^>]*>/g) ?? [];
    for (const tag of tags) {
      const name = /^<\/?([a-z0-9]+)/.exec(tag)?.[1] ?? tag;
      expect(OWN_TAGS.has(name)).toBe(true);
      expect(tag).not.toMatch(/\son[a-z]*=|javascript:|\s(href|src)=/i);
    }
    expect(html).not.toContain('<!--');
    // Every "<" in the output opens one of the tags checked above; the content's own are text.
    expect((html.match(/</g) ?? []).length).toBe(tags.length);
    expect(html).not.toMatch(/<script|<img|<a\s|<!--/i);
    if (source.includes('<script')) expect(html).toContain('&lt;script');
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

  it('sets the words around the maths in the bundled Inter, not the system font', () => {
    const page = buildDocument('<p>x</p>', { ...style, fontFamily: `${INTER_FAMILY},sans-serif` });
    expect(page).toContain("@font-face{font-family:'IG Inter'");
    expect(page).toContain('src:url(data:font/woff2;base64,');
    expect(page).toContain(`font-family:${INTER_FAMILY},sans-serif`);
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
