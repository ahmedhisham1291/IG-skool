'use client';

import type { BillingInterval } from '@ig-skool/shared';

import { strings } from '@/strings';
import { CheckRow } from '@/ui/controls';
import type { PlanKid } from '../model/plan';

const t = strings.billing.choice;

interface ChoiceFormProps {
  kids: PlanKid[];
  chosen: string[];
  onChosen: (ids: string[]) => void;
  interval: BillingInterval;
  onInterval: (interval: BillingInterval) => void;
  /** The price of the chosen kids in each period; null when it is not on sale. */
  priceFor: (interval: BillingInterval) => number | null;
}

/** Which children get Pro, and how often to pay: all a parent chooses (docs/adr/0127). */
function ChoiceForm(props: ChoiceFormProps) {
  const { kids, chosen, onChosen, interval, onInterval, priceFor } = props;
  const toggle = (id: string, on: boolean) =>
    onChosen(kids.map((k) => k.id).filter((k) => (k === id ? on : chosen.includes(k))));
  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="mb-1 text-ink type-heading">{t.kids}</legend>
        {kids.map((kid) => (
          <CheckRow
            key={kid.id}
            label={kid.name}
            hint={kid.granted ? t.granted : undefined}
            checked={chosen.includes(kid.id)}
            onChange={(event) => toggle(kid.id, event.target.checked)}
          />
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-1 text-ink type-heading">{t.period}</legend>
        {(['month', 'year'] as const).map((option) => {
          const price = priceFor(option);
          return (
            <label key={option} className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
              <input
                type="radio"
                name="interval"
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-ink"
                checked={interval === option}
                onChange={() => onInterval(option)}
              />
              <span className="flex flex-col gap-0.5">
                <span className="text-ink type-body">{t.periods[option]}</span>
                {price === null ? null : (
                  <span className="text-text-muted tabular-nums type-caption">
                    {t.price[option](price)}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}

export { ChoiceForm };
