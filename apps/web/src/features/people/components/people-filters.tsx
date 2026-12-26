import { ROLES } from '@ig-skool/shared';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Field, Input } from '@/ui/field';
import { LinkTabs } from '@/ui/link-tabs';
import { PEOPLE_PATH, PEOPLE_SEARCH_MAX, peopleHref, type PeopleFilters } from '../model/filters';

const t = strings.people;

/** Role tabs (they keep the search) and the search box as a plain GET form. */
function PeopleFiltersBar({ filters, teachers }: { filters: PeopleFilters; teachers: boolean }) {
  const tabs = [
    { id: 'all', href: peopleHref({ q: filters.q }), label: t.roleTabs.all },
    ...ROLES.filter((role) => teachers || role !== 'teacher').map((role) => ({
      id: role,
      href: peopleHref({ q: filters.q, role }),
      label: t.roleTabs[role],
    })),
  ];
  return (
    <>
      <LinkTabs tabs={tabs} current={filters.role ?? 'all'} label={t.roleTabs.label} />
      <form
        action={PEOPLE_PATH}
        method="get"
        role="search"
        aria-label={t.search.label}
        className="mb-6 flex max-w-[640px] items-end gap-3"
      >
        {filters.role ? <input type="hidden" name="role" value={filters.role} /> : null}
        <Field label={t.search.field} className="flex-1">
          {(control) => (
            <Input
              {...control}
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder={t.search.placeholder}
              maxLength={PEOPLE_SEARCH_MAX}
              autoComplete="off"
            />
          )}
        </Field>
        <Button type="submit" variant="secondary" size="lg">
          {t.search.submit}
        </Button>
      </form>
    </>
  );
}

export { PeopleFiltersBar };
