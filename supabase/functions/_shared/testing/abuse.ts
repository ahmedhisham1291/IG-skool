// The abuse cases every function must pass (CLAUDE.md, "Security rules"): no session, the wrong
// role, a weak session, unknown fields, oversized input, a non-POST method and a flood of calls.
import assert from 'node:assert/strict';
import type { z } from 'zod';
import { type FunctionSpec, MAX_BODY_BYTES } from '../handler.ts';
import { call, setup } from './fakes.ts';

export interface AbuseCase<S extends z.ZodType, O> {
  spec: FunctionSpec<S, O>;
  /** A body that would succeed for the right caller. */
  body: Record<string, unknown>;
  wrongRoleTokens: string[];
  /** A token of the right role on a weak session; omit when weak sessions are allowed. */
  weakToken?: string;
  goodToken: string;
}

export function abuseTests<S extends z.ZodType, O>(c: AbuseCase<S, O>): void {
  const name = c.spec.name;

  Deno.test(`${name}: refuses a missing or unknown token`, async () => {
    const env = setup();
    assert.equal((await call(c.spec, env, null, c.body)).body.error?.code, 'unauthenticated');
    assert.equal((await call(c.spec, env, 'stranger:aal2', c.body)).status, 401);
  });

  Deno.test(`${name}: refuses the wrong roles`, async () => {
    for (const token of c.wrongRoleTokens) {
      const env = setup();
      const res = await call(c.spec, env, token, c.body);
      assert.equal(res.status, 403, token);
      assert.equal(res.body.error?.code, 'forbidden', token);
      assert.equal(env.world.auditLog.length, 0);
    }
  });

  if (c.weakToken) {
    const weakToken = c.weakToken;
    Deno.test(`${name}: refuses a weak session`, async () => {
      const env = setup();
      const res = await call(c.spec, env, weakToken, c.body);
      assert.equal(res.body.error?.code, 'weak_session');
      assert.equal(env.world.auditLog.length, 0);
    });
  }

  Deno.test(`${name}: refuses unknown fields, bad JSON and oversized bodies`, async () => {
    const env = setup();
    const extra = await call(c.spec, env, c.goodToken, { ...c.body, is_admin: true });
    assert.equal(extra.body.error?.code, 'bad_request');
    const notJson = await call(c.spec, env, c.goodToken, null, { rawBody: '{not json' });
    assert.equal(notJson.body.error?.code, 'bad_request');
    const limit = c.spec.maxBodyBytes ?? MAX_BODY_BYTES;
    const huge = await call(c.spec, env, c.goodToken, { ...c.body, padding: 'x'.repeat(limit) });
    assert.equal(huge.body.error?.code, 'bad_request');
    assert.match(huge.body.error?.message ?? '', /too large/);
    const get = await call(c.spec, env, c.goodToken, null, { method: 'GET' });
    assert.equal(get.body.error?.code, 'bad_request');
    assert.equal(env.world.auditLog.length, 0);
  });

  Deno.test(`${name}: is rate limited`, async () => {
    const env = setup();
    env.world.rateLimitsExhausted = true;
    const res = await call(c.spec, env, c.goodToken, c.body);
    assert.equal(res.status, 429);
    assert.equal(res.body.error?.code, 'rate_limited');
  });
}
