// Help on the question on screen: a hint, then the method, then the answer by giving up (docs/adr/0173).
import type { QuestionHelpAnswer } from '@ig-skool/shared';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { showError } from '@/lib/errors';
import type { ErrorWords } from '@/ui';
import { askForHelp } from '../api/help';

export interface HelpState {
  /** Steps read so far. */
  step: 0 | 1 | 2;
  /** The text of the last step; null when it has none. */
  text: string | null;
  /** Options crossed out. */
  removed: readonly string[];
  more: boolean;
  loading: boolean;
  error: ErrorWords | null;
  onAsk: () => void;
}

type Read = QuestionHelpAnswer & { step: 1 | 2 };

/** What was read stays with its question for as long as the player is open. */
export function useHelp(attemptId: string, questionId: string | undefined): HelpState {
  const [read, setRead] = useState<Record<string, Read>>({});
  const ask = useMutation({
    mutationFn: (v: { questionId: string; step: 1 | 2 }) =>
      askForHelp(attemptId, v.questionId, v.step),
    onSuccess: (answer, v) =>
      setRead((all) => ({ ...all, [v.questionId]: { ...answer, step: v.step } })),
  });
  const mine = questionId ? read[questionId] : undefined;
  const asking = ask.variables?.questionId === questionId;
  return {
    step: mine?.step ?? 0,
    text: mine?.text_md ?? null,
    removed: mine?.removed ?? [],
    more: mine ? mine.more : true,
    loading: asking && ask.isPending,
    error: asking && ask.error ? showError(ask.error) : null,
    onAsk: () => {
      if (questionId && !ask.isPending) ask.mutate({ questionId, step: mine ? 2 : 1 });
    },
  };
}
