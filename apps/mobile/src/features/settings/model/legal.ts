// The typed confirmation of delete-family. The legal page links are in src/lib/legal.ts.
import { deleteFamilyRequest } from '@ig-skool/shared';

/** The word delete-family expects, as the server's schema names it. */
export const DELETE_WORD = deleteFamilyRequest.shape.confirm.value;

/** The typed confirmation matches, whatever its case and spaces around it. */
export function isDeleteConfirmed(typed: string): boolean {
  return typed.trim().toUpperCase() === DELETE_WORD;
}
