// The emails that tell a kid's parent what an administrator did for them (adr 0130), by code. They
// hold the kid's first name and never a username or a code. A failure is logged without its detail.
import type { Ctx } from './handler.ts';
import { safeFailure } from './log_safe.ts';

type Words = { subject: string; lines: string[] };
export type ParentMail = 'kid_added' | 'kid_code_made';

const TEXTS: Record<ParentMail, (app: string, kid: string) => Words> = {
  kid_added: (app, kid) => ({
    subject: `${app} added ${kid} to your account`,
    lines: [
      `An administrator of ${app} added ${kid} to your account.`,
      'We recorded that you agreed to the guardian consent. You can read it in your account, on the page of this child.',
      'If you did not ask for this, delete the child in the phone app, on the page of the child, or answer this email.',
    ],
  }),
  kid_code_made: (app, kid) => ({
    subject: `A sign-in code for ${kid}`,
    lines: [
      `An administrator of ${app} is making a sign-in code for ${kid}, to help you. It works once, within 10 minutes, and signs ${kid} out on any other phone. A code you made before and have not used stops working.`,
      'If you did not ask for this, answer this email.',
    ],
  }),
};

/** Whether the email went out: false when email is not set up, there is no address or it failed. */
export async function mailParent(
  ctx: Ctx,
  parentId: string,
  mail: ParentMail,
  kidName: string,
): Promise<boolean> {
  if (!ctx.email) return false;
  try {
    const to = await ctx.auth.getEmail(parentId);
    if (!to) return false;
    const { subject, lines } = TEXTS[mail](ctx.appName, kidName);
    await ctx.email.send({ to, subject, text: lines.join('\n\n') });
    return true;
  } catch (error) {
    ctx.log.error('parent_mail.failed', { mail, ...safeFailure(error) });
    return false;
  }
}
