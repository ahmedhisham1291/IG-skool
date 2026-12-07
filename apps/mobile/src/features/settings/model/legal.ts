// Links to the legal pages on the web panel, and the typed confirmation of delete-family.
import { deleteFamilyRequest } from '@ig-skool/shared';

export type LegalPage = 'privacy' | 'terms';

/** The page's address, or null while EXPO_PUBLIC_WEB_URL is not set (the link is hidden). */
export function legalUrl(webUrl: string | null, page: LegalPage): string | null {
  if (!webUrl) return null;
  return `${webUrl.replace(/\/+$/, '')}/${page}`;
}

/** The word delete-family expects, as the server's schema names it. */
export const DELETE_WORD = deleteFamilyRequest.shape.confirm.value;

/** The typed confirmation matches, whatever its case and spaces around it. */
export function isDeleteConfirmed(typed: string): boolean {
  return typed.trim().toUpperCase() === DELETE_WORD;
}
