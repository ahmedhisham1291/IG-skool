// The frame of every function: method and size checks, the auth guard, the rate limit, input
// validation, then the function's own logic, answering `{ data }` or `{ error: { code, message } }`.
import type { z } from 'zod';
import type { CaptchaVerifier } from './captcha.ts';
import type { CodeSender } from './code_sender.ts';
import type { EmailSender } from './email.ts';
import type { ReviewAccountEnv } from './env.ts';
import { clientAddress } from './client_address.ts';
import type { StepStore } from './step_ports.ts';
import { AppError, toErrorBody } from '@ig-skool/shared';
import { bearerToken, type Caller, type GuardRule, guardCall } from './guard.ts';
import type { LearningStore } from './learning_ports.ts';
import type { BillingStore } from './billing_ports.ts';
import type { WebBillingStore } from './web_billing_ports.ts';
import type { WebPayments } from './web_payment.ts';
import type { AuthAdmin, SessionMinter, Store, VerifyToken } from './ports.ts';
import type { Limit } from './rate_limit.ts';
import { parseInput } from './validate.ts';
import { isUnexpected, safeFailure } from './log_safe.ts';

export const MAX_BODY_BYTES = 16 * 1024;

export interface Logger {
  error(event: string, data?: Record<string, unknown>): void;
}

/** The adults' second step (adr 0026). */
export interface SecondStepDeps {
  /** AES-256-GCM key of authenticator secrets; null: the authenticator app is not offered. */
  key: Promise<CryptoKey> | null;
  /** Calling codes a WhatsApp number may have; null accepts every country. */
  countryCodes: string[] | null;
  /** The store-review switch; null unless both secrets are set. */
  review: ReviewAccountEnv | null;
}

export interface Deps {
  store: Store;
  /** WhatsApp numbers, authenticator secrets, verified sessions and their locks. */
  steps: StepStore;
  secondStep: SecondStepDeps;
  /** Assessments, attempts and progress (W11). */
  learning: LearningStore;
  /** Free weeks and family billing facts (adr 0085). */
  billing: BillingStore;
  /** Plans, intents, subscriptions and payments of the web route (adr 0085). */
  webBilling: WebBillingStore;
  /** The web payment provider; null while WEB_PAYMENT_PROVIDER is not set up (feature off). */
  webPayments: WebPayments | null;
  /** HMAC key of the free-week memory; null while TRIAL_MEMORY_KEY is not set (feature off). */
  trialMemoryKey: Promise<CryptoKey> | null;
  auth: AuthAdmin;
  verifyToken: VerifyToken;
  /** Creates and ends sessions from the server (kid-sign-in). */
  sessions: SessionMinter;
  /** Null while Twilio is not set up: WhatsApp codes are then not offered. */
  codeSender: CodeSender | null;
  /** Null while Turnstile is not set up: kid sign-ins are then not bot-checked. */
  captcha: CaptchaVerifier | null;
  /** Null while Resend is not set up: emails are then skipped. */
  email: EmailSender | null;
  /** Server secret from which the key of the kid code hashes is derived. */
  codeSecret: string;
  appName: string;
  now: () => Date;
  log: Logger;
}

export interface Ctx extends Deps {
  caller: Caller;
  /** See client_address.ts. */
  clientAddress: string;
}

export interface FunctionSpec<S extends z.ZodType, O> {
  name: string;
  guard: GuardRule;
  input: S;
  /** Calls per caller, on top of any limit inside the logic. */
  rateLimit: readonly Limit[];
  /** Largest body read, checked after the guard; MAX_BODY_BYTES when left out. */
  maxBodyBytes?: number;
  run(ctx: Ctx, input: z.infer<S>): Promise<O>;
}

export const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type',
  'access-control-allow-methods': 'POST, OPTIONS',
};

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

/** The failure answer: an AppError keeps its code; anything else is `internal` without details. */
export function errorResponse(error: unknown): Response {
  return json(error instanceof AppError ? error.status : 500, toErrorBody(error));
}

export async function readJson(req: Request, maxBytes: number = MAX_BODY_BYTES): Promise<unknown> {
  const declared = Number(req.headers.get('content-length') ?? '0');
  if (declared > maxBytes) throw new AppError('bad_request', 'The body is too large.');
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.byteLength > maxBytes) throw new AppError('bad_request', 'The body is too large.');
  if (bytes.byteLength === 0) return {};
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new AppError('bad_request', 'The body is not valid JSON.');
  }
}

export function createHandler<S extends z.ZodType, O>(
  spec: FunctionSpec<S, O>,
  getDeps: () => Deps,
): (req: Request) => Promise<Response> {
  return async (req) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    let deps: Deps | null = null;
    let caller: Caller | null = null;
    try {
      if (req.method !== 'POST') throw new AppError('bad_request', 'Use POST.');
      deps = getDeps();
      caller = await guardCall(
        bearerToken(req),
        deps.verifyToken,
        deps.store,
        spec.guard,
        `fn:${spec.name}`,
        spec.rateLimit,
      );
      const input = parseInput(spec.input, await readJson(req, spec.maxBodyBytes));
      const data = await spec.run({ ...deps, caller, clientAddress: clientAddress(req) }, input);
      return json(200, { data });
    } catch (error) {
      if (isUnexpected(error)) {
        (deps?.log ?? console).error(`${spec.name}.failed`, {
          ...safeFailure(error),
          role: caller?.role,
        });
      }
      return errorResponse(error);
    }
  };
}
