import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { obtainRecording } from '../src/recordings.mjs';

const KEPT = new Uint8Array([0x49, 0x44, 0x33, 4, 0, 0, 1]);
const HANDED = new Uint8Array([0x49, 0x44, 0x33, 4, 0, 0, 2]);
const STORAGE = 'project.storage.example';
const lesson = { key: 'year-8/08-shapes-and-symmetry/8-4-3d-shapes' };

// fresh: what the project answers when asked again for the lesson's recording.
function setup(fresh) {
  const calls = { project: [], puts: [], edits: [] };
  const project = {
    storageHost: STORAGE,
    call: async (body) => {
      calls.project.push(body.kind);
      if (body.kind === 'narration')
        return { items: fresh ? [{ source_key: body.items[0].source_key, ...fresh }] : [] };
      return body.kind === 'narration_upload' ? { upload_url: `https://${STORAGE}/up` } : {};
    },
  };
  const fetchFn = async (url, init) => {
    assert.equal(init.redirect, 'error');
    if (init.method === 'PUT') {
      calls.puts.push(new Uint8Array(init.body));
      return new Response(null, { status: 200 });
    }
    // A link signed at the start of the run has expired by now: Storage answers 400.
    if (url.endsWith('/expired.mp3')) return new Response('expired', { status: 400 });
    const body = new URL(url).hostname === STORAGE ? KEPT : HANDED;
    return new Response(body, { status: 200, headers: { 'content-type': 'audio/mpeg' } });
  };
  const audio = {
    insertSilences: async (input, edits, file) => {
      calls.edits.push(edits);
      const { writeFile } = await import('node:fs/promises');
      await writeFile(file, await readFile(input));
    },
  };
  return { calls, deps: { project, audio, fetchFn } };
}

const kept = { cached_url: `https://${STORAGE}/kept.mp3` };
const handover = {
  url: 'https://storage.elevenlabsusercontent.com/a/b.mp3?sig=1',
  edits: [{ insert_silence_at_s: 45.03, duration_s: 0.25 }],
};

test('a kept recording is used when nothing new was handed over', async () => {
  const { calls, deps } = setup(kept);
  const work = await mkdtemp(path.join(tmpdir(), 'rec-'));
  const got = await obtainRecording(lesson, { hash: 'h', item: kept }, deps, work);
  assert.equal(got.from, 'kept');
  assert.deepEqual(new Uint8Array(await readFile(got.file)), KEPT);
  assert.deepEqual(calls.puts, []);
});

test('a recording handed over again for the same text replaces the kept one, with its edits', async () => {
  const { calls, deps } = setup({ ...kept, handover });
  const work = await mkdtemp(path.join(tmpdir(), 'rec-'));
  const got = await obtainRecording(lesson, { hash: 'h', item: { ...kept, handover } }, deps, work);
  assert.equal(got.from, 'handed_over');
  assert.deepEqual(new Uint8Array(await readFile(got.file)), HANDED);
  assert.deepEqual(calls.edits, [handover.edits]);
  assert.deepEqual(calls.puts, [HANDED]);
  assert.deepEqual(calls.project, ['narration', 'narration_upload', 'narration_cached']);
});

test('no recording at all answers null', async () => {
  const { deps } = setup();
  const work = await mkdtemp(path.join(tmpdir(), 'rec-'));
  assert.equal(await obtainRecording(lesson, { hash: 'h', item: {} }, deps, work), null);
});

test('a kept recording is read through a link signed when its lesson starts, not at the run start', async () => {
  const { calls, deps } = setup(kept);
  const work = await mkdtemp(path.join(tmpdir(), 'rec-'));
  const started = { cached_url: `https://${STORAGE}/expired.mp3` };
  const got = await obtainRecording(lesson, { hash: 'h', item: started }, deps, work);
  assert.equal(got.from, 'kept');
  assert.deepEqual(new Uint8Array(await readFile(got.file)), KEPT);
  assert.deepEqual(calls.project, ['narration']);
  assert.deepEqual(calls.puts, []);
});

test('a recording that is gone when its lesson starts stops that lesson, never a silent video', async () => {
  const { calls, deps } = setup(null);
  const work = await mkdtemp(path.join(tmpdir(), 'rec-'));
  await assert.rejects(
    obtainRecording(lesson, { hash: 'h', item: kept }, deps, work),
    /narration\.gone/,
  );
  assert.deepEqual(calls.puts, []);
});
