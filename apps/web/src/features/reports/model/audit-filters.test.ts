import { describe, expect, it } from 'vitest';

import {
  areaFilter,
  auditHref,
  dayRange,
  hasAuditFilters,
  parseAuditFilters,
  summarizeData,
} from './audit-filters';

const id = '10000000-0000-4000-8000-00000000000A';

describe('audit filters', () => {
  it('reads known values only', () => {
    expect(
      parseAuditFilters({ area: 'accounts', actor: id, entity: 'free_period', from: '2026-12-01' }),
    ).toEqual({
      area: 'accounts',
      actor: id.toLowerCase(),
      entity: 'free_period',
      from: '2026-12-01',
      to: '',
      tz: '',
      page: 1,
    });
    const junk = parseAuditFilters({
      area: 'everything',
      actor: 'me',
      entity: 'a,b);drop',
      from: '2026-13-45',
      to: 'tomorrow',
      page: 'x',
    });
    expect(hasAuditFilters(junk)).toBe(false);
  });

  it('builds the PostgREST filter of an area from its action prefixes', () => {
    expect(areaFilter('content')).toBe('action.like.content.*');
    expect(areaFilter('accounts')).toContain('action.like.user.*,action.like.teacher.*');
  });

  it('turns days into a UTC range that includes the last day', () => {
    expect(dayRange('2026-12-01', '2026-12-31', 'UTC')).toEqual({
      gte: '2026-12-01T00:00:00.000Z',
      lt: '2027-01-01T00:00:00.000Z',
    });
    expect(dayRange('', '', 'UTC')).toEqual({ gte: null, lt: null });
  });

  it('takes the days in the admin’s own time zone (E-8)', () => {
    // Cairo in December is UTC+02:00: 14 December there runs from 22:00 UTC on the 13th.
    const cairo = { gte: '2026-12-13T22:00:00.000Z', lt: '2026-12-14T22:00:00.000Z' };
    expect(dayRange('2026-12-14', '2026-12-14', 'Africa/Cairo')).toEqual(cairo);
    expect(dayRange('2026-12-14', '2026-12-14', 'Etc/GMT-2')).toEqual(cairo);
    expect(dayRange('2026-12-14', '2026-12-14', 'UTC')).toEqual({
      gte: '2026-12-14T00:00:00.000Z',
      lt: '2026-12-15T00:00:00.000Z',
    });
    // A zone with summer time: each day takes the offset it has on that day.
    expect(dayRange('2026-07-01', '2026-12-01', 'Europe/London')).toEqual({
      gte: '2026-06-30T23:00:00.000Z',
      lt: '2026-12-02T00:00:00.000Z',
    });
    // Without a zone (no script ran in the browser) the days are UTC days.
    expect(dayRange('2026-12-14', '', '')).toEqual({ gte: '2026-12-14T00:00:00.000Z', lt: null });
  });

  it('keeps only a real time zone name from the address', () => {
    expect(parseAuditFilters({ tz: 'Africa/Cairo' }).tz).toBe('Africa/Cairo');
    expect(parseAuditFilters({ tz: 'UTC' }).tz).toBe('UTC');
    for (const junk of ['Mars/Olympus', '../etc', '+02:00', 'a'.repeat(80), 'Africa/Cairo;drop']) {
      expect(parseAuditFilters({ tz: junk }).tz).toBe('');
    }
    expect(hasAuditFilters(parseAuditFilters({ tz: 'Africa/Cairo' }))).toBe(false);
    expect(auditHref({ from: '2026-12-14', tz: 'Africa/Cairo', page: 2 })).toBe(
      '/admin/reports/audit?from=2026-12-14&tz=Africa%2FCairo&page=2',
    );
  });

  it('writes addresses without defaults and short data lines', () => {
    expect(auditHref({})).toBe('/admin/reports/audit');
    expect(auditHref({ entity: 'free_period', page: 2 })).toBe(
      '/admin/reports/audit?entity=free_period&page=2',
    );
    expect(summarizeData({})).toBe('');
    expect(summarizeData({ role: 'parent' })).toBe('role: parent');
    expect(summarizeData({ new: { version: 'v2', length: 9 }, emailed: false })).toBe(
      'new.version: v2, new.length: 9, emailed: false',
    );
    expect(summarizeData({ text: 'x'.repeat(500) }, 20)).toHaveLength(20);
  });
});
