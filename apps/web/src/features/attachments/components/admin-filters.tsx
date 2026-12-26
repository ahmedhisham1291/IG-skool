import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Select } from '@/ui/controls';
import { Field } from '@/ui/field';
import {
  ADMIN_ATTACHMENTS_PATH,
  hasAdminFilters,
  type AdminAttachmentsPage,
  type AdminFilters,
  type Option,
} from '../model/admin';

const t = strings.attachments.admin;

function Choice({
  label,
  name,
  any,
  options,
  value,
}: {
  label: string;
  name: keyof AdminFilters;
  any: string;
  options: Option[];
  value: string | null;
}) {
  return (
    <Field label={label}>
      {(control) => (
        <Select {...control} name={name} defaultValue={value ?? ''}>
          <option value="">{any}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </Select>
      )}
    </Field>
  );
}

/** Lesson, class and student as a plain GET form, so a filtered list has its own address. */
function AdminAttachmentFilters({
  filters,
  options,
  classes,
}: {
  filters: AdminFilters;
  /** The class filter, only while `feature.teachers` is on. */
  classes: boolean;
  options: Pick<AdminAttachmentsPage, 'lessons' | 'classes' | 'kids'> | null;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4">
      <form
        action={ADMIN_ATTACHMENTS_PATH}
        method="get"
        role="search"
        aria-label={t.filtersLabel}
        className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
      >
        <Choice
          label={t.lesson}
          name="lesson"
          any={t.anyLesson}
          options={options?.lessons ?? []}
          value={filters.lesson}
        />
        {classes ? (
          <Choice
            label={t.class}
            name="class"
            any={t.anyClass}
            options={options?.classes ?? []}
            value={filters.class}
          />
        ) : null}
        <Choice
          label={t.kid}
          name="kid"
          any={t.anyKid}
          options={options?.kids ?? []}
          value={filters.kid}
        />
        <Button type="submit" variant="secondary" size="lg">
          {t.apply}
        </Button>
      </form>
      {hasAdminFilters(filters) ? (
        <Link
          href={ADMIN_ATTACHMENTS_PATH}
          className="inline-flex min-h-11 items-center self-start text-sky-deep hover:underline hover:underline-offset-4"
        >
          {t.clear}
        </Link>
      ) : null}
    </div>
  );
}

export { AdminAttachmentFilters };
