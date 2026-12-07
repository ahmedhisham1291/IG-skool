// The people list's search, role and page, kept in the address so a view can be shared and the
// back button works.

import { ROLES, type Role } from '@ig-skool/shared';

export const PEOPLE_PAGE_SIZE = 25;
export const PEOPLE_SEARCH_MAX = 100;
export const PEOPLE_PATH = '/admin/people';

export interface PeopleFilters {
  q: string;
  role: Role | null;
  page: number;
}

type Params = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value) ?? '';

export function parsePeopleFilters(params: Params): PeopleFilters {
  const role = first(params.role);
  const page = Number.parseInt(first(params.page), 10);
  return {
    q: first(params.q).trim().slice(0, PEOPLE_SEARCH_MAX),
    role: (ROLES as readonly string[]).includes(role) ? (role as Role) : null,
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 10_000) : 1,
  };
}

/** The address of a view of the list, without defaults. */
export function peopleHref(filters: Partial<PeopleFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.role) params.set('role', filters.role);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  const text = params.toString();
  return text ? `${PEOPLE_PATH}?${text}` : PEOPLE_PATH;
}

export const personHref = (id: string) => `${PEOPLE_PATH}/${id}`;

export function peoplePageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PEOPLE_PAGE_SIZE));
}
