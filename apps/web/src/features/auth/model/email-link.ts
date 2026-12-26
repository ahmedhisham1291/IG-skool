// The link in an invite (or reset) email: /auth/confirm?token_hash=...&type=invite. Opening it
// only shows a page; the page's button spends the one-time token (review E-2, adr 0059).

import { z } from 'zod';

export const EMAIL_LINK_TYPES = ['invite', 'recovery'] as const;

export const emailLinkSchema = z.strictObject({
  tokenHash: z
    .string()
    .min(1)
    .max(256)
    .regex(/^[A-Za-z0-9_-]+$/),
  type: z.enum(EMAIL_LINK_TYPES),
  /** An invitation of a parent (docs/adr/0130): held back while the parent area is closed. */
  forParent: z.literal(true).optional(),
});
export type EmailLink = z.infer<typeof emailLinkSchema>;

/** The link's token and type from the page's query, or null when either is missing or malformed. */
export function readEmailLink(
  query: Record<string, string | string[] | undefined>,
): EmailLink | null {
  const parsed = emailLinkSchema.safeParse({
    tokenHash: query.token_hash,
    type: query.type,
    ...(query.for === 'parent' ? { forParent: true } : {}),
  });
  return parsed.success ? parsed.data : null;
}
