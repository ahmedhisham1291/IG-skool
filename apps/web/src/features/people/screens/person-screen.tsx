import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { auditHref } from '@/features/reports';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { LocalTime } from '@/ui/local-time';
import { PageHeader } from '@/ui/page-header';
import { AddChild } from '../components/add-child';
import { ChildAccess } from '../components/child-pro';
import { FamilyTable } from '../components/family-table';
import { PersonActionsPanel } from '../components/person-actions';
import { RecordNote } from '../components/record-note';
import { PersonStatus } from '../components/person-status';
import type { ChildCode, PeopleActions } from '../model/actions';
import { PEOPLE_PATH, personHref } from '../model/filters';
import { personName, type PeopleSwitches } from '../model/person';
import type { AddChildForm } from '../model/schemas';
import type { Family, GuardianConsentText, Person, PersonDetail } from '../model/types';

const t = strings.people;

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-line py-3 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:gap-6">
      <dt className="text-text-muted type-body sm:w-36 sm:shrink-0">{label}</dt>
      <dd className="text-ink type-body">{children}</dd>
    </div>
  );
}

function secondStepText(person: Person): string {
  if (person.role === 'kid') return t.person.kidSecondStep;
  if (person.secondSteps.length === 0) return t.person.noSecondStep;
  return person.secondSteps.map((s) => t.person.secondSteps[s]).join(', ');
}

function Details({ detail }: { detail: PersonDetail }) {
  const { person, grant = null, disabled = null, freePeriod = false } = detail;
  return (
    <section
      aria-labelledby="person-details-heading"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6"
    >
      <h2 id="person-details-heading" className="text-ink type-heading">
        {t.person.details}
      </h2>
      <dl className="flex flex-col">
        {person.email ? <Detail label={t.person.email}>{person.email}</Detail> : null}
        {person.username ? <Detail label={t.person.username}>@{person.username}</Detail> : null}
        <Detail label={t.person.role}>{strings.panel.roles[person.role]}</Detail>
        {person.parentId && person.parentName !== null ? (
          <Detail label={t.person.parent}>
            <Link
              href={personHref(person.parentId)}
              className="text-sky-deep hover:underline hover:underline-offset-4"
            >
              {person.parentName || t.person.parent}
            </Link>
          </Detail>
        ) : null}
        <Detail label={t.person.joined}>
          <LocalTime iso={person.createdAt} mode="date" />
        </Detail>
        <Detail label={t.person.lastSignIn}>
          {person.lastSignInAt ? <LocalTime iso={person.lastSignInAt} /> : t.table.never}
        </Detail>
        {person.deactivatedAt ? (
          <Detail label={t.disable.label}>
            <LocalTime iso={person.deactivatedAt} />
            {disabled ? <RecordNote record={disabled} /> : null}
          </Detail>
        ) : null}
        {person.role === 'kid' ? (
          <Detail label={t.pro.label}>
            <ChildAccess person={person} grant={grant} freePeriod={freePeriod} />
          </Detail>
        ) : null}
        <Detail label={t.person.secondStep}>{secondStepText(person)}</Detail>
      </dl>
      <Link
        href={auditHref({ entity: person.id })}
        className="inline-flex min-h-11 items-center self-start text-sky-deep type-body hover:underline hover:underline-offset-4"
      >
        {t.person.auditLink}
      </Link>
    </section>
  );
}

/** Who may get a child here: a parent whose account works, or the admin who is looking. */
function mayAddChild(person: Person, viewerId: string): boolean {
  if (person.deactivatedAt) return false;
  return person.role === 'parent' || (person.role === 'admin' && person.id === viewerId);
}

interface AddChildHere {
  addChild: PeopleActions['addChild'];
  consent: GuardianConsentText | null;
  /** For the gallery: the dialog open and filled in. */
  initial?: { values: AddChildForm };
}

function FamilySection({
  family,
  person,
  own,
  add,
}: {
  family: Family;
  person: Person;
  own: boolean;
  add: AddChildHere | null;
}) {
  const members = [...(family.parent ? [family.parent] : []), ...family.kids];
  return (
    <section aria-labelledby="family-heading" className="mt-8 flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id="family-heading" className="text-ink type-heading">
            {own ? t.family.ownTitle : t.family.title}
          </h2>
          <p className="text-text-muted type-body">
            {own ? t.family.ownDescription : t.family.description}{' '}
            {family.kids.length === 0 ? t.family.noKids : null}
          </p>
        </div>
        {add ? (
          <AddChild
            action={add.addChild}
            consent={add.consent}
            initial={add.initial}
            parent={
              own
                ? undefined
                : {
                    id: person.id,
                    name: personName(person),
                    ...(person.invitePending && person.email
                      ? { unconfirmedEmail: person.email }
                      : {}),
                  }
            }
          />
        ) : null}
      </div>
      <FamilyTable members={members} currentId={person.id} />
    </section>
  );
}

/** One account: who they are, what an admin can change, and their family. */
function PersonScreen({
  detail,
  viewerId,
  switches,
  consent,
  actions,
  initialCode,
  initialPro,
  initialDisable,
  initialChild,
}: {
  detail: PersonDetail;
  viewerId: string;
  switches?: PeopleSwitches;
  /** The consent text a new child needs; null when none is published. */
  consent: GuardianConsentText | null;
  actions: PeopleActions;
  /** For the gallery: a sign-in code shown, the question about Pro, or "Add a child" open. */
  initialCode?: ChildCode;
  initialPro?: boolean;
  initialDisable?: boolean;
  initialChild?: { values: AddChildForm };
}) {
  const { person, family } = detail;
  const own = person.role === 'admin' && person.id === viewerId;
  // Another admin's page has a family only when they have children of their own.
  const showFamily = family && (person.role !== 'admin' || own || family.kids.length > 0);
  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={PEOPLE_PATH}
            className="inline-flex min-h-11 items-center gap-1 text-sky-deep hover:underline hover:underline-offset-4"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {t.person.back}
          </Link>
        }
        title={personName(person)}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <span className="text-ink type-body">{strings.panel.roles[person.role]}</span>
            <PersonStatus person={person} />
          </span>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Details detail={detail} />
        <PersonActionsPanel
          person={person}
          viewerId={viewerId}
          switches={switches}
          actions={actions}
          grant={detail.grant}
          freePeriod={detail.freePeriod}
          initialCode={initialCode}
          initialPro={initialPro}
          initialDisable={initialDisable}
        />
      </div>
      {showFamily ? (
        <FamilySection
          family={family}
          person={person}
          own={own}
          add={
            mayAddChild(person, viewerId)
              ? { addChild: actions.addChild, consent, initial: initialChild }
              : null
          }
        />
      ) : null}
    </>
  );
}

function PersonNotFound() {
  return (
    <EmptyState
      title={t.person.notFoundTitle}
      body={t.person.notFoundBody}
      action={
        <Button asChild variant="secondary">
          <Link href={PEOPLE_PATH}>{t.person.backToList}</Link>
        </Button>
      }
    />
  );
}

export { PersonNotFound, PersonScreen };
