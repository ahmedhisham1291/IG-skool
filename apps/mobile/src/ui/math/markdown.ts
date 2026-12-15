// A small Markdown reader for lesson content: paragraphs, headings, lists, bold, italic, code,
// and LaTeX between $...$ (inline) or $$...$$ (display). Content is untrusted and nothing in it
// is ever read as markup: text nodes hold the source characters as they are, the HTML renderer
// escapes every one of them, and the native renderer draws them as text. Pure, tested alone.

export type Inline =
  | { t: 'text'; v: string }
  | { t: 'strong'; c: Inline[] }
  | { t: 'em'; c: Inline[] }
  | { t: 'code'; v: string }
  | { t: 'math'; v: string; display: boolean };

export type Block =
  | { t: 'p'; c: Inline[] }
  | { t: 'h'; level: 1 | 2 | 3; c: Inline[] }
  | { t: 'list'; ordered: boolean; items: Inline[][] }
  | { t: 'math'; v: string };

/**
 * The characters a backslash escapes, as in CommonMark and the web panel's markdown-it: every
 * ASCII punctuation character. `\"` shows `"`; `\a` stays as typed. Inside `$...$` and code
 * nothing is unescaped: LaTeX keeps its backslashes.
 */
export const ESCAPABLE = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';

/** Longer content is cut here: a stem or a page of notes is far shorter. */
export const MAX_CONTENT_LENGTH = 20_000;
const MAX_DEPTH = 4;

function pushText(out: Inline[], v: string) {
  if (!v) return;
  const last = out[out.length - 1];
  if (last?.t === 'text') last.v += v;
  else out.push({ t: 'text', v });
}

/** Where an inline `$...$` closes: a `$` after a non-space, not escaped, not before a digit. */
function closingDollar(s: string, from: number): number {
  for (let i = from; i < s.length; i++) {
    if (s[i] === '\\') {
      i++;
      continue;
    }
    if (s[i] !== '$') continue;
    const before = s[i - 1] ?? ' ';
    const after = s[i + 1] ?? '';
    if (i > from && !/\s/.test(before) && !/\d/.test(after)) return i;
    return -1;
  }
  return -1;
}

/** The next single `*` or `_` at `from` or later that is not part of a pair. */
function closingSingle(s: string, from: number, mark: string): number {
  for (let i = from; i < s.length; i++) {
    if (s[i] === '\\') {
      i++;
      continue;
    }
    if (s[i] === mark && s[i + 1] !== mark && s[i - 1] !== mark && i > from) return i;
  }
  return -1;
}

export function parseInline(s: string, depth = 0): Inline[] {
  const out: Inline[] = [];
  let run = '';
  const flush = () => {
    pushText(out, run);
    run = '';
  };
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    const next = s[i + 1];
    if (c === '\\' && next !== undefined && ESCAPABLE.includes(next)) {
      run += next;
      i += 2;
      continue;
    }
    if (c === '$' && next === '$') {
      const end = s.indexOf('$$', i + 2);
      if (end > i + 2) {
        flush();
        out.push({ t: 'math', v: s.slice(i + 2, end).trim(), display: true });
        i = end + 2;
        continue;
      }
    } else if (c === '$' && next !== undefined && !/\s/.test(next)) {
      const end = closingDollar(s, i + 1);
      if (end > 0) {
        flush();
        out.push({ t: 'math', v: s.slice(i + 1, end), display: false });
        i = end + 1;
        continue;
      }
    } else if (c === '`') {
      const end = s.indexOf('`', i + 1);
      if (end > i + 1) {
        flush();
        out.push({ t: 'code', v: s.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    } else if (depth < MAX_DEPTH && c === '*' && next === '*') {
      const end = s.indexOf('**', i + 2);
      if (end > i + 2) {
        flush();
        out.push({ t: 'strong', c: parseInline(s.slice(i + 2, end), depth + 1) });
        i = end + 2;
        continue;
      }
    } else if (depth < MAX_DEPTH && (c === '*' || c === '_') && next && !/\s/.test(next)) {
      const wordStart = c === '*' || i === 0 || /[\s(]/.test(s[i - 1] ?? ' ');
      const end = wordStart ? closingSingle(s, i + 1, c) : -1;
      if (end > 0) {
        flush();
        out.push({ t: 'em', c: parseInline(s.slice(i + 1, end), depth + 1) });
        i = end + 1;
        continue;
      }
    }
    run += c;
    i++;
  }
  flush();
  return out;
}

const HEADING = /^(#{1,3})\s+(.*)$/;
const BULLET = /^\s*[-*+]\s+(.*)$/;
const ORDERED = /^\s*\d{1,3}[.)]\s+(.*)$/;

export function parseMarkdown(source: string): Block[] {
  const lines = source.slice(0, MAX_CONTENT_LENGTH).replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const endPara = () => {
    const text = para.join(' ').trim();
    if (text) blocks.push({ t: 'p', c: parseInline(text) });
    para = [];
  };
  const endList = () => {
    if (list) {
      blocks.push({
        t: 'list',
        ordered: list.ordered,
        items: list.items.map((x) => parseInline(x)),
      });
    }
    list = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    const trimmed = line.trim();
    if (trimmed.startsWith('$$')) {
      const rest = trimmed.slice(2);
      const closeSameLine = rest.indexOf('$$');
      // `$$x$$ and more` on one line stays inline in its paragraph.
      if (closeSameLine < 0 || rest.slice(closeSameLine + 2).trim() === '') {
        endPara();
        endList();
        const body: string[] = [];
        if (closeSameLine >= 0) body.push(rest.slice(0, closeSameLine));
        else {
          body.push(rest);
          while (++i < lines.length) {
            const l = lines[i] ?? '';
            const at = l.indexOf('$$');
            if (at >= 0) {
              body.push(l.slice(0, at));
              break;
            }
            body.push(l);
          }
        }
        const v = body.join('\n').trim();
        if (v) blocks.push({ t: 'math', v });
        continue;
      }
    }
    if (trimmed === '') {
      // A blank line ends a paragraph; a list goes on if its next item follows.
      endPara();
      continue;
    }
    const heading = HEADING.exec(trimmed);
    const bullet = BULLET.exec(line);
    const ordered = bullet ? null : ORDERED.exec(line);
    if (heading) {
      endPara();
      endList();
      const level = Math.min(3, heading[1]?.length ?? 1) as 1 | 2 | 3;
      blocks.push({ t: 'h', level, c: parseInline(heading[2] ?? '') });
    } else if (bullet || ordered) {
      endPara();
      const isOrdered = ordered !== null;
      const current = list as { ordered: boolean; items: string[] } | null;
      if (current?.ordered !== isOrdered) endList();
      list ??= { ordered: isOrdered, items: [] };
      list.items.push((bullet ?? ordered)?.[1] ?? '');
    } else if (list && /^\s/.test(line)) {
      const items: string[] = (list as { items: string[] }).items;
      items[items.length - 1] += ` ${trimmed}`;
    } else {
      endList();
      para.push(trimmed);
    }
  }
  endPara();
  endList();
  return blocks;
}

function inlineHasMath(nodes: Inline[]): boolean {
  return nodes.some(
    (n) => n.t === 'math' || ((n.t === 'strong' || n.t === 'em') && inlineHasMath(n.c)),
  );
}

/** Whether any maths needs KaTeX; plain text is drawn natively. */
export function hasMath(blocks: Block[]): boolean {
  return blocks.some((b) => {
    if (b.t === 'math') return true;
    if (b.t === 'list') return b.items.some(inlineHasMath);
    return inlineHasMath(b.c);
  });
}
