import Link from 'next/link';

import type { AddChildForm } from '@/features/add-child';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { Pager } from '@/ui/pager';
import { RetryError } from '@/ui/retry-error';
import { AddChild } from '../components/add-child';
import { InvitePerson } from '../components/invite-person';
import { PeopleFiltersBar } from '../components/people-filters';
import { PeopleTable } from '../components/people-table';
import type { AddChildAction, InvitePersonAction } from '../model/actions';
import type { InvitePersonInput } from '../model/schemas';
import type { ActionResult } from '@/lib/results';
import {
  PEOPLE_PATH,
  peopleHref,
  peoplePageCount,
  personHref,
  type PeopleFilters,
} from '../model/filters';
import type { GuardianConsentText, PeopleState } from '../model/types';

const t = strings.people;

interface Invite {
  values: InvitePersonInput;
  failure?: ActionResult<never>;
}

interface PeopleScreenProps {
  state: PeopleState;
  filters: PeopleFilters;
  /** "Invite a teacher" (review E-5); left out while the page is loading and while
   * `feature.teachers` is off, which also hides the Teachers tab. */
  inviteTeacher?: InvitePersonAction;
  /** "Invite a parent" (adr 0130); left out while the parent area of the website is off. */
  inviteParent?: InvitePersonAction;
  /** "Add a child" to the admin's own account; left out while the page is loading. */
  ownChildren?: { adminId: string; addChild: AddChildAction; consent: GuardianConsentText | null };
  /** For the gallery: a dialog open, filled in, after an answer. */
  initialInvite?: Invite;
  initialParentInvite?: Invite;
  initialChild?: { values: AddChildForm; failure?: ActionResult<never> };
}

/** Everyone with an account: role tabs, search, the table and its pages, in each state. */
function PeopleScreen({
  state,
  filters,
  inviteTeacher,
  inviteParent,
  ownChildren,
  initialInvite,
  initialParentInvite,
  initialChild,
}: PeopleScreenProps) {
  const filtered = Boolean(filters.q || filters.role);
  const empty = filtered ? (
    <EmptyState
      title={t.noMatchTitle}
      body={t.noMatchBody}
      action={
        <Button asChild variant="secondary">
          <Link href={PEOPLE_PATH}>{t.clearSearch}</Link>
        </Button>
      }
    />
  ) : (
    <EmptyState
      title={t.emptyTitle}
      body={t.emptyBody}
      action={
        inviteTeacher ? (
          <InvitePerson who="teacher" action={inviteTeacher} variant="secondary" />
        ) : null
      }
    />
  );
  const pages = state.kind === 'ready' ? peoplePageCount(state.page.total) : 1;

  return (
    <>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {ownChildren ? (
              <>
                <Button asChild variant="tertiary">
                  <Link href={personHref(ownChildren.adminId)}>{t.ownChildren}</Link>
                </Button>
                <AddChild
                  action={ownChildren.addChild}
                  consent={ownChildren.consent}
                  initial={initialChild}
                />
              </>
            ) : null}
            {inviteTeacher ? (
              <InvitePerson
                who="teacher"
                action={inviteTeacher}
                variant={inviteParent ? 'secondary' : 'primary'}
                initial={initialInvite}
              />
            ) : null}
            {inviteParent ? (
              <InvitePerson who="parent" action={inviteParent} initial={initialParentInvite} />
            ) : null}
          </div>
        }
      />
      <PeopleFiltersBar filters={filters} teachers={inviteTeacher !== undefined} />
      {state.kind === 'error' ? (
        <RetryError title={t.errorTitle} body={t.errorBody} code={state.code} />
      ) : (
        <>
          <PeopleTable
            rows={state.kind === 'ready' ? state.page.rows : []}
            loading={state.kind === 'loading'}
            empty={empty}
          />
          {state.kind === 'ready' && state.page.total > 0 ? (
            <Pager
              summary={t.count(state.page.rows.length, state.page.total)}
              page={filters.page}
              pages={pages}
              pageLabel={t.page(filters.page, pages)}
              previousLabel={t.previous}
              nextLabel={t.next}
              hrefFor={(page) => peopleHref({ ...filters, page })}
            />
          ) : null}
        </>
      )}
    </>
  );
}

export { PeopleScreen };
