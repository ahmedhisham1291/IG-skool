import { QUESTION_TYPES } from '@ig-skool/shared';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Field, Input } from '@/ui/field';
import type { QuestionFilters } from '../model/filters';
import { QUESTION_ROUTES } from '../model/routes';
import { Select } from './controls';

/** Search and filters as a plain GET form: works before any script runs, and keeps the address. */
function FiltersBar({ filters }: { filters: QuestionFilters }) {
  const t = strings.questions.filters;
  return (
    <form
      action={QUESTION_ROUTES.bank}
      method="get"
      role="search"
      aria-label={t.label}
      className="mb-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto]"
    >
      <Field label={t.search}>
        {(control) => (
          <Input
            {...control}
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder={t.searchPlaceholder}
            maxLength={100}
          />
        )}
      </Field>
      <Field label={t.type}>
        {(control) => (
          <Select {...control} name="type" defaultValue={filters.type ?? ''}>
            <option value="">{t.anyType}</option>
            {QUESTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {strings.questions.types[type]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={t.tag}>
        {(control) => (
          <Input
            {...control}
            name="tag"
            defaultValue={filters.tag}
            placeholder={t.tagPlaceholder}
            maxLength={40}
          />
        )}
      </Field>
      <Field label={t.usage}>
        {(control) => (
          <Select {...control} name="usage" defaultValue={filters.usage}>
            <option value="all">{t.usageAll}</option>
            <option value="used">{t.usageUsed}</option>
            <option value="unused">{t.usageUnused}</option>
          </Select>
        )}
      </Field>
      <Button type="submit" variant="secondary" size="lg">
        {t.apply}
      </Button>
    </form>
  );
}

export { FiltersBar };
