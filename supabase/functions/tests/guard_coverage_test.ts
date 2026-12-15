// W20: fails when a function skips the shared guard, the rate limit or strict input. Every
// folder with an index.ts is a deployed function; each must be built by one of the shared frames:
//   createHandler          user calls: session, role, strength, rate limit, strict input
//   createScheduledHandler pg_cron calls: the cron secret, strict input
//   createWebhookHandler   mux-webhook and web-billing-webhook: the signature and timestamp
//                          before anything is read
//   createHealthHandler    health only: public for an uptime monitor, GET or HEAD, no input (W21)
//   createPublicHandler    kid-sign-in only: no session (the code is the key), strict input, and
//                          Turnstile and the per-address and per-device limits in its logic
//   createPipelineHandler  content-publish only: the key of one publishing run, a rate limit,
//                          strict input (W48)
import assert from 'node:assert/strict';
import type { z } from 'zod';
import type { FunctionSpec } from '../_shared/handler.ts';

const SCHEDULED = new Set(['send-notification', 'weekly-report', 'storage-cleanup']);
const WEBHOOKS = new Set(['mux-webhook', 'web-billing-webhook']);
const PUBLIC = new Set(['health']);
const CODE_SIGN_IN = new Set(['kid-sign-in']);
const PIPELINE = new Set(['content-publish']);
/**
 * Functions that send a message, create an account, check a code or move money (CLAUDE.md, rate
 * limits).
 */
const SENSITIVE = [
  'create-kid',
  'invite-teacher',
  'kid-sign-out',
  'device-code',
  'reset-two-step',
  'two-step-whatsapp',
  'two-step-app',
  'two-step-verify',
  'update-kid',
  'set-role',
  'delete-kid',
  'delete-family',
  'billing-intent',
  'web-checkout',
  'web-change-plan',
  'web-cancel',
];

const root = new URL('../', import.meta.url);

async function functionNames(): Promise<string[]> {
  const names: string[] = [];
  for await (const entry of Deno.readDir(root)) {
    if (!entry.isDirectory || entry.name.startsWith('_') || entry.name === 'tests') continue;
    try {
      await Deno.stat(new URL(`${entry.name}/index.ts`, root));
      names.push(entry.name);
    } catch {
      // A folder without index.ts (such as e2e) is not a function.
    }
  }
  return names.sort();
}

type AnySpec = FunctionSpec<z.ZodType, unknown>;

async function userSpec(name: string): Promise<AnySpec> {
  const mod = await import(new URL(`${name}/logic.ts`, root).href);
  if (mod.spec) return mod.spec as AnySpec;
  // makeSpec(getDeps) builds the spec without touching its dependencies.
  return mod.makeSpec(() => {
    throw new Error('not used');
  }) as AnySpec;
}

Deno.test('every function is built by a shared frame that checks its caller', async () => {
  const names = await functionNames();
  assert.ok(names.length >= 20, names.join());
  for (const name of names) {
    const index = await Deno.readTextFile(new URL(`${name}/index.ts`, root));
    const frame = SCHEDULED.has(name)
      ? 'createScheduledHandler('
      : WEBHOOKS.has(name)
        ? 'createWebhookHandler('
        : PUBLIC.has(name)
          ? 'createHealthHandler('
          : CODE_SIGN_IN.has(name)
            ? 'createPublicHandler('
            : PIPELINE.has(name)
              ? 'createPipelineHandler('
              : 'createHandler(';
    assert.ok(index.includes(frame), `${name}/index.ts must use ${frame}`);
    assert.ok(
      !/new Response\(|req\.json\(|\.headers\.get\(/.test(index),
      `${name}/index.ts must stay thin`,
    );
  }
});

Deno.test(
  'every user function names its roles, has a rate limit and refuses unknown fields',
  async () => {
    for (const name of await functionNames()) {
      if (
        SCHEDULED.has(name) ||
        WEBHOOKS.has(name) ||
        PUBLIC.has(name) ||
        CODE_SIGN_IN.has(name) ||
        PIPELINE.has(name)
      )
        continue;
      const spec = await userSpec(name);
      assert.equal(spec.name, name);
      assert.ok(spec.guard.roles.length > 0, `${name}: no roles`);
      assert.ok(spec.rateLimit.length > 0, `${name}: no rate limit`);
      const extra = spec.input.safeParse({ unexpected_field: true });
      assert.equal(extra.success, false, `${name}: accepts unknown fields`);
    }
  },
);

Deno.test(
  'functions that send messages, create accounts or check codes have an hourly limit',
  async () => {
    for (const name of SENSITIVE) {
      const spec = await userSpec(name);
      const longest = Math.max(...spec.rateLimit.map((l) => l.windowS));
      assert.ok(longest >= 900, `${name}: needs a limit over at least 15 minutes`);
      const perHour = spec.rateLimit.find((l) => l.windowS >= 900);
      assert.ok(perHour && perHour.max <= 60, `${name}: too many calls allowed`);
    }
  },
);

Deno.test('content-publish, called with a run key, is strict and limited', async () => {
  const mod = await import(new URL('content-publish/logic.ts', root).href);
  assert.equal(
    mod.spec.input.safeParse({ kind: 'state', sources: ['year-8/a/b'], x: 1 }).success,
    false,
  );
  assert.ok(mod.spec.callsPerHour > 0 && mod.spec.callsPerHour <= 5000);
});

Deno.test('kid-sign-in, the one function without a session, is strict and limited', async () => {
  const mod = await import(new URL('kid-sign-in/logic.ts', root).href);
  const extra = mod.spec.input.safeParse({ unexpected_field: true });
  assert.equal(extra.success, false);
  const limits = mod.KID_SIGN_IN_LIMITS as Record<string, { max: number; windowS: number }>;
  assert.ok(limits.calls && limits.calls.max <= 60 && limits.calls.windowS >= 3600);
  assert.ok(limits.wrongPerAddress && limits.wrongPerAddress.max <= 20);
  assert.ok(limits.wrongPerDevice && limits.wrongPerDevice.max <= 5);
});

// G-5: a function that hands `console` to its logic logs failures that never reach Sentry.
Deno.test(
  'no function entry point hands console to its logic: it logs through liveLogger()',
  async () => {
    for (const name of await functionNames()) {
      const index = await Deno.readTextFile(new URL(`${name}/index.ts`, root));
      assert.ok(!/\bconsole\b/.test(index), `${name}/index.ts must log through liveLogger()`);
      for (const line of index.split('\n').filter((l) => /^\s*log\s*:/.test(l))) {
        assert.match(line, /log:\s*liveLogger\(\)/, `${name}/index.ts: ${line.trim()}`);
      }
    }
  },
);
