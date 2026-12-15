import assert from 'node:assert/strict';
import { AppError } from '@ig-skool/shared';
import { MAX_BODY_BYTES, readJson } from './handler.ts';
import { CHUNK_BYTES, countedStream, streamedPost } from './testing/streams.ts';

async function refusal(promise: Promise<unknown>): Promise<AppError> {
  const error = await promise.then(
    () => assert.fail('the body was accepted'),
    (e: unknown) => e,
  );
  assert.ok(error instanceof AppError);
  return error;
}

Deno.test(
  'body: a streamed body with no length is stopped at the cap, not read whole',
  async () => {
    const { body, pulled } = countedStream(MAX_BODY_BYTES * 20);
    const error = await refusal(readJson(streamedPost(body)));
    assert.equal(error.code, 'bad_request');
    assert.match(error.message, /too large/);
    assert.ok(pulled() <= MAX_BODY_BYTES + 2 * CHUNK_BYTES, `pulled ${pulled()} bytes`);
  },
);

Deno.test('body: a declared length that is not a number is refused before any read', async () => {
  for (const length of ['abc', '-1', '1e9', '']) {
    const { body, pulled } = countedStream(8);
    const error = await refusal(readJson(streamedPost(body, { 'content-length': length })));
    assert.equal(error.code, 'bad_request');
    assert.equal(pulled(), 0);
  }
});

Deno.test('body: a declared length over the cap is refused before any read', async () => {
  const { body, pulled } = countedStream(MAX_BODY_BYTES + 1);
  const req = streamedPost(body, { 'content-length': String(MAX_BODY_BYTES + 1) });
  const error = await refusal(readJson(req));
  assert.match(error.message, /too large/);
  assert.equal(pulled(), 0);
});

Deno.test('body: a body of exactly the cap passes, one byte more does not', async () => {
  const exact = JSON.stringify({ pad: 'x'.repeat(MAX_BODY_BYTES - 10) });
  assert.equal(exact.length, MAX_BODY_BYTES);
  const read = await readJson(new Request('http://localhost/fn', { method: 'POST', body: exact }));
  assert.deepEqual(read, JSON.parse(exact));
  const over = countedStream(MAX_BODY_BYTES + 1);
  assert.match((await refusal(readJson(streamedPost(over.body)))).message, /too large/);
});

Deno.test('body: the stream is let go after a refusal or a broken stream', async () => {
  const over = streamedPost(countedStream(MAX_BODY_BYTES * 2).body);
  await refusal(readJson(over));
  assert.equal(over.body?.locked, false);
  const broken = streamedPost(
    new ReadableStream<Uint8Array>({ pull: (c) => c.error(new Error('connection lost')) }),
  );
  await assert.rejects(readJson(broken));
  assert.equal(broken.body?.locked, false);
});
