// mux-webhook: called by Mux, not by a user, so there is no session guard. Instead nothing is read
// from a request before its `Mux-Signature` (HMAC-SHA-256 of `<t>.<raw body>`) and timestamp
// (within WEBHOOK_TOLERANCE_S) are verified. Answers `{ data: { handled, action } }`; a failure
// other than a bad request answers 5xx so Mux retries.
import { safeFailure } from '../_shared/log_safe.ts';
import { AppError } from '@ig-skool/shared';
import { errorResponse, json } from '../_shared/handler.ts';
import { verifyMuxSignature } from '../_shared/mux_crypto.ts';
import { handleEvent, type WebhookDeps } from './events.ts';
import { envelope, MAX_WEBHOOK_BYTES } from './schema.ts';

async function readBody(req: Request): Promise<string> {
  const declared = Number(req.headers.get('content-length') ?? '0');
  if (declared > MAX_WEBHOOK_BYTES) throw new AppError('bad_request', 'The body is too large.');
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.byteLength > MAX_WEBHOOK_BYTES)
    throw new AppError('bad_request', 'The body is too large.');
  return new TextDecoder().decode(bytes);
}

export function createWebhookHandler(
  getDeps: () => WebhookDeps,
): (req: Request) => Promise<Response> {
  return async (req) => {
    let deps: WebhookDeps | null = null;
    try {
      if (req.method !== 'POST') throw new AppError('bad_request', 'Use POST.');
      deps = getDeps();
      const secret = deps.video.webhookSecret;
      if (!secret) throw new AppError('not_configured', 'Video is not set up.');
      const raw = await readBody(req);
      const signature = req.headers.get('mux-signature');
      if (!(await verifyMuxSignature(signature, raw, secret, deps.now())))
        throw new AppError('unauthenticated', 'The signature is missing, wrong or too old.');

      let body: unknown;
      try {
        body = JSON.parse(raw);
      } catch {
        throw new AppError('bad_request', 'The body is not valid JSON.');
      }
      const event = envelope.safeParse(body);
      if (!event.success) throw new AppError('bad_request', 'Not a Mux event.');
      let result;
      try {
        result = await handleEvent(deps, event.data.type, event.data.data);
      } catch (error) {
        if (error instanceof Error && error.name === 'ZodError')
          throw new AppError('bad_request', 'The event data is not as expected.');
        throw error;
      }
      return json(200, { data: result });
    } catch (error) {
      if (!(error instanceof AppError)) {
        (deps?.log ?? console).error('mux-webhook.failed', {
          ...safeFailure(error),
        });
      }
      return errorResponse(error);
    }
  };
}
