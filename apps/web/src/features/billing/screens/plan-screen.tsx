import type { ParentBillingState } from '@ig-skool/shared';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { ROUTES } from '@/lib/access/routes';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { LocalTime } from '@/ui/local-time';
import { Notice } from '@/ui/notice';
import { PageHeader } from '@/ui/page-header';
import { PlanOptions, type SubscribeAction } from '../components/plan-options';
import type { PlanView } from '../model/offer';

const t = strings.billing;

type Kid = ParentBillingState['kids'][number];

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5 sm:p-6">
      <h2 className="text-ink type-heading">{title}</h2>
      <div className="flex flex-col gap-1 text-text-muted type-body-lg">{children}</div>
    </section>
  );
}

/** A sentence that ends in a date of the reader's own time zone. */
function Until({ text, at }: { text: string; at: string | null }) {
  return at ? (
    <p>
      {text} <LocalTime iso={at} mode="date" />
    </p>
  ) : null;
}

function CurrentPlan({ state }: { state: ParentBillingState }) {
  const late = state.status === 'in_grace' || state.status === 'billing_retry';
  return (
    <Card title={t.plan(state.level)}>
      <p>{t.covers(state.level)}</p>
      <Until text={late ? t.current.renewalDue : t.current.renews} at={state.renews_at} />
      {state.pending_level ? <p>{t.current.pending(state.pending_level)}</p> : null}
      {state.route === 'apple' ? <p>{t.current.apple}</p> : null}
    </Card>
  );
}

function KidAccess({ kid, free }: { kid: Kid; free: boolean }) {
  if (free) return <>{t.access.open}</>;
  if (kid.access === 'trial') return <Until text={t.access.trial} at={kid.access_ends_at} />;
  return <>{t.access[kid.access]}</>;
}

function Body({
  state,
  view,
  subscribe,
}: {
  state: ParentBillingState;
  view: PlanView;
  subscribe: SubscribeAction;
}) {
  if (view.kind === 'current') return <CurrentPlan state={state} />;
  if (view.kind === 'ending') {
    return (
      <Card title={t.title}>
        <Until text={t.current.ends} at={view.until} />
      </Card>
    );
  }
  if (view.kind !== 'offer') {
    const words = view.kind === 'free' ? t.free : t.closed;
    return (
      <Card title={words.title}>
        <p>{words.body}</p>
      </Card>
    );
  }
  if (view.options.some((plan) => plan.refusal === 'too_many_kids')) {
    return <Notice>{t.tooManyKids}</Notice>;
  }
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-ink type-heading">{t.choose}</h2>
        <p className="text-text-muted type-body-lg">{t.chooseBody(state.kids.length)}</p>
      </div>
      <PlanOptions options={view.options} subscribe={subscribe} />
    </section>
  );
}

interface PlanScreenProps {
  state: ParentBillingState;
  view: PlanView;
  subscribe: SubscribeAction;
  /** Back from the provider's payment page: the plan arrives by its message to our server. */
  returned?: boolean;
}

/** The family's plan: what it has now, and the plans on sale when there are any. */
function PlanScreen({ state, view, subscribe, returned = false }: PlanScreenProps) {
  return (
    <>
      <PageHeader title={t.title} />
      <div className="flex flex-col gap-8">
        {returned && view.kind !== 'current' ? (
          <div className="flex flex-col items-start gap-3">
            <Notice>{t.returned}</Notice>
            <Button asChild variant="secondary">
              <Link href={`${ROUTES.plan}?paid=1`}>{t.refresh}</Link>
            </Button>
          </div>
        ) : null}
        <Body state={state} view={view} subscribe={subscribe} />
        <section className="flex flex-col gap-4">
          <h2 className="text-ink type-heading">{t.children}</h2>
          {state.kids.length === 0 ? (
            <p className="text-text-muted type-body-lg">{t.noChildren}</p>
          ) : (
            <ul className="divide-y divide-line rounded-card border border-line bg-surface">
              {state.kids.map((kid) => (
                <li
                  key={kid.id}
                  className="flex min-h-14 items-center justify-between gap-6 px-5 py-3 text-text-muted type-body"
                >
                  <span className="text-ink type-body-lg">{kid.first_name}</span>
                  <KidAccess kid={kid} free={state.free_period} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export { PlanScreen };
