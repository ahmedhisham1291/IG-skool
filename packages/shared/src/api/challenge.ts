// daily-challenge (docs/adr/0172): five questions a day from finished lessons. And my_daily_challenge() in
// SQL, how far today's is.
import { z } from 'zod';
import { practiceMarked, practiceQuestion, practiceRequest } from './practice.ts';

export const CHALLENGE_RPC = 'my_daily_challenge';

/** `draw`, or `answer` with one question: the same requests as a round of mistakes. */
export const challengeRequest = practiceRequest;

export const challengeStateSchema = z.object({
  /** 0: too few finished lessons for a challenge. */
  total: z.number().int(),
  answered: z.number().int(),
  right: z.number().int(),
});
/** The answer of `draw`: the questions still to answer. */
export const challengeDrawn = challengeStateSchema.extend({ questions: z.array(practiceQuestion) });
export const challengeResponse = z.union([challengeDrawn, practiceMarked]);

export type ChallengeState = z.infer<typeof challengeStateSchema>;
export type ChallengeDrawn = z.infer<typeof challengeDrawn>;
