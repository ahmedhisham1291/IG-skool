import { ROUTES } from '@/lib/access/routes';
import type { ChildTab } from './types';

export const PARENT_ROUTES = {
  home: ROUTES.family,
  child: (kidId: string, tab: ChildTab = 'lessons', page = 1) => {
    const path = `${ROUTES.family}/${kidId}`;
    if (tab === 'lessons') return path;
    return page > 1 ? `${path}?show=attempts&page=${page}` : `${path}?show=attempts`;
  },
} as const;

type Param = string | string[] | undefined;

/** The part of a child's page the address asks for; anything unknown is the first page of lessons. */
export function readChildQuery(params: { show?: Param; page?: Param }): {
  tab: ChildTab;
  page: number;
} {
  const page =
    typeof params.page === 'string' && /^[1-9]\d{0,3}$/.test(params.page) ? Number(params.page) : 1;
  return { tab: params.show === 'attempts' ? 'attempts' : 'lessons', page };
}
