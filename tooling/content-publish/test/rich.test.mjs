// Rich lesson videos in a run (docs/adr/0116): rendered only from a kept take, never without it.
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { discover } from '../src/lessons.mjs';
import { MockProject } from '../src/project.mjs';
import { run } from '../src/publish.mjs';
import { richVoiceHash } from '../src/rich.mjs';
import { judge } from '../src/video.mjs';

const repo = path.resolve(import.meta.dirname, '..', '..', '..');
const config = JSON.parse(
  await readFile(path.join(repo, 'tooling/content-publish/config.json'), 'utf8'),
);
const FOLDER = 'content/year-8/01-integers/1-3-square-cube-roots';
const MP3 = new Uint8Array([0x49, 0x44, 0x33, 4, 0, 0, 9]);
const voiceJson = (length) =>
  JSON.stringify({
    format: 'ig-skool/rich-voice',
    version: 1,
    take: { sha256: 'a'.repeat(64), decoded_sha256: 'b'.repeat(64), samples: 1000 },
    decode: { sample_rate: 44100, sample_format: 'f32' },
    fade: { samples: 0, first: 0 },
    slices: [{ from: 0, to: 1000, at: 10 }],
    length,
    gain: null,
    encode: { codec: 'aac', bitrate: '192k', sample_rate: null, at: 'track' },
  });

async function setup() {
  const dir = await mkdtemp(path.join(tmpdir(), 'content-publish-rich-'));
  const lessonDir = path.join(dir, FOLDER);
  await cp(path.join(repo, FOLDER), lessonDir, { recursive: true });
  await rm(path.join(lessonDir, 'video'), { recursive: true, force: true });
  await mkdir(path.join(lessonDir, 'video-rich', 'scenes'), { recursive: true });
  await writeFile(path.join(lessonDir, 'video-rich', 'index.html'), '<!doctype html>');
  await writeFile(path.join(lessonDir, 'video-rich', 'voice.json'), voiceJson(2000));
  const lessons = discover(path.join(dir, 'content'));
  const produced = [];
  const fetched = [];
  const deps = {
    project: new MockProject(),
    narrator: null,
    narratorKind: 'none',
    narration: config.narration,
    audio: {},
    render: async () => assert.fail('a rich lesson never goes through the scene renderer'),
    judge,
    rendererHash: 'r1',
    richRendererHash: 'rich1',
    rich: {
      produce: async ({ take, out }) => {
        produced.push(await readFile(take));
        await writeFile(out, 'rich video bytes');
        return { file: out, numbers: { video_s: 1 } };
      },
      judge: async () => ({ numbers: { video_s: 1 }, failures: [] }),
    },
    fetchFn: async (url, init) => {
      fetched.push(url);
      if (init.method === 'PUT') return new Response(null, { status: 200 });
      return new Response(MP3, { status: 200, headers: { 'content-type': 'audio/mpeg' } });
    },
    paths: { cache: path.join(dir, 'cache'), work: path.join(dir, 'work'), renderer: '' },
    config,
    log: () => {},
    sleep: async () => {},
  };
  return { lessons, lessonDir, deps, produced, fetched };
}

const steps = (report) => report[0].steps.filter((s) => !s.startsWith('quality='));
const handOver = async (deps, lessons, lessonDir) =>
  deps.project.handovers.set(lessons[0].key, {
    hash: await richVoiceHash(lessonDir),
    url: 'https://storage.elevenlabsusercontent.com/take.mp3?sig=1',
  });

test('a rich lesson without its take renders and uploads nothing, and stays a draft', async () => {
  const { lessons, deps, produced } = await setup();
  assert.equal(lessons[0].rich, true);
  const report = await run(lessons, deps, { publish: true });
  assert.equal(report[0].failed, null);
  assert.deepEqual(steps(report), [
    'pack=imported',
    'video=waiting_for_voice',
    'lesson=draft(video_not_ready)',
  ]);
  assert.equal(produced.length, 0);
  assert.equal(deps.project.uploads.length, 0);
});

test('a handed-over take is kept first, then rendered, uploaded and published once', async () => {
  const { lessons, lessonDir, deps, produced } = await setup();
  await handOver(deps, lessons, lessonDir);
  const first = await run(lessons, deps, { publish: true });
  assert.equal(first[0].failed, null);
  assert.deepEqual(steps(first), [
    'pack=imported',
    'voice=take_handed_over',
    'video=uploaded',
    'lesson=published_now',
  ]);
  assert.deepEqual(new Uint8Array(produced[0]), MP3, 'rendered from the handed-over take');
  assert.equal(deps.project.handovers.size, 0, 'the take is kept and the address dropped');
  const second = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(second), ['pack=unchanged', 'video=unchanged', 'lesson=published']);
  assert.equal(produced.length, 1, 'rendered once');
  assert.equal(deps.project.uploads.length, 1, 'uploaded once');
});

test('a changed voice.json without its take keeps the live video and renders nothing', async () => {
  const { lessons, lessonDir, deps, produced } = await setup();
  await handOver(deps, lessons, lessonDir);
  await run(lessons, deps, { publish: true });
  await writeFile(path.join(lessonDir, 'video-rich', 'voice.json'), voiceJson(2001));
  const report = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(report), [
    'pack=unchanged',
    'video=kept(voice_missing)',
    'lesson=published',
  ]);
  assert.equal(produced.length, 1);
  assert.equal(deps.project.uploads.length, 1);
});

test('a changed scene file with the take kept renders again from the kept take', async () => {
  const { lessons, lessonDir, deps, produced, fetched } = await setup();
  await handOver(deps, lessons, lessonDir);
  await run(lessons, deps, { publish: true });
  await writeFile(path.join(lessonDir, 'video-rich', 'scenes', 's1.js'), '// a new scene');
  const report = await run(lessons, deps, { publish: true });
  assert.equal(report[0].failed, null);
  assert.deepEqual(steps(report), [
    'pack=unchanged',
    'voice=take_kept',
    'video=replaced',
    'lesson=published',
  ]);
  assert.equal(produced.length, 2);
  assert.match(
    fetched.at(-1),
    /^https:\/\/kept\.example\.com\//,
    'from the project, not ElevenLabs',
  );
});

test('a plan says what would happen and changes nothing', async () => {
  const { lessons, lessonDir, deps, produced } = await setup();
  await handOver(deps, lessons, lessonDir);
  const report = await run(lessons, deps, { publish: true, plan: true });
  assert.deepEqual(steps(report), [
    'pack=would_import',
    'video=would_render',
    'lesson=draft(video_not_ready)',
  ]);
  assert.equal(produced.length, 0);
  assert.equal(deps.project.handovers.size, 1, 'the take was not fetched');
});

test('with the video step off, a rich lesson is skipped like any other', async () => {
  const { lessons, deps } = await setup();
  deps.project = new MockProject({ videoEnabled: false });
  const report = await run(lessons, deps, { publish: true, allowNoVideo: true });
  assert.deepEqual(steps(report), ['pack=imported', 'video=skipped', 'lesson=published_now']);
});
