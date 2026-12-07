// Markdown with LaTeX, rendered as untrusted input (CLAUDE.md, "Security rules"): HTML in the
// source is shown as text, links are limited to safe protocols, images are off, and KaTeX runs
// with `trust` off. Maths is written as MathML only: KaTeX's HTML output sets `style="..."`
// attributes, which the panel's Content-Security-Policy refuses (docs/adr/0012).
//
// Syntax: `$x^2$` inline, `$$...$$` for a display line. A `$` opens maths only when the next
// character is not a space, and closes it only when the one before is not a space and the one
// after is not a digit, so prices such as "$5 and $10" stay text. `\$` is a literal dollar.

import katex from 'katex';
import markdownIt, {
  type MarkdownIt,
  type StateBlock,
  type StateInline,
  type Token,
} from 'markdown-it';

const KATEX_OPTIONS = {
  output: 'mathml',
  throwOnError: true,
  trust: false,
  strict: 'ignore',
  maxSize: 20,
  maxExpand: 500,
} as const;

const DOLLAR = 0x24;
const BACKSLASH = 0x5c;
const MAX_SOURCE = 100_000;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** One formula as MathML, or its source marked as unreadable. */
export function renderMath(tex: string, display: boolean): string {
  try {
    return katex.renderToString(tex, { ...KATEX_OPTIONS, displayMode: display });
  } catch {
    const tag = display ? 'pre' : 'code';
    return `<${tag} class="math-error" data-math-error="">${escapeHtml(tex)}</${tag}>`;
  }
}

const isSpace = (code: number | undefined) =>
  code === 0x20 || code === 0x09 || code === 0x0a || code === 0x0d;
const isDigit = (code: number | undefined) => code !== undefined && code >= 0x30 && code <= 0x39;

/** The position of the `$` that closes an inline formula opened at `start`, or -1. */
function findInlineClose(src: string, start: number, max: number): number {
  for (let pos = start; pos < max; pos += 1) {
    const code = src.charCodeAt(pos);
    if (code === BACKSLASH) {
      pos += 1;
      continue;
    }
    if (code !== DOLLAR) continue;
    if (isSpace(src.charCodeAt(pos - 1)) || isDigit(src.charCodeAt(pos + 1))) return -1;
    return pos;
  }
  return -1;
}

function mathInline(state: StateInline, silent: boolean): boolean {
  const { src, pos, posMax } = state;
  if (src.charCodeAt(pos) !== DOLLAR) return false;
  const display = src.charCodeAt(pos + 1) === DOLLAR;
  const open = display ? 2 : 1;

  if (display) {
    const close = src.indexOf('$$', pos + 2);
    if (close < 0 || close + 2 > posMax || close === pos + 2) return false;
    if (!silent) {
      const token = state.push('math_inline_display', 'math', 0);
      token.content = src.slice(pos + 2, close);
    }
    state.pos = close + 2;
    return true;
  }

  if (isSpace(src.charCodeAt(pos + open)) || pos + open >= posMax) return false;
  const close = findInlineClose(src, pos + open, posMax);
  if (close < 0) return false;
  if (!silent) {
    const token = state.push('math_inline', 'math', 0);
    token.content = src.slice(pos + 1, close);
  }
  state.pos = close + 1;
  return true;
}

function lineText(state: StateBlock, line: number): string {
  const start = (state.bMarks[line] ?? 0) + (state.tShift[line] ?? 0);
  return state.src.slice(start, state.eMarks[line]);
}

/** `$$` on a line of its own, the formula, and `$$` again; or `$$ formula $$` on one line. */
function mathBlock(state: StateBlock, startLine: number, endLine: number, silent: boolean) {
  const first = lineText(state, startLine).trim();
  if (!first.startsWith('$$')) return false;

  const oneLine = first.length > 4 && first.endsWith('$$');
  let content: string;
  let nextLine = startLine + 1;
  if (oneLine) {
    content = first.slice(2, -2);
  } else {
    if (first !== '$$') return false;
    const body: string[] = [];
    let closed = false;
    for (; nextLine < endLine; nextLine += 1) {
      const text = lineText(state, nextLine);
      if (text.trim() === '$$') {
        closed = true;
        nextLine += 1;
        break;
      }
      body.push(text);
    }
    if (!closed) return false;
    content = body.join('\n');
  }
  if (silent) return true;

  const token = state.push('math_block', 'math', 0);
  token.block = true;
  token.content = content;
  token.map = [startLine, nextLine];
  state.line = nextLine;
  return true;
}

function createRenderer(): MarkdownIt {
  const md = markdownIt('default', { html: false, linkify: false, typographer: false });
  // Images would load from anywhere; notes have none at launch.
  md.disable(['image']);
  md.inline.ruler.after('escape', 'math_inline', mathInline);
  md.block.ruler.before('fence', 'math_block', mathBlock, {
    alt: ['paragraph', 'reference', 'blockquote', 'list'],
  });

  const rules = md.renderer.rules;
  rules.math_inline = (tokens: Token[], idx: number) =>
    renderMath(tokens[idx]?.content ?? '', false);
  rules.math_inline_display = (tokens: Token[], idx: number) =>
    renderMath(tokens[idx]?.content ?? '', true);
  rules.math_block = (tokens: Token[], idx: number) =>
    `<div class="math-display">${renderMath(tokens[idx]?.content ?? '', true)}</div>\n`;

  // Links open in a new tab and pass nothing about the panel to the other site.
  const linkOpen = rules.link_open;
  rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    token?.attrSet('target', '_blank');
    token?.attrSet('rel', 'noopener noreferrer nofollow');
    return linkOpen
      ? linkOpen(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options);
  };

  // Only web and mail links; markdown-it already refuses javascript:, vbscript: and data:.
  const validate = md.validateLink.bind(md);
  md.validateLink = (url: string) =>
    validate(url) &&
    (/^(https?:|mailto:)/i.test(url.trim()) || !/^[a-z][a-z0-9+.-]*:/i.test(url.trim()));
  return md;
}

let renderer: MarkdownIt | null = null;

/** Markdown with LaTeX to safe HTML. `inline` renders one line without a paragraph around it. */
export function renderMathMarkdown(source: string, inline = false): string {
  renderer ??= createRenderer();
  const text = source.length > MAX_SOURCE ? source.slice(0, MAX_SOURCE) : source;
  return inline ? renderer.renderInline(text) : renderer.render(text);
}
