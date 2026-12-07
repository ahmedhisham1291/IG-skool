// Form schemas of the family screens. The rules come from packages/shared (names, usernames,
// the password policy); this file only gives them our words.
import {
  checkPassword,
  firstNameSchema,
  usernameSchema,
  type PasswordContext,
} from '@ig-skool/shared';
import { z } from 'zod';
import { strings } from '@/strings';

const v = strings.family.form.validation;

/** The first problem of a child's password in words for the parent, or null. */
function kidPasswordMessage(password: string, context: PasswordContext): string | null {
  const problem = checkPassword(password, context).problems[0];
  return problem ? strings.family.form.passwordProblems[problem] : null;
}

function matches(schema: z.ZodType, message: string) {
  return z.string().refine((value) => schema.safeParse(value).success, { message });
}

const firstName = z.string().trim().pipe(matches(firstNameSchema, v.firstName));
const username = z.string().trim().toLowerCase().pipe(matches(usernameSchema, v.username));

export const addKidSchema = z
  .object({ firstName, username, password: z.string() })
  .superRefine((values, ctx) => {
    const message = kidPasswordMessage(values.password, {
      username: values.username,
      firstName: values.firstName,
    });
    if (message) ctx.addIssue({ code: 'custom', path: ['password'], message });
  });
export type AddKidValues = z.infer<typeof addKidSchema>;

export const editKidSchema = z.object({ firstName });
export type EditKidValues = z.infer<typeof editKidSchema>;

/** A new password for a kid, checked with the kid's names as context. */
export function kidPasswordSchema(context: { username: string; firstName: string }) {
  return z.object({ password: z.string() }).superRefine((values, ctx) => {
    const message = kidPasswordMessage(values.password, context);
    if (message) ctx.addIssue({ code: 'custom', path: ['password'], message });
  });
}
export type KidPasswordValues = { password: string };
