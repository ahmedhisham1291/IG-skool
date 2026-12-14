import assert from 'node:assert/strict';
import test from 'node:test';
import { checkedUrl, fetchRecording, MAX_RECORDING_BYTES, weakestBreak } from '../src/provided.mjs';
import { MUX_UPLOAD_HOST } from '../src/project.mjs';

const MP3 = new Uint8Array([0x49, 0x44, 0x33, 4, 0, 0]);
const OK = 'https://storage.elevenlabsusercontent.com/a/b.mp3?sig=1';

function answer(body, headers = { 'content-type': 'audio/mpeg' }, status = 200) {
  return async (_url, init) => {
    assert.equal(init.redirect, 'error');
    return new Response(body, { status, headers });
  };
}

async function fetched(url, fetchFn) {
  const written = [];
  await fetchRecording(url, 'tool-made-path.mp3', {
    fetchFn,
    writeFn: async (file, bytes) => written.push({ file, bytes }),
  });
  return written;
}

test('a recording is fetched from the allowed host only', async () => {
  const written = await fetched(OK, answer(MP3));
  assert.deepEqual(
    written.map((w) => w.file),
    ['tool-made-path.mp3'],
  );
  for (const bad of [
    'http://storage.elevenlabsusercontent.com/a.mp3',
    'https://elevenlabsusercontent.com.evil.example/a.mp3',
    'https://evil.example/elevenlabsusercontent.com/a.mp3',
    'file:///etc/passwd',
  ]) {
    await assert.rejects(fetched(bad, answer(MP3)), /address_refused/, bad);
  }
});

test('the size cap holds while the bytes arrive, and the type and header are checked first', async () => {
  let pulled = 0;
  const endless = new ReadableStream({
    pull(controller) {
      pulled += 1;
      controller.enqueue(new Uint8Array(1024 * 1024).fill(0xff));
    },
  });
  await assert.rejects(fetched(OK, answer(endless)), /handover_size/);
  assert.ok(pulled <= 32, `stopped after ${pulled} MB`);
  const declared = answer(MP3, {
    'content-type': 'audio/mpeg',
    'content-length': String(MAX_RECORDING_BYTES + 1),
  });
  await assert.rejects(fetched(OK, declared), /handover_size/);
  await assert.rejects(fetched(OK, answer(MP3, { 'content-type': 'text/html' })), /not_audio/);
  await assert.rejects(fetched(OK, answer(new TextEncoder().encode('<html>'))), /not_mp3/);
  await assert.rejects(fetched(OK, answer(MP3, {}, 403)), /handover_http_403/);
});

test('uploads go only to the host the server issued', () => {
  assert.ok(
    checkedUrl(
      'https://direct-uploads-oci-us-ashburn-1-vop1.mux.com/upload/x?token=t',
      MUX_UPLOAD_HOST,
      'video.upload',
    ),
  );
  assert.throws(
    () => checkedUrl('https://mux.com.evil.example/x', MUX_UPLOAD_HOST, 'video.upload'),
    /refused/,
  );
  assert.ok(
    checkedUrl('https://abc.supabase.co/storage/v1/x', 'abc.supabase.co', 'narration.keep'),
  );
  assert.throws(
    () => checkedUrl('https://other.supabase.co/storage/v1/x', 'abc.supabase.co', 'narration.keep'),
    /refused/,
  );
});

test('a scene break too short to find is placed by the text, so the message says where to listen', () => {
  // Three scenes of 150 characters at 15 a second; the break after scene 2 has no silence.
  const scenes = [
    { narration: 'a'.repeat(150) },
    { narration: 'b'.repeat(150) },
    { narration: 'c'.repeat(150) },
  ];
  const silences = [
    { start: 0, end: 0.6 },
    { start: 10.6, end: 12.6 },
    { start: 33, end: 33.4 },
    { start: 34.6, end: Infinity },
  ];
  assert.match(
    weakestBreak(silences, 36.1, scenes, 0.6),
    /break after scene 2, expected near 23 s of the recording: within 5 s of there, no silence of 0\.3 s or more/,
  );
});
