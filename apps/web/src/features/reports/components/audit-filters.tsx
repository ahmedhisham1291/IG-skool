import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Select } from '@/ui/controls';
import { Field, Input } from '@/ui/field';
import { DeviceTimeZoneInput } from '@/ui/local-time';
import {
  AUDIT_AREA_IDS,
  AUDIT_PATH,
  hasAuditFilters,
  type AuditFilters,
} from '../model/audit-filters';

const t = strings.reports.audit;

/** Area and dates as a plain GET form; an actor or record filter shows as a line above it. */
function AuditFiltersBar({
  filters,
  actorName,
}: {
  filters: AuditFilters;
  actorName: string | null;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4">
      <form
        action={AUDIT_PATH}
        method="get"
        role="search"
        aria-label={t.filtersLabel}
        className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
      >
        {filters.actor ? <input type="hidden" name="actor" value={filters.actor} /> : null}
        {filters.entity ? <input type="hidden" name="entity" value={filters.entity} /> : null}
        <DeviceTimeZoneInput name="tz" fallback={filters.tz} />
        <Field label={t.area}>
          {(control) => (
            <Select {...control} name="area" defaultValue={filters.area ?? ''}>
              <option value="">{t.anyArea}</option>
              {AUDIT_AREA_IDS.map((area) => (
                <option key={area} value={area}>
                  {t.areas[area]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label={t.from}>
          {(control) => <Input {...control} type="date" name="from" defaultValue={filters.from} />}
        </Field>
        <Field label={t.to}>
          {(control) => <Input {...control} type="date" name="to" defaultValue={filters.to} />}
        </Field>
        <Button type="submit" variant="secondary" size="lg">
          {t.apply}
        </Button>
      </form>
      {hasAuditFilters(filters) ? (
        <p className="flex flex-wrap items-center gap-x-4 text-text-muted type-body">
          {filters.actor ? <span>{t.byActor(actorName || t.unknownActor)}</span> : null}
          {filters.entity ? <span>{t.onEntity(filters.entity)}</span> : null}
          <Link
            href={AUDIT_PATH}
            className="inline-flex min-h-11 items-center text-sky-deep hover:underline hover:underline-offset-4"
          >
            {t.clear}
          </Link>
        </p>
      ) : null}
    </div>
  );
}

export { AuditFiltersBar };
