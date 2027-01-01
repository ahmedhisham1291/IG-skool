// The one-time code a parent has on show for a child: counted down, and watched until the child
// signs in with it. It lives in the query cache, in memory only, so that the child's page shows
// the same countdown; a sign-out clears the cache and the code with it.
import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import type { DeviceTime } from '@/lib/deviceTime';
import { familyKeys } from '../api/keys';
import { fetchKidDevice } from '../api/kids';
import {
  codeState,
  stillWatched,
  usedBy,
  type CodeState,
  type IssuedCode,
} from '../model/deviceCode';
import { useNow } from './useNow';

/** How often the app asks whether the child has signed in, while a code is live. */
const ASK_EVERY_MS = 4_000;
const KEEP_MS = 15 * 60_000;

export interface KidCode {
  issued: IssuedCode | null;
  state: CodeState;
  now: DeviceTime;
}

export function useKidCode(kidId: string): KidCode {
  const client = useQueryClient();
  const key = familyKeys.code(kidId);
  const kept = useQuery<IssuedCode>({ queryKey: key, queryFn: skipToken, gcTime: KEEP_MS });
  const issued = kept.data ?? null;
  const [watched, setWatched] = useState(false);
  const now = useNow(watched);
  const watch = issued !== null && stillWatched(issued, now);
  if (watch !== watched) setWatched(watch);
  const device = useQuery({
    queryKey: familyKeys.device(kidId),
    queryFn: () => fetchKidDevice(kidId),
    enabled: watch,
    refetchInterval: ASK_EVERY_MS,
  });
  const used = issued !== null && usedBy(issued, device.data);
  const shown = issued && used ? { ...issued, used } : issued;
  const state = codeState(shown, now);
  // Kept as used, so that signing the child's device out later does not bring the code back.
  useEffect(() => {
    if (used) client.setQueryData<IssuedCode>(familyKeys.code(kidId), (c) => c && { ...c, used });
  }, [client, kidId, used]);
  // A code that is over is told once: leaving the screen forgets it.
  const over = useRef(false);
  useEffect(() => {
    over.current = state === 'used' || state === 'expired';
  }, [state]);
  useEffect(
    () => () => {
      if (over.current) client.removeQueries({ queryKey: familyKeys.code(kidId), exact: true });
    },
    [client, kidId],
  );
  return { issued: shown, state, now };
}
