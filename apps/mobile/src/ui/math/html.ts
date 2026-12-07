// Markdown blocks to safe HTML: every text run is escaped and maths goes through KaTeX with
// `trust` off, so no tag, link or script from content reaches the page.
import katex from 'katex';
import { colors } from '../theme';
import type { Block, Inline } from './markdown';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** KaTeX options for untrusted content: no \href, \url, \includegraphics or HTML extensions. */
export const KATEX_OPTIONS = {
  throwOnError: false,
  trust: false,
  strict: 'ignore',
  maxSize: 20,
  maxExpand: 200,
  output: 'htmlAndMathml',
  errorColor: colors.danger,
} as const;

export function renderMath(tex: string, display: boolean): string {
  try {
    return katex.renderToString(tex, { ...KATEX_OPTIONS, displayMode: display });
  } catch {
    return `<span class="math-error">${escapeHtml(tex)}</span>`;
  }
}

function inlineHtml(nodes: Inline[]): string {
  return nodes
    .map((n) => {
      switch (n.t) {
        case 'text':
          return escapeHtml(n.v);
        case 'code':
          return `<code>${escapeHtml(n.v)}</code>`;
        case 'math':
          return renderMath(n.v, n.display);
        case 'strong':
          return `<strong>${inlineHtml(n.c)}</strong>`;
        case 'em':
          return `<em>${inlineHtml(n.c)}</em>`;
      }
    })
    .join('');
}

export function blocksToHtml(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.t) {
        case 'p':
          return `<p>${inlineHtml(b.c)}</p>`;
        case 'h':
          return `<h${b.level + 2}>${inlineHtml(b.c)}</h${b.level + 2}>`;
        case 'math':
          return `<div class="display">${renderMath(b.v, true)}</div>`;
        case 'list': {
          const tag = b.ordered ? 'ol' : 'ul';
          return `<${tag}>${b.items.map((i) => `<li>${inlineHtml(i)}</li>`).join('')}</${tag}>`;
        }
      }
    })
    .join('');
}
