'use client';

import type { BillingInterval } from '@ig-skool/shared';
import * as React from 'react';

import { fail, type ActionResult } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { Notice } from '@/ui/notice';
import type { ChoiceInput } from '../api/actions';
import { priceOf, type PlanKid, type Prices } from '../model/plan';
import { ChoiceForm } from './choice-form';

const t = strings.billing;

export interface BuyProProps {
  kids: PlanKid[];
  prices: Prices;
  startCheckout: (input: ChoiceInput) => Promise<ActionResult<{ url: string }>>;
}

/** Choosing the children who get Pro, then the payment provider's own page. */
function BuyPro({ kids, prices, startCheckout }: BuyProProps) {
  const [chosen, setChosen] = React.useState<string[]>(() =>
    kids.filter((k) => k.seat).map((k) => k.id),
  );
  const [interval, setInterval] = React.useState<BillingInterval>('month');
  const { run, pending, result } = useServerAction(startCheckout, () => fail('network'), {
    exclusive: true,
  });
  const total = priceOf({ kids: chosen, interval }, prices);
  const names = kids.filter((k) => chosen.includes(k.id)).map((k) => k.name);

  return (
    <section className="flex flex-col gap-6 rounded-card border border-line bg-surface p-5 sm:p-6">
      <p className="max-w-[60ch] text-text-muted type-body-lg">{t.buy.body}</p>
      <ChoiceForm
        kids={kids}
        chosen={chosen}
        onChosen={setChosen}
        interval={interval}
        onInterval={setInterval}
        priceFor={(option) => priceOf({ kids: chosen, interval: option }, prices)}
      />
      <div className="flex flex-col gap-3 border-t border-line pt-5">
        <p className="text-ink type-body" aria-live="polite">
          {names.length === 0 || total === null
            ? t.buy.chooseOne
            : t.buy.summary(names, t.choice.price[interval](total))}
        </p>
        {result && !result.ok ? <Notice tone="error">{strings.errors[result.code]}</Notice> : null}
        <Button
          className="self-start"
          loading={pending}
          disabled={total === null}
          onClick={async () => {
            const done = await run({ kidIds: chosen, interval });
            if (done?.ok) window.location.assign(done.data.url);
          }}
        >
          {t.buy.submit}
        </Button>
        <p className="text-text-muted type-caption">{t.buy.card}</p>
      </div>
    </section>
  );
}

export { BuyPro };
