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
    expect(dayRange('2026-12-01', '2026-12-31')).toEqual({
      gte: '2026-12-01T00:00:00.000Z',
      lt: '2027-01-01T00:00:00.000Z',
    });
    expect(dayRange('', '')).toEqual({ gte: null, lt: null });
  });

  it('writes addresses without defaults and short data lines', () => {
    expect(auditHref({})).toBe('/admin/reports/audit');
    expect(auditHref({ entity: 'free_period', page: 2 })).toBe(
      '/admin/reports/audit?entity=free_period&page=2',
    );
    expect(summarizeData({})).toBe('');
    expect(summarizeData({ role: 'parent' })).toBe('role: parent');
    expect(summarizeData({ new: { version: 'v2', length: 9 }, emailed: false })).toBe(
      'new.version: v2 · new.length: 9 · emailed: false',
    );
    expect(summarizeData({ text: 'x'.repeat(500) }, 20)).toHaveLength(20);
  });
});
