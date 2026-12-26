'use client';

import { useCallback } from 'react';

import { fail, type ActionResult } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import { formatPrice, type PlanOption } from '../model/offer';

const t = strings.billing;

export type SubscribeAction = (input: {
  planCode: string;
}) => Promise<ActionResult<{ url: string }>>;

/** The plans on sale as rows; Subscribe leads to the provider's own payment page. */
function PlanOptions({
  options,
  subscribe,
}: {
  options: PlanOption[];
  subscribe: SubscribeAction;
}) {
  const onThrow = useCallback(() => fail('network'), []);
  const { run, pending, result } = useServerAction(subscribe, onThrow, { exclusive: true });
  const leaving = result?.ok === true;

  async function choose(planCode: string) {
    const answer = await run({ planCode });
    if (answer?.ok) window.location.assign(answer.data.url);
  }

  return (
    <div>
      {result && !result.ok ? (
        <Notice tone="error" className="mb-4">
          {result.code === 'conflict' ? t.conflict : strings.errors[result.code]}
        </Notice>
      ) : null}
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {options.map((plan) => {
          const name = t.plan(plan.level);
          const price = t.price[plan.interval](formatPrice(plan.priceCents, plan.currency));
          return (
            <li
              key={plan.code}
              className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex flex-col">
                <span className="text-ink type-heading">{name}</span>
                <span className="text-text-muted type-body">{t.covers(plan.level)}</span>
              </span>
              <span className="flex items-center justify-between gap-6">
                <span className="whitespace-nowrap text-ink tabular-nums type-body-lg">
                  {price}
                </span>
                {plan.refusal ? (
                  <span className="text-text-muted type-body">{t.tooSmall}</span>
                ) : (
                  <Button
                    variant="secondary"
                    disabled={pending || leaving}
                    aria-label={t.subscribeLabel(name, price)}
                    onClick={() => void choose(plan.code)}
                  >
                    {t.subscribe}
                  </Button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export { PlanOptions };
