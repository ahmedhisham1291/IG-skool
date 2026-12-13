// weekly-report: called by pg_cron every 10 minutes on Sunday afternoons (UTC); works only from
// 18:00 to 20:59 Africa/Cairo. Emails each parent whose weekly email is on a summary per kid of
// the last 7 days, from the W13 progress views. Each parent gets one report per week: the report
// is recorded before it is sent, and the record is removed if sending fails, so a later run
// retries. A run stops after max_parents (else the app_settings key weekly_report.batch_size,
// else DEFAULT_MAX_PARENTS) and the next run continues. pg_cron calls it every 5 minutes, so the
// three hours of the window hold 36 runs: 3,600 families at the default batch.
import { safeFailure } from '../_shared/log_safe.ts';
import type { z } from 'zod';
import type { ScheduledSpec } from '../_shared/scheduled.ts';
import { input, type output } from './schema.ts';
import { inReportWindow, summariseKid, weekEnding, weeklyEmail } from './week.ts';

type Result = z.infer<typeof output>;

export const DEFAULT_MAX_PARENTS = 100;
/**
 * The largest batch a run takes: with EMAIL_PAUSE_MS between emails, 400 parents is 100 seconds
 * of pauses, inside the Edge Function wall-clock limit (150 s on the free plan).
 */
export const MAX_BATCH = 400;
/** Pause between emails: Resend allows 10 requests a second for the whole team. */
export const EMAIL_PAUSE_MS = 250;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export const spec: ScheduledSpec<typeof input, Result> = {
  name: 'weekly-report',
  input,
  async run(deps, body) {
    const now = deps.now();
    const week = weekEnding(now);
    const result: Result = { status: 'done', week_ending: week, sent: 0, failed: 0, more: false };
    if (!deps.email) return { ...result, status: 'email_off' };
    if (!body.force && !inReportWindow(now)) return { ...result, status: 'outside_window' };

    const setting = await deps.notify.weeklyBatchSize();
    const max = Math.min(
      MAX_BATCH,
      Math.max(1, Math.floor(body.max_parents ?? setting ?? DEFAULT_MAX_PARENTS)),
    );
    const since = new Date(now.getTime() - WEEK_MS);
    const parents = await deps.notify.weeklyCandidates(week, max);
    for (const parentId of parents) {
      const kids = await deps.notify.activeKids(parentId);
      if (kids.length === 0) continue;
      if (!(await deps.notify.claimWeekly(parentId, week, kids.length))) continue;
      try {
        const to = await deps.notify.parentEmail(parentId);
        if (!to) {
          // Nothing to retry: the claim stays so the parent is not picked again this week.
          deps.log.error('weekly-report.no_email', { parent: parentId });
          result.failed++;
          continue;
        }
        const data = await deps.notify.kidWeek(
          kids.map((k) => k.id),
          since,
          now,
        );
        const byKid = new Map(data.map((d) => [d.kid_id, d]));
        const summaries = kids.map((k) => summariseKid(k, byKid.get(k.id)));
        await deps.email.send({ to, ...weeklyEmail(deps.appName, since, now, summaries) });
        result.sent++;
      } catch (error) {
        result.failed++;
        await deps.notify.releaseWeekly(parentId, week);
        deps.log.error('weekly-report.send_failed', {
          parent: parentId,
          ...safeFailure(error),
        });
      }
      await deps.sleep(EMAIL_PAUSE_MS);
    }
    result.more = parents.length === max;
    return result;
  },
};
