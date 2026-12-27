import Link from 'next/link';

import type { ComponentProps } from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { PageHeader } from '@/ui/page-header';
import { AddMyChild } from '../components/add-my-child';
import { SubjectRows } from '../components/subject-rows';
import { PARENT_ROUTES } from '../model/routes';
import type { ChildSummary } from '../model/types';

const t = strings.parent;

function ChildCard({ child }: { child: ChildSummary }) {
  const heading = `child-${child.id}`;
  return (
    <section
      aria-labelledby={heading}
      className="flex flex-col gap-6 rounded-card border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col">
          <h2 id={heading} className="truncate text-ink type-heading">
            {child.name}
          </h2>
          {child.schoolYear ? (
            <p className="text-text-muted type-body">{t.year(child.schoolYear)}</p>
          ) : null}
        </div>
        <Button asChild variant="secondary">
          <Link href={PARENT_ROUTES.child(child.id)} aria-label={t.openLabel(child.name)}>
            {t.open}
          </Link>
        </Button>
      </div>
      <SubjectRows subjects={child.subjects} />
    </section>
  );
}

interface FamilyScreenProps {
  // The name is `kids`, not `children`, which React keeps for the content of an element.
  kids: ChildSummary[];
  addChild: ComponentProps<typeof AddMyChild>;
  /** The app's store pages; the sign-in help offers those that are set. */
  stores?: { apple: string | null; google: string | null };
}

/** How a child gets into the app: the code is made there, not on the website. */
function ChildSignIn({ stores }: Pick<FamilyScreenProps, 'stores'>) {
  const links = [
    { href: stores?.apple, label: strings.front.appStore },
    { href: stores?.google, label: strings.front.playStore },
  ].flatMap(({ href, label }) => (href ? [{ href, label }] : []));
  return (
    <section aria-labelledby="child-sign-in" className="flex flex-col gap-4 pt-8">
      <div className="flex max-w-[640px] flex-col gap-2">
        <h2 id="child-sign-in" className="text-ink type-heading">
          {t.childSignIn.title}
        </h2>
        <p className="text-text-muted type-body">{t.childSignIn.body}</p>
      </div>
      {links.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {links.map((link) => (
            <Button key={link.href} asChild variant="secondary">
              <a href={link.href}>{link.label}</a>
            </Button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/** The parent's home: every child with their progress in each subject, and "Add a child". */
function FamilyScreen({ kids, addChild, stores }: FamilyScreenProps) {
  const add = <AddMyChild {...addChild} />;
  const none = kids.length === 0;
  return (
    <>
      <PageHeader
        title={t.title}
        description={none ? undefined : t.body}
        actions={none ? undefined : add}
      />
      {none ? (
        <EmptyState title={t.empty.title} body={t.empty.body} action={add} />
      ) : (
        <div className="flex flex-col gap-6">
          {kids.map((child) => (
            <ChildCard key={child.id} child={child} />
          ))}
        </div>
      )}
      <ChildSignIn stores={stores} />
    </>
  );
}

export { FamilyScreen };
