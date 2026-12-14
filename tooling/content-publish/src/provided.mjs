// A lesson's narration from one provided recording of its whole text (narration-text.mjs --v4):
// lead-in and tail added, two-pass loudness, scenes found by their pauses and checked by their
// speaking rate, each caption line found inside its scene. Answers what the renderer needs.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { withLines } from './line-split.mjs';
import { checkRates, splitScenes } from './scene-split.mjs';

export async function prepareProvided({ scenes, recording, voice, audio, workDir }) {
  const wav = path.join(workDir, 'narration.wav');
  const seconds = await audio.duration(recording);
  await audio.join(
    [{ silence: voice.lead_in_s }, { file: recording, seconds }, { silence: voice.tail_s }],
    wav,
    { lufs: voice.loudness_lufs, truePeak: voice.true_peak_db },
  );
  const audioLength = await audio.duration(wav);
  const spans = splitScenes(await audio.silences(wav), audioLength, scenes.length);
  const rates = checkRates(
    spans,
    scenes.map((s) => s.narration.length),
  );
  const timings = withLines(spans, scenes, await audio.pauses(wav));
  const timingsFile = path.join(workDir, 'timings.json');
  await writeFile(timingsFile, JSON.stringify({ scenes: timings }, null, 2));
  return { file: wav, timings, timingsFile, audioLength, rates };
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
