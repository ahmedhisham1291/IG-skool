// kid_study_days() (docs/adr/0170): the server decides what a day of study is.
import { PROGRESS_RPC } from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';

/** The days a kid studied, as `2026-12-31`, in the time zone of this phone. */
export async function fetchStudyDays(kidId: string): Promise<string[]> {
  const zone = new Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const result = await db().rpc(PROGRESS_RPC.kidStudyDays, { p_kid: kidId, p_zone: zone });
  return parseResult(z.array(z.object({ day: z.iso.date() })), result, 'study days').map(
    (row) => row.day,
  );
}
