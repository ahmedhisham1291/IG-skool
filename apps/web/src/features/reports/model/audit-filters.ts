// The audit log's filters, kept in the address: an area (a group of action names), one actor,
// one changed record, a date range and the page.

export const AUDIT_PATH = '/admin/reports/audit';
export const AUDIT_PAGE_SIZE = 50;

/**
 * Action names start with their area: `content.update`, `user.deactivate`. Every name the server
 * writes is in one area here (audit-areas.test.ts reads them from the migrations and functions).
 */
export const AUDIT_AREAS = {
  content: ['content.'],
  video: ['video.'],
  attachment: ['attachment.'],
  settings: ['settings.'],
  accounts: [
    'user.',
    'teacher.',
    'parent.',
    'kid.',
    'family.',
    'class.',
    'account.',
    'two_step.',
    'email_code.',
    'device_code.',
    'kid_session.',
  ],
  payments: ['billing.', 'plans.'],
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
  /** The browser's IANA time zone that the form sends with the days; '' for UTC days. */
  tz: string;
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

const ZONE = /^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+){0,2}$/;

/** A time zone name the runtime knows (`Africa/Cairo`, `UTC`), or '' for anything else. */
function timeZone(value: string): string {
  if (value.length > 40 || !ZONE.test(value)) return '';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return value;
  } catch {
    return '';
  }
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
    tz: timeZone(first(params.tz)),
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
  if (filters.tz) params.set('tz', filters.tz);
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

/** How far the zone's wall clock is ahead of UTC at an instant, in milliseconds. */
function zoneOffset(instant: number, zone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(instant));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const wall = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
    part('second'),
  );
  return wall - Math.floor(instant / 1000) * 1000;
}

/** The instant a yyyy-mm-dd day starts in the zone (UTC when the zone is ''). The second pass
 * takes the offset of that instant itself, so a day next to a clock change starts right. */
function startOfDay(value: string, zone: string): string {
  const wall = Date.parse(`${value}T00:00:00.000Z`);
  if (!zone) return new Date(wall).toISOString();
  const guess = wall - zoneOffset(wall, zone);
  return new Date(wall - zoneOffset(guess, zone)).toISOString();
}

function nextDay(value: string): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/** The typed days as a range of instants, `to` inclusive. The days are the admin's own days:
 * the form sends the browser's time zone, and the table shows each time in that zone too. */
export function dayRange(
  from: string,
  to: string,
  zone: string,
): { gte: string | null; lt: string | null } {
  return {
    gte: from ? startOfDay(from, zone) : null,
    lt: to ? startOfDay(nextDay(to), zone) : null,
  };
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

/** A short line of the entry's data for the table: `role: parent, new.version: v2`. */
export function summarizeData(data: unknown, max = 120): string {
  if (data === null || typeof data !== 'object') return '';
  const parts: string[] = [];
  flatten(data, '', parts);
  const text = parts.join(', ');
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
