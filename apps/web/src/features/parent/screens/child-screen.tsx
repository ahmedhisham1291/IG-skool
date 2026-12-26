import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { LinkTabs } from '@/ui/link-tabs';
import { PageHeader } from '@/ui/page-header';
import { AttemptList } from '../components/attempt-list';
import { BookList } from '../components/book-list';
import { ChildConsent } from '../components/child-consent';
import { SubjectRows } from '../components/subject-rows';
import { PARENT_ROUTES } from '../model/routes';
import type { ChildDetail } from '../model/types';

const t = strings.parent;

/** One child: their numbers in each subject, then every lesson or every quiz and exam try. */
function ChildScreen({ detail: { child, consent, view } }: { detail: ChildDetail }) {
  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={PARENT_ROUTES.home}
            className="inline-flex min-h-11 items-center gap-1 hover:text-ink"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
            {t.title}
          </Link>
        }
        title={child.name}
        description={child.schoolYear ? t.year(child.schoolYear) : undefined}
      />
      <section
        aria-label={t.summary}
        className="mb-8 rounded-card border border-line bg-surface p-5 sm:p-6"
      >
        <SubjectRows subjects={child.subjects} />
      </section>
      <LinkTabs
        label={t.views}
        current={view.tab}
        tabs={(['lessons', 'attempts'] as const).map((tab) => ({
          id: tab,
          href: PARENT_ROUTES.child(child.id, tab),
          label: t.tabs[tab],
        }))}
      />
      {view.tab === 'lessons' ? (
        <BookList books={view.books} />
      ) : (
        <AttemptList kidId={child.id} attempts={view.attempts} />
      )}
      {consent ? <ChildConsent consent={consent} /> : null}
    </>
  );
}

/** Not found, or not the caller's: the same words, so an id in the address tells nothing. */
function ChildNotFound() {
  return (
    <EmptyState
      title={t.notFound.title}
      body={t.notFound.body}
      action={
        <Button asChild variant="secondary">
          <Link href={PARENT_ROUTES.home}>{t.notFound.action}</Link>
        </Button>
      }
    />
  );
}

export { ChildNotFound, ChildScreen };
