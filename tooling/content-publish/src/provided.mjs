// A lesson's narration from one provided recording of its whole text (narration-text.mjs --v4):
// lead-in and tail added, two-pass loudness, scenes found by their pauses and checked by their
// speaking rate, each caption line found inside its scene. Answers what the renderer needs.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { withLines } from './line-split.mjs';
import { checkRates, splitScenes, SplitError } from './scene-split.mjs';

export async function prepareProvided({ scenes, recording, voice, audio, workDir }) {
  const wav = path.join(workDir, 'narration.wav');
  const seconds = await audio.duration(recording);
  await audio.join(
    [{ silence: voice.lead_in_s }, { file: recording, seconds }, { silence: voice.tail_s }],
    wav,
    { lufs: voice.loudness_lufs, truePeak: voice.true_peak_db },
  );
  const audioLength = await audio.duration(wav);
  const silences = await audio.silences(wav);
  let spans;
  try {
    spans = splitScenes(silences, audioLength, scenes.length, { offset: voice.lead_in_s });
  } catch (error) {
    if (!(error instanceof SplitError)) throw error;
    throw new SplitError(
      `${error.message}. ${weakestBreak(silences, audioLength, scenes, voice.lead_in_s)}`,
    );
  }
  const rates = checkRates(
    spans,
    scenes.map((s) => s.narration.length),
  );
  const timings = withLines(spans, scenes, await audio.pauses(wav));
  const timingsFile = path.join(workDir, 'timings.json');
  await writeFile(timingsFile, JSON.stringify({ scenes: timings }, null, 2));
  return { file: wav, timings, timingsFile, audioLength, rates };
}

/**
 * Where a scene break is most likely too short: each break's place estimated from the characters
 * spoken before it, and the longest silence near that place. Answers a sentence for the error.
 */
export function weakestBreak(silences, length, scenes, offset) {
  const lead = silences.find((x) => x.start <= 0.01);
  const start = lead ? lead.end : 0;
  const tail = silences.find((x) => x.end >= length - 0.01 || x.end === Infinity);
  const end = tail ? tail.start : length;
  const chars = scenes.map((x) => x.narration.length);
  const total = chars.reduce((a, b) => a + b, 0);
  let done = 0;
  // Search near each place, but not as far as the next scene.
  const window = Math.min(15, (0.4 * (end - start)) / scenes.length);
  let weakest = null;
  chars.slice(0, -1).forEach((c, i) => {
    done += c;
    const guess = start + ((end - start) * done) / total;
    const near = silences.filter(
      (x) => x !== lead && x !== tail && Math.abs(x.start - guess) < window,
    );
    const best = near.reduce((a, x) => (!a || x.end - x.start > a.end - a.start ? x : a), null);
    const len = best ? best.end - best.start : 0;
    if (!weakest || len < weakest.len) weakest = { scene: i + 1, len, guess, at: best?.start };
  });
  const found =
    weakest.at === undefined
      ? 'no silence of 0.3 s or more'
      : `the longest silence is ${weakest.len.toFixed(2)} s at ${(weakest.at - offset).toFixed(1)} s`;
  return `By the text, the weakest is the break after scene ${weakest.scene}, expected near ${(weakest.guess - offset).toFixed(0)} s of the recording: within ${window.toFixed(0)} s of there, ${found}`;
}

const HOST = /^https:\/\/([a-z0-9-]+\.)*elevenlabsusercontent\.com\//;
export const MAX_RECORDING_BYTES = 30 * 1024 * 1024;

/** An https address on exactly this host, or on a host matching the pattern; throws otherwise. */
export function checkedUrl(url, allowed, what) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${what}_address_refused`);
  }
  const ok =
    parsed.protocol === 'https:' &&
    (typeof allowed === 'string'
      ? parsed.host === allowed
      : allowed.test(`https://${parsed.host}/`));
  if (!ok) throw new Error(`${what}_address_refused`);
  return parsed.href;
}

/**
 * Reads a response body, stopping as soon as it passes `max` bytes (the cap holds while the bytes
 * arrive, not after). Answers the bytes.
 */
export async function readCapped(res, max) {
  const declared = Number(res.headers.get('content-length') ?? '0');
  if (declared > max) throw new Error('narration.handover_size');
  const chunks = [];
  let total = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      await reader.cancel();
      throw new Error('narration.handover_size');
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.length;
  }
  return bytes;
}

/** True for the first bytes of an MP3 file: an ID3 tag or an MPEG audio frame. */
export function looksLikeMp3(bytes) {
  return (
    (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
    (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
  );
}

/**
 * Downloads a handed-over recording: https on elevenlabsusercontent.com only, no redirect followed,
 * an audio type, at most MAX_RECORDING_BYTES while streaming, and an MP3 header before anything is
 * written. Writes only to `file`, a path the caller made. Never logs the address.
 */
export async function fetchRecording(url, file, { fetchFn = fetch, writeFn = writeFile } = {}) {
  const address = checkedUrl(url, HOST, 'narration.handover');
  const res = await fetchFn(address, { redirect: 'error' });
  if (!res.ok) throw new Error(`narration.handover_http_${res.status} (ask for a fresh address)`);
  const type = res.headers.get('content-type') ?? '';
  if (!/^(audio\/(mpeg|mp3)|application\/octet-stream)\b/.test(type))
    throw new Error('narration.handover_not_audio');
  const bytes = await readCapped(res, MAX_RECORDING_BYTES);
  if (bytes.length === 0 || !looksLikeMp3(bytes)) throw new Error('narration.handover_not_mp3');
  await writeFn(file, bytes);
}
