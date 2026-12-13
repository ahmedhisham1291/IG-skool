// The guardian consent as the parent reads it. The words and version come from the server
// (`consent.guardian`, docs/adr/0033); nothing here holds them.
import { toAppError } from '@ig-skool/shared';

/** The consent's paragraphs: blank lines split them, single line breaks stay inside one. */
export function consentParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}

/** create-kid refused the version the parent accepted: the words changed in between. */
export function isConsentOutdated(error: unknown): boolean {
  return error != null && toAppError(error).code === 'consent_outdated';
}
