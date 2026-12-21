import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { parseEnv } from './env.ts';
import { MuxApiError, MuxRestClient, UPLOAD_NOT_FOUND } from './mux.ts';
import { hmacSha256Hex, MuxSigner, verifyMuxSignature, WEBHOOK_TOLERANCE_S } from './mux_crypto.ts';
import { verifyJwt } from './testing/jwt.ts';

const SECRET = 'test-webhook-secret';
const NOW = new Date('2026-12-07T10:00:00Z');
const T = Math.floor(NOW.getTime() / 1000);

async function header(body: string, t = T, secret = SECRET): Promise<string> {
  return `t=${t},v1=${await hmacSha256Hex(secret, `${t}.${body}`)}`;
}

Deno.test('webhook signature: accepts a valid v1 signature of the raw body', async () => {
  const body = '{"type":"video.asset.ready","data":{"id":"a1"}}';
  assert.ok(await verifyMuxSignature(await header(body), body, SECRET, NOW));
  const two = `t=${T},v1=${'0'.repeat(64)},v1=${(await header(body)).split('v1=')[1]}`;
  assert.ok(await verifyMuxSignature(two, body, SECRET, NOW), 'any listed v1 may match');
});

Deno.test('webhook signature: refuses a changed body, a wrong secret and bad headers', async () => {
  const body = '{"a":1}';
  const good = await header(body);
  assert.equal(await verifyMuxSignature(good, '{"a":2}', SECRET, NOW), false);
  assert.equal(await verifyMuxSignature(good, `${body} `, SECRET, NOW), false);
  assert.equal(await verifyMuxSignature(await header(body, T, 'other'), body, SECRET, NOW), false);
  for (const bad of [null, '', 'v1=abc', `t=${T}`, `t=abc,v1=${'0'.repeat(64)}`, 'x'.repeat(2000)])
    assert.equal(await verifyMuxSignature(bad, body, SECRET, NOW), false, String(bad).slice(0, 20));
});

Deno.test('webhook signature: refuses timestamps outside the tolerance', async () => {
  const body = '{}';
  const old = T - WEBHOOK_TOLERANCE_S - 1;
  const future = T + WEBHOOK_TOLERANCE_S + 1;
  assert.equal(await verifyMuxSignature(await header(body, old), body, SECRET, NOW), false);
  assert.equal(await verifyMuxSignature(await header(body, future), body, SECRET, NOW), false);
  const edge = T - WEBHOOK_TOLERANCE_S;
  assert.ok(await verifyMuxSignature(await header(body, edge), body, SECRET, NOW));
});

Deno.test('signer: PKCS#8 keys and plain PEM work too; a bad key fails on use', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  });
  const exp = new Date(NOW.getTime() + 60_000);
  for (const value of [privateKey, btoa(privateKey)]) {
    const token = await new MuxSigner('k1', value).sign('pb1', 'v', exp);
    const { claims } = await verifyJwt(token, publicKey);
    assert.deepEqual(claims, { sub: 'pb1', aud: 'v', exp: Math.floor(exp.getTime() / 1000) });
  }
  await assert.rejects(new MuxSigner('k1', btoa('not a key')).sign('pb1', 'v', exp), /PEM/);
});

Deno.test('Mux REST client: request shapes, signed policy only, and errors', async () => {
  const calls: { url: string; method: string; auth: string | null; body: unknown }[] = [];
  let status = 201;
  const fakeFetch: typeof fetch = (input, init) => {
    calls.push({
      url: String(input),
      method: init?.method ?? 'GET',
      auth: new Headers(init?.headers).get('authorization'),
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    });
    const data = { id: 'u1', url: 'https://storage.example.com/u1', status: 'preparing' };
    return Promise.resolve(new Response(JSON.stringify({ data }), { status }));
  };
  const client = new MuxRestClient({ tokenId: 'id1', tokenSecret: 'sec1' }, fakeFetch);
  assert.deepEqual(
    await client.createUpload({
      passthrough: 'p',
      corsOrigin: 'https://x.example',
      timeoutS: 3600,
    }),
    { id: 'u1', url: 'https://storage.example.com/u1' },
  );
  assert.equal(calls[0]?.url, 'https://api.mux.com/video/v1/uploads');
  assert.equal(calls[0]?.auth, `Basic ${btoa('id1:sec1')}`);
  assert.deepEqual(calls[0]?.body, {
    cors_origin: 'https://x.example',
    timeout: 3600,
    new_asset_settings: { playback_policies: ['signed'], passthrough: 'p' },
  });
  await client.createTextTrack('a1', {
    url: 'https://s.example/c.vtt',
    languageCode: 'en',
    name: 'English',
    closedCaptions: true,
    passthrough: 'p',
  });
  assert.equal(calls[1]?.url, 'https://api.mux.com/video/v1/assets/a1/tracks');
  assert.deepEqual(calls[1]?.body, {
    url: 'https://s.example/c.vtt',
    type: 'text',
    text_type: 'subtitles',
    language_code: 'en',
    name: 'English',
    closed_captions: true,
    passthrough: 'p',
  });
  status = 404;
  await client.deleteAsset('gone');
  await client.deleteTrack('a1', 'gone');
  assert.equal(calls[2]?.method, 'DELETE');
  status = 500;
  await assert.rejects(client.cancelUpload('u1'), MuxApiError);
});

Deno.test(
  'Mux REST client: an upload Mux does not know is not found; other failures throw',
  async () => {
    let status = 200;
    const fakeFetch: typeof fetch = () =>
      Promise.resolve(
        new Response(JSON.stringify({ data: { status: 'asset_created', asset_id: 'a1' } }), {
          status,
        }),
      );
    const client = new MuxRestClient({ tokenId: 'id1', tokenSecret: 'sec1' }, fakeFetch);
    assert.deepEqual(await client.uploadState('u1'), { status: 'asset_created', assetId: 'a1' });
    status = 404;
    assert.deepEqual(await client.uploadState('gone'), { status: UPLOAD_NOT_FOUND, assetId: null });
    for (status of [401, 429, 500, 503])
      await assert.rejects(client.uploadState('u1'), (e) => e instanceof MuxApiError);
    const hangs: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) =>
        init?.signal?.addEventListener('abort', () => reject(new TypeError('aborted'))),
      );
    const slow = new MuxRestClient({ tokenId: 'id1', tokenSecret: 'sec1' }, hangs, 5);
    await assert.rejects(slow.uploadState('u1'), TypeError);
  },
);

Deno.test('Mux REST client: an asset is read as its event; unknown is null', async () => {
  let status = 200;
  let data: unknown = {
    id: 'a1',
    status: 'ready',
    upload_id: 'u1',
    duration: 12.5,
    playback_ids: [{ id: 'p1', policy: 'signed' }],
    tracks: [{ id: 't1', type: 'video' }],
  };
  const urls: string[] = [];
  const fakeFetch: typeof fetch = (input) => {
    urls.push(String(input));
    return Promise.resolve(new Response(JSON.stringify({ data }), { status }));
  };
  const client = new MuxRestClient({ tokenId: 'id1', tokenSecret: 'sec1' }, fakeFetch);
  assert.deepEqual(await client.assetState('a1'), {
    id: 'a1',
    status: 'ready',
    upload_id: 'u1',
    duration: 12.5,
    playback_ids: [{ id: 'p1', policy: 'signed' }],
  });
  assert.deepEqual(urls, ['https://api.mux.com/video/v1/assets/a1']);
  data = { id: 'a1' };
  await assert.rejects(client.assetState('a1'), /without an id or status/);
  status = 404;
  assert.equal(await client.assetState('gone'), null);
  for (status of [401, 429, 500])
    await assert.rejects(client.assetState('a1'), (e) => e instanceof MuxApiError);
});

Deno.test('env: Mux is on only with all five variables; the upload origin defaults to *', () => {
  const base = {
    SUPABASE_URL: 'http://127.0.0.1:54321',
    SUPABASE_ANON_KEY: 'a',
    SUPABASE_SERVICE_ROLE_KEY: 's',
  };
  const mux = {
    MUX_TOKEN_ID: 'id',
    MUX_TOKEN_SECRET: 'sec',
    MUX_SIGNING_KEY_ID: 'kid',
    MUX_SIGNING_PRIVATE_KEY: 'key',
    MUX_WEBHOOK_SECRET: 'wh',
  };
  assert.equal(parseEnv({ ...base, ...mux, MUX_WEBHOOK_SECRET: '' }).mux, null);
  const on = parseEnv({ ...base, ...mux });
  assert.equal(on.mux?.signingKeyId, 'kid');
  assert.equal(on.muxUploadCorsOrigin, '*');
  const origin = parseEnv({ ...base, MUX_UPLOAD_CORS_ORIGIN: 'https://panel.example.com' });
  assert.equal(origin.muxUploadCorsOrigin, 'https://panel.example.com');
  // The webhook secret alone turns on the signature check only; uploads and playback stay off.
  const hookOnly = parseEnv({ ...base, MUX_WEBHOOK_SECRET: 'an e2e webhook phrase' });
  assert.equal(hookOnly.mux, null);
  assert.equal(hookOnly.muxWebhookSecret, 'an e2e webhook phrase');
  assert.equal(parseEnv({ ...base, ...mux, MUX_WEBHOOK_SECRET: ' ' }).muxWebhookSecret, null);
});
