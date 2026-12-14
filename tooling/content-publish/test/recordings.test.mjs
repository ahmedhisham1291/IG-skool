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

function setup() {
  const calls = { project: [], puts: [], edits: [] };
  const project = {
    storageHost: STORAGE,
    call: async (body) => {
      calls.project.push(body.kind);
      return body.kind === 'narration_upload' ? { upload_url: `https://${STORAGE}/up` } : {};
    },
  };
  const fetchFn = async (url, init) => {
    assert.equal(init.redirect, 'error');
    if (init.method === 'PUT') {
      calls.puts.push(new Uint8Array(init.body));
      return new Response(null, { status: 200 });
    }
    const body = url.includes('elevenlabsusercontent.com') ? HANDED : KEPT;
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
  const { calls, deps } = setup();
  const work = await mkdtemp(path.join(tmpdir(), 'rec-'));
  const got = await obtainRecording(lesson, { hash: 'h', item: kept }, deps, work);
  assert.equal(got.from, 'kept');
  assert.deepEqual(new Uint8Array(await readFile(got.file)), KEPT);
  assert.deepEqual(calls.puts, []);
});

test('a recording handed over again for the same text replaces the kept one, with its edits', async () => {
  const { calls, deps } = setup();
  const work = await mkdtemp(path.join(tmpdir(), 'rec-'));
  const got = await obtainRecording(lesson, { hash: 'h', item: { ...kept, handover } }, deps, work);
  assert.equal(got.from, 'handed_over');
  assert.deepEqual(new Uint8Array(await readFile(got.file)), HANDED);
  assert.deepEqual(calls.edits, [handover.edits]);
  assert.deepEqual(calls.puts, [HANDED]);
  assert.deepEqual(calls.project, ['narration_upload', 'narration_cached']);
});

test('no recording at all answers null', async () => {
  const { deps } = setup();
  const work = await mkdtemp(path.join(tmpdir(), 'rec-'));
  assert.equal(await obtainRecording(lesson, { hash: 'h', item: {} }, deps, work), null);
});
