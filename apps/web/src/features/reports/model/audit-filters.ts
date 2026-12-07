// The audit log's filters, kept in the address: an area (a group of action names), one actor,
// one changed record, a date range and the page.

export const AUDIT_PATH = '/admin/reports/audit';
export const AUDIT_PAGE_SIZE = 50;

/** Action names start with their area: `content.update`, `user.deactivate`. */
export const AUDIT_AREAS = {
  content: ['content.'],
  video: ['video.'],
  attachment: ['attachment.'],
  settings: ['settings.'],
  accounts: ['user.', 'teacher.', 'kid.', 'family.', 'device_code.', 'kid_session.'],
} as const;
export type AuditArea = keyof typeof AUDIT_AREAS;
export const AUDIT_AREA_IDS = Object.keys(AUDIT_AREAS) as AuditArea[];

export interface AuditFilters {
  area: AuditArea | null;
  actor: string | null;
  entity: string | null;
  /** yyyy-mm-dd, inclusive, in the admin's time zone as typed. */
  from: string;
  to: string;
  page: number;
}

type Params = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value) ?? '';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ENTITY = /^[A-Za-z0-9_.:-]{1,100}$/;

function day(value: string): string {
  return DAY.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) ? value : '';
}

export function parseAuditFilters(params: Params): AuditFilters {
  const area = first(params.area);
  const actor = first(params.actor);
  const entity = first(params.entity);
  const page = Number.parseInt(first(params.page), 10);
  return {
    area: (AUDIT_AREA_IDS as string[]).includes(area) ? (area as AuditArea) : null,
    actor: UUID.test(actor) ? actor.toLowerCase() : null,
    entity: ENTITY.test(entity) ? entity : null,
    from: day(first(params.from)),
    to: day(first(params.to)),
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 10_000) : 1,
  };
}

/** The address of a view of the log, without defaults. */
export function auditHref(filters: Partial<AuditFilters>): string {
  const params = new URLSearchParams();
  if (filters.area) params.set('area', filters.area);
  if (filters.actor) params.set('actor', filters.actor);
  if (filters.entity) params.set('entity', filters.entity);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  const text = params.toString();
  return text ? `${AUDIT_PATH}?${text}` : AUDIT_PATH;
}

export function hasAuditFilters(f: AuditFilters): boolean {
  return Boolean(f.area || f.actor || f.entity || f.from || f.to);
}

/** The PostgREST `or` filter of an area: `action.like.user.*,action.like.teacher.*`. */
export function areaFilter(area: AuditArea): string {
  return AUDIT_AREAS[area].map((prefix) => `action.like.${prefix}*`).join(',');
}

/** The typed days as a UTC range, `to` inclusive. The server does not know the admin's time
 * zone, so days are UTC days; the table shows each time in the device's zone. */
export function dayRange(from: string, to: string): { gte: string | null; lt: string | null } {
  const gte = from ? `${from}T00:00:00.000Z` : null;
  let lt: string | null = null;
  if (to) {
    const end = new Date(`${to}T00:00:00.000Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    lt = end.toISOString();
  }
  return { gte, lt };
}

export function auditPageCount(total: number): number {
  return Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE));
}

function flatten(value: unknown, path: string, out: string[]): void {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, inner] of Object.entries(value)) {
      flatten(inner, path ? `${path}.${key}` : key, out);
    }
    return;
  }
  out.push(`${path}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
}

/** A short line of the entry's data for the table: `role: parent · new.version: v2`. */
export function summarizeData(data: unknown, max = 120): string {
  if (data === null || typeof data !== 'object') return '';
  const parts: string[] = [];
  flatten(data, '', parts);
  const text = parts.join(' · ');
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
