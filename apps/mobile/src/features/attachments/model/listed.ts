// An attachments row as the lists read it: the shared row with the title of its lesson.
import { attachmentSchema } from '@ig-skool/shared';
import { z } from 'zod';

export const listedAttachment = attachmentSchema.extend({
  lesson: z.object({ title: z.string() }).nullable(),
});
export type ListedAttachment = z.infer<typeof listedAttachment>;
