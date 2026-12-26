'use server';

// Paying for Pro on the website (docs/adr/0127). The parent chooses kids and a period; the server
// works out the plan and the price, and card details are typed on the provider's page only.

import {
  AppError,
  billingIntentResponse,
  webCancelResponse,
  webChangePlanResponse,
  webCheckoutResponse,
  type BillingInterval,
  type WebCancelResponse,
  type WebChangePlanResponse,
} from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

import { ROUTES } from '@/lib/access/routes';
import { parentClient } from '@/lib/data/parent-client';
import { failureOf, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';

export interface ChoiceInput {
  kidIds: string[];
  interval: BillingInterval;
}

const bodyOf = (input: ChoiceInput) => ({
  kid_ids: input.kidIds,
  billing_interval: input.interval,
});

/** The provider's page for a first payment. */
export async function startCheckout(input: ChoiceInput): Promise<ActionResult<{ url: string }>> {
  try {
    const { supabase } = await parentClient();
    const origin = (await headers()).get('origin');
    if (!origin) throw new AppError('bad_request');
    const intent = await callFunction(
      supabase,
      'billing-intent',
      { ...bodyOf(input), provider: 'web' },
      billingIntentResponse,
    );
    // web-checkout refuses a return address that is not this website's.
    const { checkout_url: url } = await callFunction(
      supabase,
      'web-checkout',
      { intent_id: intent.intent_id, return_url: `${origin}${ROUTES.plan}?paid=1` },
      webCheckoutResponse,
    );
    const target = new URL(url);
    if (target.protocol !== 'https:' && target.origin !== origin) throw new AppError('internal');
    return ok({ url });
  } catch (error) {
    return failureOf(error);
  }
}

/** Other kids, more kids, fewer kids or another period, for the plan that runs. */
export async function changePlan(input: ChoiceInput): Promise<ActionResult<WebChangePlanResponse>> {
  try {
    const { supabase } = await parentClient();
    const done = await callFunction(
      supabase,
      'web-change-plan',
      bodyOf(input),
      webChangePlanResponse,
    );
    revalidatePath(ROUTES.plan);
    return ok(done);
  } catch (error) {
    return failureOf(error);
  }
}

/** Stops the renewals; with `refund`, gives the last payment back and ends Pro now. */
export async function cancelPlan(input: {
  refund: boolean;
}): Promise<ActionResult<WebCancelResponse>> {
  try {
    const { supabase } = await parentClient();
    const done = await callFunction(
      supabase,
      'web-cancel',
      { refund: input.refund === true },
      webCancelResponse,
    );
    revalidatePath(ROUTES.plan);
    return ok(done);
  } catch (error) {
    return failureOf(error);
  }
}
