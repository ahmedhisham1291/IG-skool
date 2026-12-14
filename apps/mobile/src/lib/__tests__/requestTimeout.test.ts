import { AppError } from '@ig-skool/shared';
import { z } from 'zod';
import { limitFor, REQUEST_TIMEOUT_MS, UPLOAD_TIMEOUT_MS } from '../timedFetch';

// A Supabase project that takes every request and never answers, like a dead connection.
jest.mock('../env', () => ({
  env: {
    supabase: { url: 'https://project.example', anonKey: 'sample publishable value' },
    turnstile: null,
    webUrl: null,
    gallery: false,
    sentry: null,
  },
}));

const neverAnswers = jest.fn(
  (_input: unknown, init?: { signal?: AbortSignal | null }) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        const error = new Error('The operation was aborted.');
        error.name = 'AbortError';
        reject(error);
      });
    }),
);

interface Outcome {
  settled: boolean;
  error: unknown;
}

function follow(promise: Promise<unknown>): Outcome {
  const outcome: Outcome = { settled: false, error: undefined };
  promise.then(
    () => {
      outcome.settled = true;
    },
    (error: unknown) => {
      outcome.settled = true;
      outcome.error = error;
    },
  );
  return outcome;
}

describe('requests that never answer', () => {
  const realFetch = globalThis.fetch;
  let functions: typeof import('../functions');
  let db: typeof import('../db');

  beforeAll(() => {
    globalThis.fetch = neverAnswers as unknown as typeof fetch;
    // Loaded after the fetch above is in place: the client keeps the fetch it finds.
    functions = jest.requireActual<typeof import('../functions')>('../functions');
    db = jest.requireActual<typeof import('../db')>('../db');
  });

  afterAll(() => {
    globalThis.fetch = realFetch;
  });

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('a function call fails as network after the time limit', async () => {
    const outcome = follow(
      functions.callFunction('playback-token', { lesson_id: 'a lesson' }, { parse: (d) => d }),
    );
    await jest.advanceTimersByTimeAsync(19_000);
    expect(outcome.settled).toBe(false);
    await jest.advanceTimersByTimeAsync(2_000);
    expect(outcome.settled).toBe(true);
    expect(outcome.error).toBeInstanceOf(AppError);
    expect((outcome.error as AppError).code).toBe('network');
  });

  it('a database read fails as network after the time limit', async () => {
    const read = async () => {
      const result = await db.db().from('subjects').select('id');
      return db.parseResult(z.array(z.object({ id: z.string() })), result, 'subjects');
    };
    const outcome = follow(read());
    await jest.advanceTimersByTimeAsync(21_000);
    expect(outcome.settled).toBe(true);
    expect(outcome.error).toBeInstanceOf(AppError);
    expect((outcome.error as AppError).code).toBe('network');
  });
});

describe('the time limit of a request', () => {
  it('is longer for an upload to Storage', () => {
    const upload = 'https://project.example/storage/v1/object/upload/sign/files/a.pdf?token=x';
    expect(limitFor(upload, { method: 'PUT' })).toBe(UPLOAD_TIMEOUT_MS);
    expect(limitFor(upload)).toBe(REQUEST_TIMEOUT_MS);
    expect(limitFor('https://project.example/rest/v1/subjects')).toBe(REQUEST_TIMEOUT_MS);
  });
});
