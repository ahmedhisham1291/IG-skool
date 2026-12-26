// Sign-in by WhatsApp number, the reset by a WhatsApp code and the change of the account's email
// (docs/adr/0130): our own functions. Supabase Auth keeps the email ways (auth.ts).
import {
  AppError,
  changeEmailRequest,
  changeEmailResponse,
  phoneSignInRequest,
  phoneSignInResponse,
  whatsappResetRequest,
  whatsappResetResponse,
  type ChangeEmailRequest,
  type WhatsappResetRequest,
} from '@ig-skool/shared';
import type { z } from 'zod';
import { callFunction } from '@/lib/functions';
import { client, unwrap } from './client';

function parser<S extends z.ZodType>(schema: S, name: string) {
  return (data: unknown): z.infer<S> => {
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new AppError('internal', `unexpected ${name} answer`);
    return parsed.data;
  };
}

const pass = (captchaToken?: string) => (captchaToken ? { turnstile_token: captchaToken } : {});

export async function signInByPhone(
  phone: string,
  password: string,
  captchaToken?: string,
): Promise<void> {
  const tokens = await callFunction(
    'phone-sign-in',
    phoneSignInRequest.parse({ phone, password, ...pass(captchaToken) }),
    { parse: parser(phoneSignInResponse, 'phone-sign-in') },
  );
  unwrap(await client().auth.setSession(tokens));
}

function reset(body: WhatsappResetRequest) {
  return callFunction('whatsapp-reset', whatsappResetRequest.parse(body), {
    parse: parser(whatsappResetResponse, 'whatsapp-reset'),
  });
}

/** Whether the server offers WhatsApp: asked before anyone is signed in. */
export async function fetchWhatsappOffered(): Promise<boolean> {
  return (await reset({ action: 'offered' })).offered === true;
}

/** Sends the reset code. The answer is the same whether or not the number has an account. */
export async function sendWhatsappReset(phone: string, captchaToken?: string): Promise<void> {
  await reset({ action: 'start', phone, ...pass(captchaToken) });
}

/** The ticket of a code that was right, kept while the server refuses the new password. */
let proven: { phone: string; code: string; ticket: string } | null = null;

/** Checks the code and sets the new password; every session ends, so the parent signs in next. */
export async function resetByWhatsapp(
  phone: string,
  code: string,
  password: string,
): Promise<void> {
  if (proven?.phone !== phone || proven.code !== code) {
    const { ticket } = await reset({ action: 'verify', phone, code });
    if (!ticket) throw new AppError('internal', 'unexpected whatsapp-reset answer');
    proven = { phone, code, ticket };
  }
  try {
    await reset({ action: 'finish', ticket: proven.ticket, password });
    proven = null;
  } catch (error) {
    if (error instanceof AppError && error.code === 'code_expired') proven = null;
    throw error;
  }
}

function changeEmail(body: ChangeEmailRequest) {
  return callFunction('change-email', changeEmailRequest.parse(body), {
    parse: parser(changeEmailResponse, 'change-email'),
  });
}

/** Sends a code to the new address; the account keeps the old one until it is entered. */
export async function startEmailChange(email: string): Promise<void> {
  await changeEmail({ action: 'start', email });
}

export async function confirmEmailChange(code: string): Promise<void> {
  await changeEmail({ action: 'confirm', code });
}
