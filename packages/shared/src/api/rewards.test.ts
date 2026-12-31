import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { STREAK_REWARDS } from './rewards.ts';

it('names the streak rewards that the database pays', () => {
  const sql = readFileSync(
    new URL('../../../../supabase/schema/public.sql', import.meta.url),
    'utf8',
  );
  const body = /FUNCTION "public"\."points_for_streak"\(\)[\s\S]*?\$\$;/.exec(sql)?.[0] ?? '';
  const paid = [...body.matchAll(/\((\d+), (\d+)\)/g)].map(([, days, points]) => ({
    days: Number(days),
    points: Number(points),
  }));
  expect(paid).toEqual(STREAK_REWARDS);
});
