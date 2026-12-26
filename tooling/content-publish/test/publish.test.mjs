import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { discover } from '../src/lessons.mjs';
import { MockProject } from '../src/project.mjs';
import { run, summaryNotes, tracksNote, unfinishedVideos, voiceLabel } from '../src/publish.mjs';
import { judge } from '../src/video.mjs';

const repo = path.resolve(import.meta.dirname, '..', '..', '..');
const config = JSON.parse(
  await readFile(path.join(repo, 'tooling/content-publish/config.json'), 'utf8'),
);

async function setup() {
  const dir = await mkdtemp(path.join(tmpdir(), 'content-publish-'));
  await cp(
    path.join(repo, 'content/year-8/01-integers/1-3-square-cube-roots'),
    path.join(dir, 'content/year-8/01-integers/1-3-square-cube-roots'),
    { recursive: true },
  );
  const lessons = discover(path.join(dir, 'content'));
  const renders = [];
  const deps = {
    project: new MockProject(),
    narrator: null,
    narratorKind: 'none',
    narration: config.narration,
    audio: {
      probe: async () => ({ width: 1920, height: 1080, videoSeconds: 400, audioSeconds: null }),
      loudness: async () => null,
    },
    render: async ({ outDir }) => {
      const file = path.join(outDir, 'out.mp4');
      await writeFile(file, 'video bytes');
      renders.push(file);
      return file;
    },
    judge,
    rendererHash: 'r1',
    paths: { cache: path.join(dir, 'cache'), work: path.join(dir, 'work'), renderer: '' },
    config,
    log: () => {},
    sleep: async () => {},
  };
  return { dir, lessons, deps, renders };
}

const steps = (report) => report[0].steps.filter((s) => !s.startsWith('quality='));

test('a first run imports, uploads and publishes; a second run changes nothing', async () => {
  const { lessons, deps, renders } = await setup();
  const first = await run(lessons, deps, { publish: true });
  assert.equal(first[0].failed, null);
  assert.deepEqual(steps(first), ['pack=imported', 'video=uploaded', 'lesson=published_now']);
  const imported = deps.project.calls.filter((k) => k === 'import').length;
  const second = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(second), ['pack=unchanged', 'video=unchanged', 'lesson=published']);
  assert.equal(renders.length, 1, 'rendered once');
  assert.equal(deps.project.calls.filter((k) => k === 'import').length, imported, 'imported once');
});

test('production catches up after missed runs, with the videos the test runs drew', async () => {
  const { dir, lessons: first, deps, renders } = await setup();
  const other = 'content/year-8/01-integers/1-4-indices';
  await cp(path.join(repo, other), path.join(dir, other), { recursive: true });
  const lessons = discover(path.join(dir, 'content'));
  assert.equal(lessons.length, 2);
  const production = { ...deps, project: new MockProject() };
  // Test got both lessons, then a change of each in its own merge; production had only the first.
  await run(first, production, { publish: true });
  await run(lessons, deps, { publish: true });
  for (const [i, lesson] of lessons.entries()) {
    const file = path.join(lesson.dir, i === 0 ? 'pack.json' : 'video/script.md');
    const text = await readFile(file, 'utf8');
    if (i === 0) {
      const pack = JSON.parse(text);
      pack.lesson.summary = 'A corrected summary.';
      await writeFile(file, JSON.stringify(pack));
    } else await writeFile(file, `${text}\n`);
    await run(lessons, deps, { publish: true });
  }
  const drawn = renders.length;
  const caught = await run(lessons, production, { publish: true });
  const by = caught.map((r) => r.steps.filter((s) => !s.startsWith('quality=')));
  assert.deepEqual(by, [
    ['pack=updated', 'video=unchanged', 'lesson=published'],
    ['pack=imported', 'video=uploaded', 'lesson=published_now'],
  ]);
  assert.equal(renders.length, drawn, 'nothing drawn again for production');
  assert.equal(production.project.uploads.length, 2, 'each video uploaded once');
});

test('a video Mux still prepares counts as unfinished; an errored or a ready one does not', () => {
  const lesson = (key, ...steps) => ({ key, steps, failed: null });
  const report = [
    lesson('a', 'video=uploaded', 'video=waiting_for_mux(uploading)'),
    lesson('b', 'video=replaced', 'video=waiting_for_mux(ready)'),
    lesson('c', 'video=waiting_for_mux(errored)'),
    lesson('d', 'video=unchanged', 'lesson=published'),
    lesson('e', 'video=waiting_for_voice'),
  ];
  assert.deepEqual(unfinishedVideos(report), ['a', 'b']);
});

test('a lesson staff set back to draft stays hidden until its pack changes', async () => {
  const { lessons, deps } = await setup();
  await run(lessons, deps, { publish: true });
  const row = [...deps.project.rows.values()][0];
  row.lesson_status = 'draft';
  const second = await run(lessons, deps, { publish: true });
  assert.equal(second[0].failed, null);
  assert.deepEqual(steps(second), ['pack=unchanged', 'video=unchanged', 'lesson=kept_hidden']);
  assert.equal(row.lesson_status, 'draft');
  const third = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(third), ['pack=unchanged', 'video=unchanged', 'lesson=kept_hidden']);
  const packFile = path.join(lessons[0].dir, 'pack.json');
  const pack = JSON.parse(await readFile(packFile, 'utf8'));
  pack.lesson.summary = 'A corrected summary.';
  await writeFile(packFile, JSON.stringify(pack));
  const changed = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(changed), ['pack=updated', 'video=unchanged', 'lesson=published_now']);
  assert.equal([...deps.project.rows.values()][0].lesson_status, 'published');
});

test('a new lesson of a unit staff hid is published inside it; the unit stays hidden', async () => {
  const { lessons, deps } = await setup();
  const unit = lessons[0].key.split('/').slice(0, 2).join('/');
  deps.project.hiddenUnits.add(unit);
  const report = await run(lessons, deps, { publish: true });
  assert.equal(report[0].failed, null);
  assert.deepEqual(steps(report), [
    'pack=imported',
    'video=uploaded',
    'lesson=published_now',
    'unit=kept_hidden',
  ]);
  assert.match(
    summaryNotes(report).join(' '),
    new RegExp(`Unit kept hidden: ${lessons[0].key}\\.`),
  );
});

test('a live lesson updated by a run and hidden after it stays hidden', async () => {
  const { lessons, deps } = await setup();
  await run(lessons, deps, { publish: true });
  const packFile = path.join(lessons[0].dir, 'pack.json');
  const pack = JSON.parse(await readFile(packFile, 'utf8'));
  pack.lesson.summary = 'A newer summary.';
  await writeFile(packFile, JSON.stringify(pack));
  const updated = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(updated), ['pack=updated', 'video=unchanged', 'lesson=published']);
  [...deps.project.rows.values()][0].lesson_status = 'draft';
  const hidden = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(hidden), ['pack=unchanged', 'video=unchanged', 'lesson=kept_hidden']);
});

test('a changed pack is updated in place; a changed script is rendered and replaced', async () => {
  const { lessons, deps, renders } = await setup();
  await run(lessons, deps, { publish: true });
  const lessonId = [...deps.project.rows.values()][0].lesson_id;
  const packFile = path.join(lessons[0].dir, 'pack.json');
  const pack = JSON.parse(await readFile(packFile, 'utf8'));
  pack.lesson.summary = 'A new summary.';
  await writeFile(packFile, JSON.stringify(pack));
  const scriptFile = path.join(lessons[0].dir, 'video/script.md');
  await writeFile(scriptFile, `${await readFile(scriptFile, 'utf8')}\n`);
  const again = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(again), ['pack=updated', 'video=replaced', 'lesson=published']);
  assert.equal([...deps.project.rows.values()][0].lesson_id, lessonId);
  assert.equal(renders.length, 2);
});

test('the pack gets the lab of its folder', async () => {
  const { lessons, deps } = await setup();
  const seen = [];
  const call = deps.project.call.bind(deps.project);
  deps.project.call = (body) => (
    body.kind === 'import' && seen.push(JSON.parse(body.pack_text)),
    call(body)
  );
  await run(lessons, deps, {});
  assert.equal(seen[0].lesson.lab_slug, 'y8-1-3-square-cube-roots');
});

test('without Mux nothing is rendered and the lesson waits unless allowed', async () => {
  const { lessons, deps, renders } = await setup();
  deps.project.videoEnabled = false;
  const held = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(held), [
    'pack=imported',
    'video=skipped',
    'lesson=draft(video_not_ready)',
  ]);
  const allowed = await run(lessons, deps, { publish: true, allowNoVideo: true });
  assert.deepEqual(steps(allowed), ['pack=unchanged', 'video=skipped', 'lesson=published_now']);
  assert.equal(renders.length, 0);
});

test('a plan changes nothing', async () => {
  const { lessons, deps, renders } = await setup();
  const plan = await run(lessons, deps, { publish: true, plan: true });
  assert.deepEqual(steps(plan), [
    'pack=would_import',
    'video=would_render',
    'lesson=draft(video_not_ready)',
  ]);
  assert.deepEqual(deps.project.calls, ['state', 'narration'], 'reads only');
  assert.equal(renders.length, 0);
});

test('a video that fails the quality bar is not uploaded and the lesson stays a draft', async () => {
  const { lessons, deps } = await setup();
  deps.audio.probe = async () => ({
    width: 1280,
    height: 720,
    videoSeconds: 400,
    audioSeconds: null,
  });
  const report = await run(lessons, deps, { publish: true });
  assert.match(report[0].failed, /quality_check_failed not_1080p/);
  assert.equal(deps.project.uploads.length, 0);
  assert.equal([...deps.project.rows.values()][0].lesson_status, 'draft');
});

test('a video uploaded in the panel is kept, needs no captions and lets the lesson publish', async () => {
  const { lessons, deps, renders } = await setup();
  await run(lessons, deps, {});
  const row = [...deps.project.rows.values()][0];
  row.video = { status: 'ready', replacing: false, tracks: 0, source: 'manual' };
  const before = renders.length;
  const report = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(report), ['pack=unchanged', 'video=manual(kept)', 'lesson=published_now']);
  assert.equal(renders.length, before, 'not rendered again');
  const replaced = await run(lessons, deps, { publish: true, replaceManual: true });
  assert.deepEqual(steps(replaced), ['pack=unchanged', 'video=replaced', 'lesson=published']);
});

test('the English track of a pipeline video is removed; the video is not rendered again', async () => {
  const { lessons, deps, renders } = await setup();
  await run(lessons, deps, { publish: true });
  // The test project on 14 Dec: the voiced video ready, its English track stuck at preparing.
  const row = [...deps.project.rows.values()][0];
  row.video = { ...row.video, tracks: 1 };
  const report = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(report), [
    'pack=unchanged',
    'video=unchanged',
    'tracks=removed_1',
    'lesson=published',
  ]);
  assert.equal(row.video.tracks, 0);
  assert.equal(renders.length, 1, 'rendered once, in the first run');
  const again = await run(lessons, deps, { publish: true });
  assert.deepEqual(steps(again), ['pack=unchanged', 'video=unchanged', 'lesson=published']);
});

test('the run log names the voice and the tracks as they are', () => {
  assert.equal(voiceLabel({ narrator: {}, narratorKind: 'elevenlabs' }, true), 'elevenlabs');
  assert.equal(voiceLabel({ narrator: null }, true), 'provided_recordings');
  assert.equal(voiceLabel({ narrator: null, provided: false }, true), 'none');
  assert.equal(voiceLabel({ narrator: null }, false), 'none');
  assert.equal(
    tracksNote({ outcome: 'waiting', removed: 0, tracks: [] }),
    'tracks=waiting_for_mux',
  );
  assert.equal(
    tracksNote({
      outcome: 'settled',
      removed: 1,
      tracks: [
        { name: 'Arabic', status: 'ready', tries: 1, error_message: null },
        { name: 'French', status: 'errored', tries: 3, error_message: 'Mux could not use it.' },
      ],
    }),
    'tracks=removed_1,Arabic:ready,French:errored(tries_3)(Mux could not use it.)',
  );
});

test('a handed-over recording is fetched once, kept, rendered with voice; a later text change keeps the video', async () => {
  const { lessons, deps, renders } = await setup();
  const { readScenes } = await import('../src/video.mjs');
  const { narrationHash } = await import('../narration-text.mjs');
  const scenes = await readScenes(lessons[0].dir);
  const { splitCaptions } = await import('../../lesson-video/src/timing.mjs');
  // Speech at 15 characters a second with 2-second breaks, after a 0.6 s lead-in, and a 0.3 s
  // pause after every caption line inside a scene.
  let t = 0.6;
  const breaks = [];
  const inner = [];
  scenes.forEach((s, i) => {
    splitCaptions(s.narration).forEach((line, j, all) => {
      t += line.length / 15;
      if (j < all.length - 1) {
        inner.push({ start: t, end: t + 0.3 });
        t += 0.3;
      }
    });
    if (i < scenes.length - 1) breaks.push({ start: t, end: t + 2 });
    t += 2;
  });
  const length = t + 1.5;
  const lead = { start: 0, end: 0.6 };
  const tail = { start: length - 1.5, end: Infinity };
  Object.assign(deps.audio, {
    duration: async () => length,
    join: async (_parts, file) => writeFile(file, 'wav'),
    silences: async () => [lead, ...breaks, tail],
    pauses: async () => [lead, ...[...inner, ...breaks].sort((a, b) => a.start - b.start), tail],
    insertSilences: async (_in, _edits, file) => writeFile(file, 'edited'),
    probe: async () => ({ width: 1920, height: 1080, videoSeconds: length, audioSeconds: length }),
    loudness: async () => ({ lufs: -16.2, truePeak: -1.6 }),
  });
  const fetched = [];
  deps.fetchFn = async (url, init = {}) => {
    fetched.push(init.method ?? 'GET');
    assert.equal(init.redirect, 'error', 'no redirect is followed');
    return new Response(new Uint8Array([0x49, 0x44, 0x33, 1, 2]), {
      headers: { 'content-type': 'audio/mpeg' },
    });
  };
  const hash = narrationHash(scenes);
  deps.project.handovers.set(lessons[0].key, {
    hash,
    url: 'https://x.elevenlabsusercontent.com/r.mp3',
  });
  const first = await run(lessons, deps, { publish: true });
  assert.equal(first[0].failed, null, first[0].failed);
  assert.ok(first[0].steps.some((s) => s.startsWith('voice=recording_handed_over')));
  const quality = JSON.parse(first[0].steps.find((s) => s.startsWith('quality=')).slice(8));
  assert.ok(quality.caption_sync_s <= 0.05, `captions at the voice: ${quality.caption_sync_s}`);
  assert.equal(quality.step_sync_s, 0, 'steps at their lines');
  assert.deepEqual(fetched, ['GET', 'PUT'], 'downloaded once and kept');
  assert.equal(deps.project.handovers.size, 0, 'the handed-over row is gone');
  const again = await run(lessons, deps, { publish: true });
  assert.ok(again[0].steps.includes('video=unchanged'));
  assert.equal(renders.length, 1);
  // The narration text changes: the voiced video is kept until a new recording arrives.
  const scriptFile = path.join(lessons[0].dir, 'video/script.md');
  await writeFile(
    scriptFile,
    (await readFile(scriptFile, 'utf8')).replace('**Narration:**\n', '**Narration:**\nNew words. '),
  );
  deps.project.handovers.set(lessons[0].key, {
    hash: 'old',
    url: 'https://x.elevenlabsusercontent.com/r.mp3',
  });
  const changed = await run(lessons, deps, { publish: true });
  assert.ok(
    changed[0].steps.includes('narration=out_of_date(record_again)'),
    changed[0].steps.join(' '),
  );
  assert.ok(changed[0].steps.includes('video=kept(narration_missing)'));
  assert.equal(renders.length, 1, 'no silent render over the voiced video');
});

test('the run summary says in plain words that a hidden lesson stays hidden', () => {
  const report = [
    { key: 'year-8/01-integers/1-3-a', steps: ['pack=unchanged', 'lesson=kept_hidden'] },
    { key: 'year-8/01-integers/1-4-b', steps: ['pack=unchanged', 'lesson=published'] },
  ];
  const [line, ...rest] = summaryNotes(report);
  assert.deepEqual(rest, []);
  assert.match(line, /^Kept hidden: year-8\/01-integers\/1-3-a\./);
  assert.match(line, /stays hidden until its pack or its video changes/);
  assert.deepEqual(summaryNotes([report[1]]), []);
});
