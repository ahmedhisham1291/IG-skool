// One publishing run, in phases over the chosen lessons, so that Mux processes every video while
// the next one renders:
//   1. read each folder: the pack (schema-checked), its pictures, the lab, the hashes
//   2. ask the project what it holds (content_sources)
//   3. import every changed pack (a known folder updates the same lesson and questions)
//   4. narrate, render, check and upload every changed video
//   5. wait for Mux, then settle the caption tracks (a pipeline video draws its captions in the
//      frame and keeps no English track, adr 0052)
//   6. publish the lessons whose every part is in place (only with --publish); a lesson staff set
//      back to draft stays hidden until its pack or video changes (the server decides, adr 0057)
//      A lesson whose pack carries `withdrawn` (adr 0129) is only withdrawn: a draft nobody can
//      publish, with no import and no video, until a run finds its pack without the marker
//   7. import each unit's unit-test.json; published once all its lessons are (adr 0067)
// A lesson that fails is reported and left as it was; the others go on. Running again is safe:
// unchanged parts are skipped by their hashes.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  answerChecksSchema,
  checkPackKeys,
  parseLessonPack,
  packPictureLinks,
} from '@ig-skool/shared';
import { hashOf, sha256 } from './hash.mjs';
import { courseLines, signed, subjectOf } from './lessons.mjs';
import { withLines } from './line-split.mjs';
import { narrate } from './narration.mjs';
import { prepareProvided } from './provided.mjs';
import { obtainRecording, recordingsFor } from './recordings.mjs';
import { richVideos } from './rich.mjs';
import { runUnitTests } from './unit-tests.mjs';
import { captionsFor, readScenes, stepsDriftFor } from './video.mjs';

const STATE_CHUNK = 200;

/**
 * Reads a lesson folder into the import request and the hashes (phase 1). `checkKeys: false` reads
 * content that is already published: a key rule younger than it says nothing about what is live.
 */
export async function readLesson(lesson, config, { checkKeys = true } = {}) {
  const text = await readFile(path.join(lesson.dir, 'pack.json'), 'utf8');
  const parsed = parseLessonPack(text);
  if (!parsed.ok)
    throw new Error(
      `pack_invalid: ${parsed.issues
        .slice(0, 3)
        .map((i) => i.path ?? i.message)
        .join('; ')}`,
    );
  // The answer-key check of W46: every keyed answer and the reviewer's answer-checks.json.
  const checksFile = path.join(lesson.dir, 'answer-checks.json');
  const checks = existsSync(checksFile)
    ? answerChecksSchema.parse(JSON.parse(await readFile(checksFile, 'utf8')))
    : {};
  const keyProblems = checkKeys ? checkPackKeys(parsed.pack, checks) : [];
  if (keyProblems.length > 0) throw new Error(`answer_keys: ${keyProblems.slice(0, 3).join('; ')}`);
  const pack = JSON.parse(text);
  if (lesson.hasLab && !pack.lesson.lab_slug)
    pack.lesson.lab_slug = `y${lesson.year}-${lesson.folder}`;
  const files = packPictureLinks(pack.lesson.notes_md ?? '').files;
  const pictures = [];
  for (const file of files) {
    const bytes = await readFile(path.join(lesson.dir, 'diagrams', file));
    pictures.push({ file, data_base64: bytes.toString('base64'), sha: sha256(bytes) });
  }
  const subject = subjectOf(lesson, config);
  const request = {
    kind: 'import',
    source_key: lesson.key,
    school_year: lesson.year,
    subject,
    section: lesson.place?.section ?? { title: lesson.unit.title, position: lesson.unit.position },
    ...(lesson.place?.also.length ? { also: lesson.place.also } : {}),
    position: lesson.place?.position ?? lesson.position,
    pack_text: JSON.stringify(pack),
    pictures: pictures.map(({ file, data_base64 }) => ({ file, data_base64 })),
  };
  request.pack_hash = hashOf({
    v: 1,
    ...request,
    pack_text: sha256(request.pack_text),
    pictures: pictures.map((p) => [p.file, p.sha]),
  });
  request.section = signed(request.section, lesson.mainBook);
  if (request.also)
    request.also = request.also.map((a) => ({ ...a, section: signed(a.section, lesson.mainBook) }));
  return request;
}

/** The `withdrawn` marker of a lesson's request (adr 0129), or null. */
export function withdrawnOf(request) {
  return JSON.parse(request.pack_text).lesson.withdrawn ?? null;
}

/** True when the project holds exactly this marker. */
export const sameMarker = (held, marker) =>
  Boolean(held) && held.reason === marker.reason && held.date === marker.date;

/**
 * Withdraws the lessons whose packs carry the marker, first of all, and answers them. One the
 * project does not hold is left out of it. Repeating it changes nothing.
 */
async function withdrawLessons(lessons, { requests, state, project, options, note, fail, log }) {
  const withdrawn = lessons.filter((l) => withdrawnOf(requests.get(l.key)));
  for (const l of withdrawn) {
    const marker = withdrawnOf(requests.get(l.key));
    const held = state.get(l.key);
    log(`publish.withdrawn ${l.key} date=${marker.date} reason=${JSON.stringify(marker.reason)}`);
    if (!held) note(l, 'lesson=withdrawn(not_on_this_project)');
    else if (sameMarker(held.withdrawn, marker)) note(l, 'lesson=withdrawn');
    else if (options.plan || !options.publish) note(l, 'lesson=would_withdraw');
    else {
      try {
        await project.call({ kind: 'withdraw', source_key: l.key, withdrawn: marker });
        note(l, 'lesson=withdrawn_now');
      } catch (e) {
        fail(l, 'withdraw', e);
      }
    }
  }
  return new Set(withdrawn.map((l) => l.key));
}

/** The covers of a recap request (adr 0112), or null for a one-topic lesson. */
export function coversOf(request) {
  const lesson = JSON.parse(request.pack_text).lesson;
  return lesson.kind === 'recap' ? (lesson.covers ?? []) : null;
}

/** The lessons with every recap item after the one-topic lessons, each group in course order. */
export function recapsLast(lessons, requests) {
  const isRecap = (l) => requests.get(l.key) && coversOf(requests.get(l.key)) !== null;
  return [...lessons.filter((l) => !isRecap(l)), ...lessons.filter(isRecap)];
}

/** A recap request whose hash also names the covered lessons that exist on the project. */
export function withCoversHash(request, exists) {
  const covers = coversOf(request);
  if (covers === null) return request;
  return {
    ...request,
    pack_hash: hashOf({ v: 1, pack: request.pack_hash, covers: covers.filter(exists) }),
  };
}

/** The hash of what goes into a video: the scenes, the renderer and the narration settings. */
export async function videoHashOf(lesson, rendererHash, narration) {
  const read = (f) => readFile(path.join(lesson.dir, 'video', f));
  return hashOf({
    v: 1,
    script: sha256(await read('script.md')),
    scenes: sha256(await read('scenes.js')),
    renderer: rendererHash,
    narration,
  });
}

async function states(project, keys) {
  const map = new Map();
  for (let i = 0; i < keys.length; i += STATE_CHUNK) {
    const answer = await project.call({ kind: 'state', sources: keys.slice(i, i + STATE_CHUNK) });
    for (const s of answer.sources) map.set(s.source_key, s);
    map.videoEnabled = answer.video_enabled;
  }
  return map;
}

/** Where the narration of this run comes from, for the run log. */
export function voiceLabel(deps, videoOn) {
  if (deps.narrator) return deps.narratorKind;
  return videoOn && deps.provided !== false ? 'provided_recordings' : 'none';
}

/**
 * Runs the phases. `deps`: project, narrator (null: no voice), narration (settings and kind for
 * the hash), audio (ffmpeg tools), render, judge, rendererHash, paths { cache, work, renderer },
 * log, sleep. `options`: publish, allowNoVideo, plan, waitMinutes, render (false: skip videos),
 * replaceManual (replace a video uploaded in the panel; default: keep it).
 */
export async function run(lessons, deps, options) {
  const { project, log } = deps;
  const report = new Map(lessons.map((l) => [l.key, { key: l.key, steps: [], failed: null }]));
  const note = (l, step) => report.get(l.key).steps.push(step);
  const fail = (l, step, error) => {
    const r = report.get(l.key);
    r.failed = `${step}: ${String(error?.message ?? error).slice(0, 300)}`;
    log(`publish.failed ${l.key} ${r.failed}`);
  };
  const live = lessons.filter((l) => !report.get(l.key).failed);
  let out = new Set();
  /** The lessons that go on: not failed, and not withdrawn. */
  const ok = () => live.filter((l) => !report.get(l.key).failed && !out.has(l.key));

  // 1. Read
  const requests = new Map();
  for (const l of lessons) {
    try {
      requests.set(l.key, await readLesson(l, deps.config));
    } catch (e) {
      fail(l, 'read', e);
    }
  }
  // 2. State
  let state = await states(
    project,
    lessons.map((l) => l.key),
  );
  const videoOn = options.render !== false && state.videoEnabled;
  log(
    `publish.start lessons=${lessons.length} video=${videoOn ? 'on' : state.videoEnabled ? 'off_by_option' : 'off_mux_not_set_up'} voice=${voiceLabel(deps, videoOn)} mode=${options.plan ? 'plan' : 'run'}`,
  );

  for (const line of courseLines(lessons, deps.config)) log(line);

  out = await withdrawLessons(ok(), { requests, state, project, options, note, fail, log });

  // 3. Import. Recap items go last, and a recap's hash names which of its lessons exist, so a
  //    lesson imported later sends its recap again and the covers follow (adr 0112).
  const imported = new Set();
  for (const l of recapsLast(ok(), requests)) {
    const request = withCoversHash(
      requests.get(l.key),
      (key) => Boolean(state.get(key)) || imported.has(key),
    );
    const held = state.get(l.key);
    // A lesson that was withdrawn and whose pack has no marker now is imported again, which ends it.
    if (held?.pack_hash === request.pack_hash && !held.withdrawn) {
      note(l, 'pack=unchanged');
      continue;
    }
    if (options.plan) {
      note(l, 'pack=would_import');
      continue;
    }
    try {
      const done = await project.call(request);
      imported.add(l.key);
      note(l, done.created ? 'pack=imported' : 'pack=updated');
    } catch (e) {
      fail(l, 'import', e);
    }
  }
  if (!options.plan)
    state = await states(
      project,
      lessons.map((l) => l.key),
    );

  // 4. Video
  const wanted = new Map();
  const narrationKey = deps.narrator ? deps.narration : 'none';
  // Without a narrator (the default), narration comes from provided recordings.
  const recordings =
    videoOn && !deps.narrator && deps.provided !== false
      ? await recordingsFor(
          ok().filter((l) => l.hasVideo && !l.rich),
          project,
        )
      : null;
  for (const l of ok()) {
    if (!l.hasVideo || l.rich) continue;
    if (!videoOn) {
      note(l, 'video=skipped');
      continue;
    }
    const current = state.get(l.key)?.video;
    if (current?.source === 'manual' && current.status === 'ready' && !options.replaceManual) {
      wanted.set(l.key, { manual: true });
      note(l, 'video=manual(kept)');
      continue;
    }
    try {
      const entry = recordings?.get(l.key);
      const voiced = Boolean(entry?.item?.cached_url || entry?.item?.handover);
      if (entry?.item?.handover_out_of_date) note(l, 'narration=out_of_date(record_again)');
      const key = voiced ? { kind: 'provided', hash: entry.hash } : narrationKey;
      const hash = await videoHashOf(l, deps.rendererHash, key);
      if (recordings && !voiced && entry?.item?.kept_any && current?.status === 'ready') {
        // A voiced video whose text changed: kept until its new recording arrives.
        wanted.set(l.key, { manual: true });
        note(l, 'video=kept(narration_missing)');
        continue;
      }
      wanted.set(l.key, { hash });
      if (state.get(l.key)?.video_hash === hash && current?.source === 'pipeline') {
        note(l, 'video=unchanged');
        continue;
      }
      if (options.plan) {
        note(l, 'video=would_render');
        continue;
      }
      await produceAndUpload(l, hash, deps, note, options, voiced ? entry : null);
    } catch (e) {
      fail(l, 'video', e);
    }
  }

  // 4b. Rich videos, from their kept takes only (adr 0116).
  const rich = ok().filter((l) => l.rich);
  if (rich.length > 0 && !videoOn) for (const l of rich) note(l, 'video=skipped');
  else if (rich.length > 0)
    await richVideos(rich, {
      deps,
      options,
      state,
      recordings: await recordingsFor(rich, project),
      wanted,
      note,
      fail,
      obtain: obtainRecording,
      upload: (l, file, hash) => uploadVideo(l, file, hash, deps, note, options),
    });

  // 5. Caption tracks, once each video is ready (W49, adr 0052): the captions of a pipeline
  //    video are drawn in its frame, so it keeps no English track; other tracks are settled with
  //    Mux (recorded as Mux has them, given again when lost or stuck).
  if (!options.plan && wanted.size > 0) {
    state = await waitForVideos(
      lessons.filter((l) => wanted.has(l.key) && !report.get(l.key).failed),
      deps,
      options,
      state,
    );
    for (const l of ok()) {
      const want = wanted.get(l.key);
      const s = state.get(l.key);
      if (!want || !s?.video || (!want.manual && s.video_hash !== want.hash)) continue;
      if (s.video.status !== 'ready' || s.video.replacing) {
        note(l, `video=waiting_for_mux(${s.video.status})`);
        continue;
      }
      if (s.video.tracks === 0) continue;
      try {
        note(l, tracksNote(await project.call({ kind: 'tracks', source_key: l.key })));
      } catch (e) {
        fail(l, 'tracks', e);
      }
    }
    state = await states(
      project,
      lessons.map((l) => l.key),
    );
  }

  // 6. Publish
  for (const l of ok()) {
    const s = state.get(l.key);
    const want = wanted.get(l.key);
    const manualDone = want?.manual && s?.video?.status === 'ready';
    const videoDone =
      !l.hasVideo ||
      manualDone ||
      (want && s?.video?.status === 'ready' && !s.video.replacing && s.video_hash === want.hash);
    const canPublish = videoDone || (!videoOn && options.allowNoVideo);
    if (s?.lesson_status === 'published') {
      note(l, 'lesson=published');
      // A live lesson updated by this run: the server records its hashes as the published ones,
      // so hiding it later is respected (adr 0057).
      if (options.publish && !options.plan && canPublish && !s.published_current)
        await recordPublished(project, l, fail);
    } else if (!options.publish) note(l, 'lesson=draft');
    else if (!canPublish) note(l, 'lesson=draft(video_not_ready)');
    else if (options.plan) note(l, 'lesson=would_publish');
    else {
      try {
        const done = await project.call({ kind: 'publish', source_key: l.key });
        note(l, done.outcome === 'kept_hidden' ? 'lesson=kept_hidden' : 'lesson=published_now');
        // Published inside a section or subject that staff hid: that stays hidden (adr 0074).
        if (done.unit_hidden) note(l, 'unit=kept_hidden');
      } catch (e) {
        fail(l, 'publish', e);
      }
    }
  }

  // 7. Unit tests, after their lessons (W66c, adr 0067).
  const reports = [...report.values()];
  await runUnitTests(
    lessons.map((l) => ({ ...l, failed: report.get(l.key).failed })),
    deps,
    options,
    reports,
  );
  return reports;
}

async function recordPublished(project, l, fail) {
  try {
    await project.call({ kind: 'publish', source_key: l.key });
  } catch (e) {
    fail(l, 'publish', e);
  }
}

async function produceAndUpload(l, hash, deps, note, options, entry) {
  const { paths } = deps;
  const work = path.join(paths.work, l.folder);
  await mkdir(work, { recursive: true });
  await mkdir(path.join(paths.cache, 'renders'), { recursive: true });
  const scenes = await readScenes(l.dir);
  let narration = null;
  if (deps.narrator) {
    narration = await narrate({
      scenes,
      narrator: deps.narrator,
      voice: deps.narration,
      audio: deps.audio,
      cacheDir: path.join(paths.cache, 'narration', deps.narratorKind),
      workFile: path.join(work, 'narration.wav'),
    });
    narration.timings = withLines(
      narration.timings,
      scenes,
      await deps.audio.pauses(narration.file),
    );
    narration.timingsFile = path.join(work, 'timings.json');
    await writeFile(narration.timingsFile, JSON.stringify({ scenes: narration.timings }));
    note(l, `voice=chars_synthesised_${narration.characters}`);
  } else if (entry) {
    const recording = await obtainRecording(l, entry, deps, work);
    narration = await prepareProvided({
      scenes,
      recording: recording.file,
      voice: deps.narration,
      audio: deps.audio,
      workDir: work,
    });
    note(l, `voice=recording_${recording.from} rates=${JSON.stringify(narration.rates)}`);
  }
  // A real voice (not the dry run's silence): its loudness and sync are measured.
  const voiced = deps.narratorKind === 'elevenlabs' || Boolean(entry);
  const vtt = captionsFor(scenes, narration);
  const cached = path.join(paths.cache, 'renders', `${hash}.mp4`);
  let file = cached;
  if (!existsSync(cached)) {
    file = await deps.render({
      rendererDir: paths.renderer,
      lessonDir: l.dir,
      outDir: work,
      narration,
    });
  }
  const probe = await deps.audio.probe(file);
  const loud = narration ? await deps.audio.loudness(file) : null;
  const verdict = deps.judge({
    probe,
    loud,
    vtt,
    scenes,
    narrated: Boolean(narration),
    measureLoudness: voiced,
    voice: deps.narration,
    pauses: voiced ? await deps.audio.pauses(file) : undefined,
    stepDrift: stepsDriftFor(scenes, narration),
  });
  note(l, `quality=${JSON.stringify(verdict.numbers)}`);
  if (verdict.failures.length > 0)
    throw new Error(`quality_check_failed ${verdict.failures.join(',')}`);
  if (file !== cached) {
    const { copyFile } = await import('node:fs/promises');
    await copyFile(file, cached);
  }
  await uploadVideo(l, cached, hash, deps, note, options);
}

/** Sends a checked video to Mux through the function's direct upload, for this lesson. */
async function uploadVideo(l, file, hash, { project }, note, options) {
  const upload = await project.call({
    kind: 'video',
    source_key: l.key,
    replace_manual: Boolean(options.replaceManual),
  });
  await project.upload(upload.upload_url, file);
  await project.call({
    kind: 'video_done',
    source_key: l.key,
    upload_id: upload.upload_id,
    video_hash: hash,
  });
  note(l, upload.replacing ? 'video=replaced' : 'video=uploaded');
}

/** Plain-word notes for the run summary, under the table of lessons. */
export function summaryNotes(report) {
  const keys = (step) => report.filter((r) => r.steps.includes(step)).map((r) => r.key);
  const notes = [];
  const withdrawn = [...keys('lesson=withdrawn_now'), ...keys('test=withdrawn_now')];
  if (withdrawn.length > 0)
    notes.push(
      `Withdrawn by this run: ${withdrawn.join(', ')}. Kids and parents no longer see ${withdrawn.length === 1 ? 'it' : 'them'}; nothing was deleted. The reason is in the log and in the panel. Removing the withdrawn marker from the file publishes it again.`,
    );
  const hidden = keys('lesson=kept_hidden');
  if (hidden.length > 0)
    notes.push(
      `Kept hidden: ${hidden.join(', ')}. Staff set ${hidden.length === 1 ? 'this lesson' : 'these lessons'} back to draft, and ${hidden.length === 1 ? 'its' : 'their'} content has not changed since it was last published. A lesson stays hidden until its pack or its video changes; to show it again without a change, publish it in the panel.`,
    );
  const inHidden = keys('unit=kept_hidden');
  if (inHidden.length > 0)
    notes.push(
      `Unit kept hidden: ${inHidden.join(', ')}. ${inHidden.length === 1 ? 'This lesson was' : 'These lessons were'} published inside a unit or a subject that staff hid in the panel. The pipeline does not show it again: ${inHidden.length === 1 ? 'the lesson shows' : 'they show'} when staff publish the unit and its subject in the panel.`,
    );
  const tests = keys('test=kept_hidden');
  if (tests.length > 0)
    notes.push(
      `Kept hidden: ${tests.join(', ')}. Staff hid ${tests.length === 1 ? 'this unit test' : 'these unit tests'}, and ${tests.length === 1 ? 'its file has' : 'their files have'} not changed since ${tests.length === 1 ? 'it was' : 'they were'} last live. A unit test stays hidden until its file changes; to show it again without a change, publish it in the panel.`,
    );
  return notes;
}

/** The lessons whose video Mux still prepares: not finished on this project (an errored video is
 * not one of them: waiting longer or running again does not mend it). */
export function unfinishedVideos(report) {
  return report
    .filter((r) => r.steps.some((s) => /^video=waiting_for_mux\((?!errored)/.test(s)))
    .map((r) => r.key);
}

/** The run-log step for an answer of `tracks`: `tracks=removed_1`, `tracks=English:ready`, ... */
export function tracksNote(answer) {
  if (answer.outcome === 'waiting') return 'tracks=waiting_for_mux';
  const parts = answer.removed > 0 ? [`removed_${answer.removed}`] : [];
  for (const t of answer.tracks) {
    const tries = t.tries > 1 ? `(tries_${t.tries})` : '';
    parts.push(`${t.name}:${t.status}${tries}${t.error_message ? `(${t.error_message})` : ''}`);
  }
  return `tracks=${parts.join(',') || 'none'}`;
}

async function waitForVideos(lessons, deps, options, state) {
  if (lessons.length === 0) return state;
  const deadline = Date.now() + (options.waitMinutes ?? 15) * 60_000;
  let current = state;
  for (;;) {
    current = await states(
      deps.project,
      lessons.map((l) => l.key),
    );
    const pending = lessons.filter((l) => {
      const v = current.get(l.key)?.video;
      return !v || v.status === 'uploading' || v.replacing;
    });
    if (pending.length === 0 || Date.now() > deadline) return current;
    await deps.sleep(15_000);
  }
}
