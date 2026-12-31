// placement-test and my_placement() (docs/adr/0176).
import {
  AppError,
  PLACEMENT_RPC,
  placementChapterRow,
  placementDrawn,
  placementRequest,
  practiceMarked,
  type AnswerInput,
  type PlacementChapterRow,
  type PlacementDrawn,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import { callFunction } from '@/lib/functions';

function parser<S extends z.ZodType>(schema: S) {
  return (data: unknown): z.infer<S> => {
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new AppError('internal', 'unexpected placement-test answer');
    return parsed.data;
  };
}

/** The chapters of the latest test, in the order of the book; empty before the first one. */
export async function fetchPlacement(): Promise<PlacementChapterRow[]> {
  return parseResult(z.array(placementChapterRow), await db().rpc(PLACEMENT_RPC), 'placement');
}

/** A new test of `book`, or what is left of the one begun. */
export function drawPlacement(book: string | null): Promise<PlacementDrawn> {
  const body = placementRequest.parse(
    book === null ? { action: 'draw' } : { action: 'begin', book },
  );
  return callFunction('placement-test', body, { parse: parser(placementDrawn) });
}

export function markPlacement(questionId: string, answer: AnswerInput) {
  const body = placementRequest.parse({ action: 'answer', question_id: questionId, answer });
  return callFunction('placement-test', body, { parse: parser(practiceMarked) });
}
