// One rich video from a lesson folder and its kept take (docs/adr/0116): the track, the picture,
// the two put together, then the checks. A video that fails a check is never answered.
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { FPS, renderPicture, stills } from './picture.mjs';
import { buildTrack, mux, parseVoice, voiceSeconds } from './voice.mjs';

const run = promisify(execFile);
/** A frame of the file must be this close (PSNR, dB) to the page drawn at the same moment. */
export const MIN_FRAME_PSNR = 30;
const FRAME_CHECKS = 6;

export const pageDirOf = (lessonDir) => path.join(lessonDir, 'video-rich');

async function probe(file) {
  const { stdout } = await run('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'stream=codec_type,width,height,duration',
    '-of',
    'json',
    file,
  ]);
  const streams = JSON.parse(stdout).streams;
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.codec_type === 'audio');
  return {
    width: video?.width,
    height: video?.height,
    videoSeconds: Number(video?.duration ?? 0),
    audioSeconds: audio ? Number(audio.duration) : null,
  };
}

/**
 * The frame numbers checked: the middle frame of six scenes spread over the video, away from the
 * joins, where a scene dips to navy.
 */
export function checkFrames(scenes) {
  const counts = scenes.map((d) => Math.round(d * FPS));
  const starts = counts.map((_, i) => counts.slice(0, i).reduce((a, n) => a + n, 0));
  const picked = Array.from({ length: Math.min(FRAME_CHECKS, scenes.length) }, (_, i) =>
    Math.floor((i * scenes.length) / Math.min(FRAME_CHECKS, scenes.length)),
  );
  return picked.map((s) => starts[s] + Math.floor(counts[s] / 2));
}

async function framesAt(file, indexes, work) {
  const pattern = path.join(work, 'check-frame-%d.png');
  await run('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-i',
    file,
    '-vf',
    `select='${indexes.map((n) => `eq(n,${n})`).join('+')}'`,
    '-fps_mode',
    'passthrough',
    '-frames:v',
    String(indexes.length),
    pattern,
  ]);
  return indexes.map((_, i) => path.join(work, `check-frame-${i + 1}.png`));
}

async function psnr(frameFile, png, work, i) {
  const still = path.join(work, `check-page-${i + 1}.png`);
  await writeFile(still, png);
  const { stderr } = await run('ffmpeg', [
    '-v',
    'info',
    '-nostats',
    '-i',
    frameFile,
    '-i',
    still,
    '-lavfi',
    '[0:v]format=rgb24[a];[1:v]format=rgb24[b];[a][b]psnr',
    '-f',
    'null',
    '-',
  ]);
  const m = /average:(inf|[\d.]+)/.exec(stderr);
  if (!m) throw new Error('rich_frame_check_unreadable');
  return m[1] === 'inf' ? Infinity : Number(m[1]);
}

/**
 * The checks of a finished rich video: 1080p, the picture as long as the page's scenes (each
 * scene is a whole number of frames), the voice as long as the picture within one frame, and six
 * frames as the page draws them. Answers { numbers, failures }.
 */
export async function judgeRich({ file, lessonDir, work }) {
  const pageDir = pageDirOf(lessonDir);
  const voice = parseVoice(await readFile(path.join(pageDir, 'voice.json'), 'utf8'));
  const p = await probe(file);
  const scenes = (await stills(pageDir, [])).scenes;
  const picked = checkFrames(scenes);
  const drawn = await stills(
    pageDir,
    picked.map((f) => f / FPS),
  );
  const frames = scenes.reduce((a, d) => a + Math.round(d * FPS), 0);
  const numbers = {
    width: p.width,
    height: p.height,
    video_s: +p.videoSeconds.toFixed(3),
    scenes_s: +(frames / FPS).toFixed(3),
    voice_s: +voiceSeconds(voice).toFixed(3),
    audio_s: p.audioSeconds === null ? null : +p.audioSeconds.toFixed(3),
    frame_psnr_db: [],
  };
  const failures = [];
  if (p.width !== 1920 || p.height !== 1080) failures.push('not_1080p');
  if (Math.abs(p.videoSeconds - frames / FPS) > 0.5 / FPS) failures.push('picture_length_differs');
  if (Math.abs(voiceSeconds(voice) - p.videoSeconds) > 1 / FPS)
    failures.push('voice_length_differs');
  if (p.audioSeconds === null || Math.abs(p.audioSeconds - p.videoSeconds) > 1 / FPS)
    failures.push('audio_length_differs');
  const decoded = await framesAt(file, picked, work);
  for (const [i, frameFile] of decoded.entries()) {
    const db = await psnr(frameFile, drawn.shots[i], work, i);
    numbers.frame_psnr_db.push(Number.isFinite(db) ? +db.toFixed(1) : 99);
    if (db < MIN_FRAME_PSNR) failures.push('frame_differs');
  }
  return { numbers, failures: [...new Set(failures)] };
}

/**
 * Builds the video at `out` from the lesson folder and the take file (both checked against
 * video-rich/voice.json). Answers { file, numbers }; throws when a check fails.
 */
export async function produceRich({ lessonDir, take, out, work, log = () => {} }) {
  const pageDir = pageDirOf(lessonDir);
  const voiceText = await readFile(path.join(pageDir, 'voice.json'), 'utf8');
  const track = await buildTrack({ take, voiceText, work });
  const picture = path.resolve(work, 'picture.mp4');
  await renderPicture({ pageDir, out: picture, work, log });
  await mux({ picture, track, out });
  const verdict = await judgeRich({ file: out, lessonDir, work });
  if (verdict.failures.length > 0)
    throw new Error(
      `rich_check_failed ${verdict.failures.join(',')} ${JSON.stringify(verdict.numbers)}`,
    );
  return { file: out, numbers: verdict.numbers };
}
