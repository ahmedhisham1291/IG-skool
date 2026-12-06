// send-notification: scheduled by pg_cron; checks the cron secret, parses, runs (see logic.ts).
import { liveScheduledDeps } from '../_shared/notify_live.ts';
import { createScheduledHandler } from '../_shared/scheduled.ts';
import { spec } from './logic.ts';

Deno.serve(createScheduledHandler(spec, liveScheduledDeps));
