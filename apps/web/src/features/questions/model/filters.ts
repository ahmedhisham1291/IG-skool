// The question bank's search and filters, kept in the address so a view can be shared and the
// back button works.

import { QUESTION_TYPES, type QuestionType } from '@ig-skool/shared';

export const PAGE_SIZE = 25;
export const SEARCH_MAX = 100;

export type Usage = 'all' | 'used' | 'unused';

export interface QuestionFilters {
  q: string;
  type: QuestionType | null;
  tag: string;
  usage: Usage;
  page: number;
}

type Params = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

export function parseFilters(params: Params): QuestionFilters {
  const type = first(params.type);
  const usage = first(params.usage);
  const page = Number.parseInt(first(params.page), 10);
  return {
    q: first(params.q).trim().slice(0, SEARCH_MAX),
    type: (QUESTION_TYPES as readonly string[]).includes(type) ? (type as QuestionType) : null,
    tag: first(params.tag).trim().toLowerCase().slice(0, 40),
    usage: usage === 'used' || usage === 'unused' ? usage : 'all',
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 10_000) : 1,
  };
}

/** The query string for a set of filters, without defaults. */
export function filtersQuery(filters: Partial<QuestionFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.type) params.set('type', filters.type);
  if (filters.tag) params.set('tag', filters.tag);
  if (filters.usage && filters.usage !== 'all') params.set('usage', filters.usage);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  const text = params.toString();
  return text ? `?${text}` : '';
}

export function hasFilters(filters: QuestionFilters): boolean {
  return Boolean(filters.q || filters.type || filters.tag || filters.usage !== 'all');
}

/** Escapes text for a SQL LIKE pattern, so `%` and `_` are matched as typed. */
export function likePattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

/** One line of a Markdown stem for a table: no markup symbols, at most `max` characters. */
export function stemPreview(stem: string, max = 120): string {
  const line = stem
    .replace(/[#*_>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (line.length <= max) return line;
  let cut = line.slice(0, max - 1);
  // Never end inside a formula: an odd number of unescaped dollars means one is open.
  const dollars = [...cut.matchAll(/(?<!\\)\$/g)];
  if (dollars.length % 2 === 1) cut = cut.slice(0, dollars[dollars.length - 1]?.index ?? 0);
  return `${cut.trimEnd()}…`;
}
