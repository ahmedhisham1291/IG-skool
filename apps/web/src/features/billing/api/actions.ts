'use server';

// Subscribe on the web (docs/adr/0085): an intent for the chosen plan, then the provider's own
// checkout page. The family, the price and every rule are the server's; this sends a plan's code.
import {
  AppError,
  billingIntentResponse,
  isFeatureOn,
  planCode,
  webCheckoutResponse,
} from '@ig-skool/shared';
import { headers } from 'next/headers';
import { z } from 'zod';

import { ROUTES } from '@/lib/access';
import { parentClient } from '@/lib/data/parent-client';
import { getFeatureSwitches } from '@/lib/feature-switches';
import { failureOf, ok, type ActionResult } from '@/lib/results';
import { callFunction } from '@/lib/supabase/functions';

const input = z.strictObject({ planCode });
export type SubscribeInput = z.input<typeof input>;

/** This site's address, as the browser sent it with the action; web-checkout checks it again. */
async function returnUrl(): Promise<string> {
  const origin = (await headers()).get('origin');
  if (!origin || !URL.canParse(origin)) throw new AppError('bad_request');
  return new URL(`${ROUTES.plan}?paid=1`, origin).toString();
}

/** Starts a checkout and answers the address to pay at. Nothing is charged here. */
export async function subscribe(request: SubscribeInput): Promise<ActionResult<{ url: string }>> {
  try {
    const parsed = input.safeParse(request);
    if (!parsed.success) throw new AppError('bad_request');
    const { supabase } = await parentClient();
    if (!isFeatureOn(await getFeatureSwitches(supabase), 'payments')) {
      throw new AppError('feature_off');
    }
    const intent = await callFunction(
      supabase,
      'billing-intent',
      { plan_code: parsed.data.planCode, provider: 'web' },
      billingIntentResponse,
    );
    const { checkout_url: url } = await callFunction(
      supabase,
      'web-checkout',
      { intent_id: intent.intent_id, return_url: await returnUrl() },
      webCheckoutResponse,
    );
    if (!/^https?:$/.test(new URL(url).protocol)) throw new AppError('internal');
    return ok({ url });
  } catch (error) {
    return failureOf(error);
  }
}
