'use client';

import type { WebChangePlanResponse } from '@ig-skool/shared';
import * as React from 'react';

import { fail, type ActionResult } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { formatDate } from '@/lib/dates';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { ConfirmDialog } from '@/ui/confirm-dialog';
import { LocalTime } from '@/ui/local-time';
import { Notice } from '@/ui/notice';
import { useToast } from '@/ui/toast';
import type { ChoiceInput } from '../api/actions';
import {
  previewChange,
  priceOf,
  type ChangePreview,
  type PlanKid,
  type Prices,
  type RunningPlan,
} from '../model/plan';
import { CancelPro, type CancelProProps } from './cancel-pro';
import { ChoiceForm } from './choice-form';

const t = strings.billing;

export interface ManageProProps extends CancelProProps {
  kids: PlanKid[];
  prices: Prices;
  plan: RunningPlan;
  changePlan: (input: ChoiceInput) => Promise<ActionResult<WebChangePlanResponse>>;
}

/** What saving would do, in one sentence; null when nothing would change. */
function consequence(preview: ChangePreview, plan: RunningPlan): string | null {
  const { kind, nowCents, renewalCents, moves } = preview;
  const price = renewalCents === null ? '' : t.choice.price[plan.interval](renewalCents);
  if (kind === 'upgrade_now') return t.manage.upgrade(nowCents, price);
  if (kind === 'clear_pending') return t.manage.clear;
  if (kind === 'at_renewal') return t.manage.atRenewal(formatDate(plan.renewsAt));
  if (kind === 'kids_now') return moves > 0 ? t.manage.moves(moves, plan.movesLeft) : t.manage.fill;
  return null;
}

/** The plan that runs: who has Pro, when it renews, and choosing again. */
function ManagePro({ kids, prices, plan, changePlan, cancelPlan }: ManageProProps) {
  const seated = kids.filter((k) => k.seat).map((k) => k.id);
  const start = plan.pending ?? { kids: seated, interval: plan.interval };
  const [chosen, setChosen] = React.useState<readonly string[]>(start.kids);
  const [interval, setInterval] = React.useState(start.interval);
  const [preview, setPreview] = React.useState<ChangePreview | null>(null);
  const toast = useToast();
  const { run, pending, result } = useServerAction(changePlan, () => fail('network'), {
    exclusive: true,
  });

  const choice = { kids: chosen, interval };
  const names = (ids: readonly string[]) =>
    kids.filter((k) => ids.includes(k.id)).map((k) => k.name);
  const touched =
    interval !== start.interval ||
    chosen.length !== start.kids.length ||
    chosen.some((id) => !start.kids.includes(id));
  const current = priceOf(
    { kids: Array<string>(plan.seats).fill(''), interval: plan.interval },
    prices,
  );
  const text = preview && consequence(preview, plan);
  const movesShort = preview !== null && preview.moves > plan.movesLeft;

  const open = () => setPreview(previewChange(plan, kids, choice, prices, new Date()));
  const save = async () => {
    const done = await run({ kidIds: [...chosen], interval });
    if (done?.ok) toast({ title: t.manage.done[done.data.change], tone: 'success' });
    return done !== null;
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-ink type-heading">{t.manage.title(names(seated))}</h2>
        <p className="text-text-muted type-body">
          {current === null ? null : `${t.choice.price[plan.interval](current)}. `}
          <LocalTime iso={plan.renewsAt} mode="date" format={t.manage.renews} />
        </p>
        {plan.seats > seated.length ? (
          <Notice>{t.manage.empty(plan.seats - seated.length)}</Notice>
        ) : null}
        {plan.paymentFailed ? <Notice tone="error">{t.manage.failed}</Notice> : null}
        {plan.pending ? (
          <Notice>{t.manage.pending(names(plan.pending.kids), plan.pending.interval)}</Notice>
        ) : null}
      </section>
      <section className="flex flex-col gap-6 rounded-card border border-line bg-surface p-5 sm:p-6">
        <ChoiceForm
          kids={kids}
          chosen={[...chosen]}
          onChosen={setChosen}
          interval={interval}
          onInterval={setInterval}
          priceFor={(option) => priceOf({ kids: chosen, interval: option }, prices)}
        />
        {result && !result.ok ? <Notice tone="error">{strings.errors[result.code]}</Notice> : null}
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <Button disabled={chosen.length === 0 || (!touched && !plan.pending)} onClick={open}>
            {t.manage.save}
          </Button>
          <CancelPro cancelPlan={cancelPlan} endsAt={plan.renewsAt} />
        </div>
      </section>
      {preview ? (
        <ConfirmDialog
          open
          onOpenChange={(next) => !next && setPreview(null)}
          title={text ? t.manage.confirmTitle(names(chosen)) : t.manage.refusedTitle}
          body={movesShort ? strings.errors.seat_moves_used : (text ?? t.manage.refused)}
          confirmLabel={text && !movesShort ? t.manage.confirm : t.manage.close}
          cancelLabel={t.manage.back}
          tone="primary"
          pending={pending}
          onConfirm={text && !movesShort ? save : () => Promise.resolve(true)}
        />
      ) : null}
    </div>
  );
}

export { ManagePro };
