// Rich lesson videos (docs/adr/0116): a lesson folder with video-rich/voice.json is rendered by
// tooling/rich-video from its kept voice take, never from a script and never through the voice
// API. A rich lesson whose take the project does not hold gets no video at all (nothing is
// rendered or uploaded); its video waits, and a video already live is kept. Every handed-over
// take is fetched and kept before the first render, so its short-lived address is used at once.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { copyFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { voiceHash } from '../../rich-video/src/voice.mjs';
import { hashOf, sha256 } from './hash.mjs';

export const RICH_DIR = 'video-rich';

function filesUnder(dir, base = dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) out.push(...filesUnder(full, base));
    else out.push([path.relative(base, full).split(path.sep).join('/'), full]);
  }
  return out;
}

/**
 * The rich renderer, its Chrome version and the shared cast: a change to any of them renders every
 * rich video again.
 */
export function richRendererHash(richDir) {
  const files = [
    ['render.mjs', path.join(richDir, 'render.mjs')],
    ['chromium.json', path.join(richDir, 'chromium.json')],
    ...filesUnder(path.join(richDir, 'src')).map(([n, f]) => [`src/${n}`, f]),
    ...filesUnder(path.join(richDir, 'cast'))
      .filter(([n]) => n.endsWith('.js'))
      .map(([n, f]) => [`cast/${n}`, f]),
  ];
  return hashOf(files.map(([name, file]) => [name, sha256(readFileSync(file))]));
}

/** The recording hash of a rich lesson: the sha256 of its voice.json (the kept take's name). */
export async function richVoiceHash(lessonDir) {
  return voiceHash(await readFile(path.join(lessonDir, RICH_DIR, 'voice.json'), 'utf8'));
}

/** What goes into a rich video: every file of video-rich/, the renderer and the voice. */
export async function richVideoHashOf(lesson, rendererHash, voice) {
  const dir = path.join(lesson.dir, RICH_DIR);
  const files = [];
  for (const [name, file] of filesUnder(dir)) files.push([name, sha256(await readFile(file))]);
  return hashOf({ v: 1, kind: 'rich', files, renderer: rendererHash, voice });
}

/**
 * The video step of the rich lessons of a run (phase 4 of publish.mjs). `ctx`: the run's deps
 * and options, `state`, `recordings` (recordingsFor the rich lessons, or null when the video
 * step is off), `wanted`, `note`, `fail`, and `obtain` (obtainRecording) and `upload`.
 */
export async function richVideos(lessons, ctx) {
  const { deps, options, state, recordings, wanted, note, fail } = ctx;
  const todo = [];
  for (const l of lessons) {
    try {
      const current = state.get(l.key)?.video;
      if (current?.source === 'manual' && current.status === 'ready' && !options.replaceManual) {
        wanted.set(l.key, { manual: true });
        note(l, 'video=manual(kept)');
        continue;
      }
      const entry = recordings.get(l.key);
      if (entry?.item?.handover_out_of_date) note(l, 'voice=out_of_date(hand_over_again)');
      if (!entry?.item?.cached_url && !entry?.item?.handover) {
        // No take for this voice.json: nothing is rendered or uploaded.
        if (current?.status === 'ready') {
          wanted.set(l.key, { manual: true });
          note(l, 'video=kept(voice_missing)');
        } else note(l, 'video=waiting_for_voice');
        continue;
      }
      const hash = await richVideoHashOf(l, deps.richRendererHash, entry.hash);
      wanted.set(l.key, { hash });
      if (state.get(l.key)?.video_hash === hash && current?.source === 'pipeline') {
        note(l, 'video=unchanged');
        continue;
      }
      if (options.plan) {
        note(l, 'video=would_render');
        continue;
      }
      todo.push({ l, hash, entry });
    } catch (e) {
      fail(l, 'video', e);
    }
  }
  // Keep every handed-over take first: its address lasts only minutes, a render much longer.
  for (const job of todo) {
    if (!job.entry.item.handover) continue;
    try {
      job.take = await keepTake(job, ctx);
    } catch (e) {
      fail(job.l, 'voice', e);
      job.failed = true;
    }
  }
  for (const job of todo) {
    if (job.failed) continue;
    try {
      await produceRichAndUpload(job, ctx);
    } catch (e) {
      fail(job.l, 'video', e);
    }
  }
}

async function keepTake({ l, entry }, ctx) {
  // The take is used as recorded: a silence edit is refused (adr 0116).
  if (entry.item.handover?.edits?.length > 0) throw new Error('rich_voice_edits_refused');
  const work = path.join(ctx.deps.paths.work, l.folder);
  await mkdir(work, { recursive: true });
  const kept = await ctx.obtain(l, entry, ctx.deps, work);
  ctx.note(l, `voice=take_${kept.from}`);
  return kept.file;
}

async function produceRichAndUpload({ l, hash, entry, take }, ctx) {
  const { deps, note } = ctx;
  const work = path.join(deps.paths.work, l.folder);
  await mkdir(work, { recursive: true });
  await mkdir(path.join(deps.paths.cache, 'renders'), { recursive: true });
  const cached = path.join(deps.paths.cache, 'renders', `${hash}.mp4`);
  if (existsSync(cached)) {
    const verdict = await deps.rich.judge({ lessonDir: l.dir, file: cached, work });
    note(l, `quality=${JSON.stringify(verdict.numbers)}`);
    if (verdict.failures.length > 0)
      throw new Error(`quality_check_failed ${verdict.failures.join(',')}`);
  } else {
    let file = take;
    if (!file) {
      const kept = await ctx.obtain(l, entry, deps, work);
      note(l, `voice=take_${kept.from}`);
      file = kept.file;
    }
    const out = path.resolve(work, 'rich.mp4');
    const result = await deps.rich.produce({
      lessonDir: l.dir,
      take: file,
      out,
      work,
      log: deps.log,
    });
    note(l, `quality=${JSON.stringify(result.numbers)}`);
    await copyFile(out, cached);
  }
  await ctx.upload(l, cached, hash);
}
