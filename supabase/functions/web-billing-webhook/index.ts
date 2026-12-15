// web-billing-webhook: verify, fetch, apply, respond (see logic.ts). Deployed without the JWT
// check (config.jsonc), because the provider signs its requests instead.
import { liveDeps, liveLogger } from '../_shared/live.ts';
import { createWebhookHandler } from './logic.ts';

Deno.serve(
  createWebhookHandler(() => {
    const deps = liveDeps();
    return {
      webPayments: deps.webPayments,
      webBilling: deps.webBilling,
      store: deps.store,
      now: () => new Date(),
      log: liveLogger(),
    };
  }),
);
