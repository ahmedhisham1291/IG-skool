// Form schemas of the family screens. The rules come from packages/shared (names, usernames);
// this file only gives them our words.
import { firstNameSchema, usernameSchema } from '@ig-skool/shared';
import { z } from 'zod';
import { strings } from '@/strings';

const v = strings.family.form.validation;

function matches(schema: z.ZodType, message: string) {
  return z.string().refine((value) => schema.safeParse(value).success, { message });
}

const firstName = z.string().trim().pipe(matches(firstNameSchema, v.firstName));
const username = z.string().trim().toLowerCase().pipe(matches(usernameSchema, v.username));

/** A child has a first name and a username, and no password (adr 0022). */
export const addKidSchema = z.object({ firstName, username });
export type AddKidValues = z.infer<typeof addKidSchema>;

export const editKidSchema = z.object({ firstName });
export type EditKidValues = z.infer<typeof editKidSchema>;
