import { strings } from '@/strings';
import { LocalTime } from '@/ui/local-time';
import { Notice } from '@/ui/notice';
import { PageHeader } from '@/ui/page-header';
import { BuyPro, type BuyProProps } from '../components/buy-pro';
import { ManagePro, type ManageProProps } from '../components/manage-pro';
import type { PlanPage } from '../model/plan';

const t = strings.billing;

export type PlanActions = Pick<BuyProProps, 'startCheckout'> &
  Pick<ManageProProps, 'changePlan' | 'cancelPlan'>;

interface PlanScreenProps {
  page: PlanPage;
  actions: PlanActions;
  /** Back from the payment provider's page: the payment is confirmed a moment later. */
  paid?: boolean;
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5 sm:p-6">
      <h2 className="text-ink type-heading">{title}</h2>
      <p className="max-w-[60ch] text-text-muted type-body-lg">{children}</p>
    </section>
  );
}

function Body({ page, actions }: PlanScreenProps) {
  switch (page.kind) {
    case 'free':
    case 'closed':
    case 'elsewhere':
      return <Message title={t[page.kind].title}>{t[page.kind].body}</Message>;
    case 'ending':
      return (
        <Message title={t.ending.title(page.names)}>
          <LocalTime iso={page.endsAt} mode="date" format={t.ending.body} />
        </Message>
      );
    case 'choose':
      return page.kids.length === 0 ? (
        <Message title={t.noKids.title}>{t.noKids.body}</Message>
      ) : (
        <BuyPro kids={page.kids} prices={page.prices} startCheckout={actions.startCheckout} />
      );
    case 'running':
      return (
        <ManagePro
          // What the server says now starts the form again after a change.
          key={JSON.stringify([page.kids, page.plan])}
          kids={page.kids}
          prices={page.prices}
          plan={page.plan}
          changePlan={actions.changePlan}
          cancelPlan={actions.cancelPlan}
        />
      );
  }
}

/** The parent's Plan page: what is open, which children have Pro, and paying for it. */
function PlanScreen({ page, actions, paid = false }: PlanScreenProps) {
  return (
    <>
      <PageHeader title={t.title} />
      {paid && page.kind === 'choose' ? (
        <Notice tone="success" className="mb-6">
          {t.paid}
        </Notice>
      ) : null}
      <Body page={page} actions={actions} />
    </>
  );
}

export { PlanScreen };
