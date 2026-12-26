'use client';

// The Free or Pro choice of the content screens (docs/adr/0127), for an admin only.

import { strings } from '@/strings';
import { failed } from '../model/result';
import type { LessonAccess } from '../model/types';
import { useContentAction } from './use-content-action';

const refuse = () => Promise.resolve(failed('forbidden'));

export function useSetLessonsFree({ setFree }: LessonAccess) {
  const { run, pending } = useContentAction(setFree ?? refuse, {
    success: strings.content.toasts.saved,
  });
  return { run, pending, allowed: setFree !== null };
}
