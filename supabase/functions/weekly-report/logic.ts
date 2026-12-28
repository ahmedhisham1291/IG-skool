// weekly-report: called by pg_cron every 10 minutes on Sunday afternoons (UTC); works only from
// 18:00 to 20:59 Africa/Cairo. Emails each parent whose weekly email is on a summary per kid of
// the last 7 days, from the W13 progress views. Each parent gets one report per week: the report
// is recorded before it is sent, and the record is removed if sending fails, so a later run
// retries. A run stops after max_parents (else the app_settings key weekly_report.batch_size,
// else DEFAULT_MAX_PARENTS), or when its time budget is used up, and the next run continues. pg_cron calls it every 5 minutes, so the
// three hours of the window hold 36 runs: 3,600 families at the default batch.
import { safeFailure } from '../_shared/log_safe.ts';
import type { z } from 'zod';
import type { ScheduledDeps, ScheduledSpec } from '../_shared/scheduled.ts';
import { input, type output } from './schema.ts';
import { inReportWindow, summariseKid, weekEnding, weeklyEmail } from './week.ts';

type Result = z.infer<typeof output>;

export const DEFAULT_MAX_PARENTS = 100;
/**
 * The largest batch a run takes. 400 pauses of EMAIL_PAUSE_MS alone are 100 seconds, and each
 * parent also costs an email call and about four database round trips, so a full batch need not
 * fit the Edge Function wall-clock limit (150 s on the free plan): RUN_BUDGET_MS ends the run in
 * time and the next run continues.
 */
export const MAX_BATCH = 400;
/**
 * A run takes no new parent after this long. The rest of the 150 s is left for the parent in hand:
 * its database calls, its email (time limit 10 s, time_limit.ts) and the answer. A run killed
 * halfway would leave that parent claimed for the week but not emailed.
 */
export const RUN_BUDGET_MS = 110_000;
/** Pause between emails: Resend allows 10 requests a second for the whole team. */
export const EMAIL_PAUSE_MS = 250;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The idempotency key of a parent's weekly email: the same for every try in that week, so a send
 * that Resend accepted but whose answer was lost is not delivered again when the released claim
 * is retried. A hash, so the parent's id is not sent in the clear.
 */
export async function weeklyEmailKey(parentId: string, week: string): Promise<string> {
  const data = new TextEncoder().encode(`weekly-report|${parentId}|${week}`);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return `weekly-report/${Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Takes the claim of an email that was not sent back, with a second try: while the claim stays, the
 * parent gets no email this week. When both fail the run still goes on to the next parent.
 */
async function release(deps: ScheduledDeps, parentId: string, week: string): Promise<void> {
  const take = () => deps.notify.releaseWeekly(parentId, week);
  try {
    await take().catch(take);
  } catch (error) {
    deps.log.error('weekly-report.release_failed', { parent: parentId, ...safeFailure(error) });
  }
}

export const spec: ScheduledSpec<typeof input, Result> = {
  name: 'weekly-report',
  input,
  async run(deps, body) {
    const now = deps.now();
    const week = weekEnding(now);
    const result: Result = { status: 'done', week_ending: week, sent: 0, failed: 0, more: false };
    if (!deps.email) return { ...result, status: 'email_off' };
    // The `feature.weekly_email` switch: off sends nothing and records nothing, so no week is lost.
    if (!(await deps.notify.featureOn('weekly_email')))
      return { ...result, status: 'switched_off' };
    if (!body.force && !inReportWindow(now)) return { ...result, status: 'outside_window' };

    const setting = await deps.notify.weeklyBatchSize();
    const max = Math.min(
      MAX_BATCH,
      Math.max(1, Math.floor(body.max_parents ?? setting ?? DEFAULT_MAX_PARENTS)),
    );
    const since = new Date(now.getTime() - WEEK_MS);
    const parents = await deps.notify.weeklyCandidates(week, max);
    let outOfTime = false;
    for (const parentId of parents) {
      // Checked before the parent is claimed: a parent is taken only with time left to send.
      if (deps.now().getTime() - now.getTime() >= RUN_BUDGET_MS) {
        outOfTime = true;
        break;
      }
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
        await deps.email.send({
          to,
          ...weeklyEmail(deps.appName, since, now, summaries),
          idempotencyKey: await weeklyEmailKey(parentId, week),
        });
        result.sent++;
      } catch (error) {
        result.failed++;
        await release(deps, parentId, week);
        deps.log.error('weekly-report.send_failed', {
          parent: parentId,
          ...safeFailure(error),
        });
      }
      await deps.sleep(EMAIL_PAUSE_MS);
    }
    result.more = outOfTime || parents.length === max;
    return result;
  },
};
