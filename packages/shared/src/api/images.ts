// Requests and answers of image-url (W23): fresh signed links to the pictures of an attempt's
// questions or of a lesson's notes, for when the links handed out earlier have expired.
import { z } from 'zod';

/** Most questions one call may ask links for. */
export const MAX_IMAGE_QUESTIONS = 100;

export const imageUrlRequest = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('attempt'),
    attempt_id: z.uuid(),
    /** Only these questions; every one must belong to the attempt. Left out: all of them. */
    question_ids: z.array(z.uuid()).min(1).max(MAX_IMAGE_QUESTIONS).optional(),
  }),
  z.strictObject({ kind: z.literal('lesson'), lesson_id: z.uuid() }),
]);

/** One signed link. `ref` is the question id, or the picture's name in the notes. */
export const signedImage = z.object({ ref: z.string(), url: z.url() });

export const imageUrlResponse = z.object({
  images: z.array(signedImage),
  /** When every link above stops working. */
  expires_at: z.string(),
});

export type ImageUrlRequest = z.infer<typeof imageUrlRequest>;
export type SignedImage = z.infer<typeof signedImage>;
export type ImageUrlResponse = z.infer<typeof imageUrlResponse>;
