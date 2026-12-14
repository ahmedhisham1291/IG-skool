// The lesson video: rendered by tooling/lesson-video, then checked before it is uploaded.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseScript } from '../../lesson-video/src/script.mjs';
import { plan, stepDrift, toVtt } from '../../lesson-video/src/timing.mjs';

export async function readScenes(lessonDir) {
  return parseScript(await readFile(path.join(lessonDir, 'video', 'script.md'), 'utf8'));
}

const planFor = (scenes, narration) =>
  plan(scenes, narration ? { timings: narration.timings, audioLength: narration.audioLength } : {});

/** The captions, exactly as the renderer writes them for the same timings. */
export function captionsFor(scenes, narration) {
  return toVtt(planFor(scenes, narration));
}

/** How far, at most, a step drawn with a caption line appears from that caption (seconds). */
export function stepsDriftFor(scenes, narration) {
  return stepDrift(scenes, planFor(scenes, narration));
}

/** Runs the renderer; answers the MP4 path. Its output is kept short in the log. */
export function render({ rendererDir, lessonDir, outDir, narration }) {
  const args = [path.join(rendererDir, 'render.mjs'), lessonDir, '--out', outDir];
  if (narration) args.push('--audio', narration.file, '--timings', narration.timingsFile);
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err = (err + d).slice(-600)));
    p.on('error', reject);
    p.on('close', (code) =>
      code === 0
        ? resolve(path.join(outDir, `${path.basename(lessonDir)}.mp4`))
        : reject(new Error(`render_failed: ${err.replace(/\s+/g, ' ').trim()}`)),
    );
  });
}

const stamp = (s) => {
  const [h, m, rest] = s.split(':');
  return Number(h) * 3600 + Number(m) * 60 + Number(rest);
};

/** The cues of a WebVTT file: { start, end, text }. */
export function cues(vtt) {
  const list = [];
  for (const block of vtt.split(/\n\s*\n/)) {
    const lines = block.trim().split('\n');
    const timeLine = lines.findIndex((l) => l.includes('-->'));
    if (timeLine < 0) continue;
    const [a, b] = lines[timeLine].split('-->').map((x) => x.trim().split(/\s+/)[0]);
    list.push({ start: stamp(a), end: stamp(b), text: lines.slice(timeLine + 1).join(' ') });
  }
  return list;
}

/** How far captions and steps may be from the voice before a video is refused (seconds). */
export const SYNC_TOLERANCE_S = 0.3;
const SENTENCE_END = /[.!?]["”]?$/;

/**
 * Measured on the finished file: how far, at most, a caption that starts a sentence starts from
 * the end of a pause in its sound (the voice pauses before every sentence). A caption shown before
 * its sentence is spoken, or after, is that far off.
 */
export function captionDrift(list, pauses) {
  const ends = pauses.filter((p) => p.end - p.start >= 0.15).map((p) => p.end);
  let worst = 0;
  list.forEach((c, i) => {
    if (i > 0 && !SENTENCE_END.test(list[i - 1].text)) return;
    const near = Math.min(...ends.map((e) => Math.abs(e - c.start)));
    worst = Math.max(worst, near);
  });
  return +worst.toFixed(2);
}

const words = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/**
 * The quality bar of a finished video, measured: 1080p, audio as long as the picture, captions
 * that say every narrated word inside the video, loudness at the target, and with a real voice
 * (`measureSync`, by default as `measureLoudness`): every sentence's caption starting as the voice
 * starts it (`pauses`: the short pauses of the finished
 * file) and every step at its line (`stepDrift`, stepsDriftFor), both within SYNC_TOLERANCE_S.
 * Answers the numbers and the list of failures (empty when it passes).
 */
export function judge({
  probe,
  loud,
  vtt,
  scenes,
  narrated,
  voice,
  measureLoudness = narrated,
  measureSync = measureLoudness,
  pauses,
  stepDrift: steps,
}) {
  const failures = [];
  const list = cues(vtt);
  const captionText = words(list.map((c) => c.text).join(' '));
  const spokenText = words(scenes.map((s) => s.narration).join(' '));
  const lastCue = list.at(-1)?.end ?? 0;
  const numbers = {
    width: probe.width,
    height: probe.height,
    video_s: +probe.videoSeconds.toFixed(2),
    audio_s: probe.audioSeconds === null ? null : +probe.audioSeconds.toFixed(2),
    cues: list.length,
    captions_cover_words: captionText === spokenText,
    last_cue_s: +lastCue.toFixed(2),
    lufs: loud ? loud.lufs : null,
    true_peak_db: loud ? loud.truePeak : null,
    caption_sync_s: measureSync && pauses ? captionDrift(list, pauses) : null,
    step_sync_s: measureSync && steps !== undefined ? steps : null,
  };
  if (probe.width !== 1920 || probe.height !== 1080) failures.push('not_1080p');
  if (!numbers.captions_cover_words) failures.push('captions_differ_from_narration');
  if (lastCue > probe.videoSeconds + 0.05) failures.push('captions_past_the_end');
  if (list.some((c) => c.end <= c.start)) failures.push('empty_cue');
  if (narrated) {
    if (probe.audioSeconds === null) failures.push('no_audio');
    else if (Math.abs(probe.audioSeconds - probe.videoSeconds) > 0.5)
      failures.push('audio_video_length_differ');
  }
  if (measureSync) {
    if (numbers.caption_sync_s === null || numbers.caption_sync_s > SYNC_TOLERANCE_S)
      failures.push('captions_off_voice');
    if (numbers.step_sync_s === null || numbers.step_sync_s > SYNC_TOLERANCE_S)
      failures.push('steps_off_voice');
  }
  if (measureLoudness) {
    if (!loud || Math.abs(loud.lufs - voice.loudness_lufs) > 1.5)
      failures.push('loudness_off_target');
    if (loud && loud.truePeak > voice.true_peak_db + 1) failures.push('peaks_too_high');
  }
  return { numbers, failures };
}
