// Every request of the Supabase client gets a time limit. React Native's networking has none of
// its own on Android (OkHttp with connect, read, write and call timeouts of 0) and only an idle
// limit of 60 seconds on iOS, so a dead connection could leave a screen loading for good
// (docs/adr/0055). A request that runs out fails like a lost connection, which the callers map
// to the `network` error and the screens to their retry state.

/** The limit of an ordinary request: a database read, an Edge Function, an auth call. */
export const REQUEST_TIMEOUT_MS = 20_000;
/** File uploads to Storage carry their bytes in the request and get longer. */
export const UPLOAD_TIMEOUT_MS = 5 * 60_000;

const UPLOAD_PATH = '/storage/v1/object/';

export function urlOf(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

/** The limit for one request: uploads get longer, everything else the default. */
export function limitFor(input: RequestInfo | URL, init?: RequestInit): number {
  const method = (init?.method ?? 'GET').toUpperCase();
  const upload = (method === 'POST' || method === 'PUT') && urlOf(input).includes(UPLOAD_PATH);
  return upload ? UPLOAD_TIMEOUT_MS : REQUEST_TIMEOUT_MS;
}

/** The error a request that ran out rejects with; PostgREST and Functions read it as an abort. */
export function timeoutError(): Error {
  const error = new Error('request timed out');
  error.name = 'AbortError';
  return error;
}

/**
 * `fetch` with a time limit. A request that brings its own signal keeps its own limit (an Edge
 * Function call with `timeoutMs` passes one), so the limits already set are not changed.
 */
export function timedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (init?.signal) return fetch(input, init);
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(
    () => {
      timedOut = true;
      controller.abort();
    },
    limitFor(input, init),
  );
  return fetch(input, { ...init, signal: controller.signal })
    .catch((error: unknown) => {
      throw timedOut ? timeoutError() : error;
    })
    .finally(() => clearTimeout(timer));
}
