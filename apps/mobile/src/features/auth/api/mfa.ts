// Second step for adults (adr 0026): our own functions, not Supabase MFA. two-step-state says
// where a session stands; two-step-whatsapp and two-step-app set up, change and remove a method;
// two-step-verify checks a code at sign-in and records the session as strong.
import {
  AppError,
  parentSessionRequest,
  parentSessionResponse,
  twoStepAppRequest,
  twoStepAppResponse,
  twoStepStateResponse,
  twoStepVerifyRequest,
  twoStepVerifyResponse,
  twoStepWhatsappRequest,
  twoStepWhatsappResponse,
  type SecondStepMethod,
  type TwoStepAppRequest,
  type TwoStepWhatsappRequest,
} from '@ig-skool/shared';
import type { z } from 'zod';
import { getDeviceId } from '@/lib/deviceId';
import { callFunction } from '@/lib/functions';
import type { Method } from '../model/security';
import type { SecondStep } from '../model/types';

function parser<S extends z.ZodType>(schema: S, name: string) {
  return (data: unknown): z.infer<S> => {
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new AppError('internal', `unexpected ${name} answer`);
    return parsed.data;
  };
}

function fetchState() {
  return callFunction(
    'two-step-state',
    {},
    { parse: parser(twoStepStateResponse, 'two-step-state') },
  );
}

/** Makes this the parent's one session: the older one, on a phone or on the website, ends. */
async function claimSession(): Promise<void> {
  const body = parentSessionRequest.parse({ device_id: await getDeviceId(), platform: 'app' });
  await callFunction('parent-session', body, {
    parse: parser(parentSessionResponse, 'parent-session'),
  });
}

let signedInJustNow = false;

/** Around a password sign-in: the gate reads the new session before the sign-in has answered. */
export function expectNewSession(expected: boolean): void {
  signedInJustNow = expected;
}

/** The claim without asking first; false when refused, and the answer of two-step-state decides. */
async function claimAhead(): Promise<boolean> {
  if (!signedInJustNow) return false;
  signedInJustNow = false;
  return claimSession().then(
    () => true,
    () => false,
  );
}

/**
 * Where this session stands. Every way in ends here (password, email code, second step, reset),
 * so this is where a parent's proven session becomes the parent's one session (docs/adr/0132).
 * Right after a password both calls go together (docs/adr/0155): the server decides the claim by
 * the same rule either way, and refuses it to staff and to a parent who still owes a second step.
 */
export async function fetchSecondStep(): Promise<SecondStep> {
  const [claimed, answer] = await Promise.all([claimAhead(), fetchState()]);
  let state = answer;
  if (claimed || state.can_claim) {
    // A session that could be claimed and was is the parent's one, strong session: not asked again.
    if (!claimed) await claimSession();
    state = { ...state, strong: true, can_replace_number: false };
  }
  // Nothing could be asked of this person, so there is no screen to send them to.
  if (!state.strong && !state.second_step_required) throw new AppError('weak_session');
  return {
    strong: state.strong,
    required: state.second_step_required,
    hasPhone: state.methods.whatsapp !== null,
    hasTotp: state.methods.totp,
    maskedPhone: state.methods.whatsapp?.masked ?? null,
    canReplaceNumber: state.can_replace_number,
    whatsappAvailable: state.whatsapp_available,
    totpAvailable: state.totp_available,
  };
}

function whatsapp(body: TwoStepWhatsappRequest) {
  return callFunction('two-step-whatsapp', twoStepWhatsappRequest.parse(body), {
    parse: parser(twoStepWhatsappResponse, 'two-step-whatsapp'),
  });
}

function app(body: TwoStepAppRequest) {
  return callFunction('two-step-app', twoStepAppRequest.parse(body), {
    parse: parser(twoStepAppResponse, 'two-step-app'),
  });
}

const pass = (captchaToken?: string) => (captchaToken ? { turnstile_token: captchaToken } : {});

/** Keeps the number as pending on the server and sends a code to it. Answers it masked. */
export async function startWhatsapp(phone: string, captchaToken?: string): Promise<string> {
  const answer = await whatsapp({ action: 'start', phone, ...pass(captchaToken) });
  return answer.masked ?? '';
}

/** Proves the pending number; at first set-up the session becomes strong. */
export async function confirmWhatsapp(code: string): Promise<void> {
  await whatsapp({ action: 'confirm', code });
}

/** Sends a sign-in code to the verified number. Answers it masked. */
export async function sendSignInCode(captchaToken?: string): Promise<string> {
  const answer = await whatsapp({ action: 'send', ...pass(captchaToken) });
  return answer.masked ?? '';
}

/** The second step at sign-in. */
export async function verifyStep(method: SecondStepMethod, code: string): Promise<void> {
  await callFunction('two-step-verify', twoStepVerifyRequest.parse({ method, code }), {
    parse: parser(twoStepVerifyResponse, 'two-step-verify'),
  });
}

export interface TotpSetup {
  /** SVG markup of the QR code, made by the function. Never logged. */
  qrSvg: string;
  secret: string;
  uri: string;
}

export async function startTotp(): Promise<TotpSetup> {
  const answer = await app({ action: 'start' });
  if (!answer.secret || !answer.uri || !answer.qr_svg) {
    throw new AppError('internal', 'unexpected two-step-app answer');
  }
  return { qrSvg: answer.qr_svg, secret: answer.secret, uri: answer.uri };
}

/** Proves the app has the secret; at first set-up the session becomes strong. */
export async function confirmTotp(code: string): Promise<void> {
  await app({ action: 'confirm', code });
}

/** The verified second steps, authenticator app first. */
export async function listMethods(): Promise<Method[]> {
  const step = await fetchSecondStep();
  const methods: Method[] = [];
  if (step.hasTotp) methods.push({ kind: 'totp', maskedPhone: null });
  if (step.hasPhone) methods.push({ kind: 'whatsapp', maskedPhone: step.maskedPhone });
  return methods;
}

/** The server refuses the last one (`last_step`) and any change from a weak session. */
export async function removeMethod(kind: Method['kind']): Promise<void> {
  if (kind === 'totp') await app({ action: 'remove' });
  else await whatsapp({ action: 'remove' });
}
