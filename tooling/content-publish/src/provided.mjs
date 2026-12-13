// A lesson's narration from one provided recording of its whole text (narration-text.mjs --v4):
// lead-in and tail added, two-pass loudness, scenes found by their pauses and checked by their
// speaking rate. Answers what the renderer needs.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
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
  const timings = splitScenes(await audio.silences(wav), audioLength, scenes.length);
  const rates = checkRates(
    timings,
    scenes.map((s) => s.narration.length),
  );
  const timingsFile = path.join(workDir, 'timings.json');
  await writeFile(timingsFile, JSON.stringify({ scenes: timings }, null, 2));
  return { file: wav, timings, timingsFile, audioLength, rates };
}

const HOST = /^https:\/\/([a-z0-9-]+\.)*elevenlabsusercontent\.com\//;
export const MAX_RECORDING_BYTES = 30 * 1024 * 1024;

/** Downloads a handed-over recording after checking its address, size and type. Never logs the address. */
export async function fetchRecording(url, file, { fetchFn = fetch, writeFn = writeFile } = {}) {
  if (!HOST.test(url)) throw new Error('narration.handover_host_refused');
  const res = await fetchFn(url, { redirect: 'error' });
  if (!res.ok) throw new Error(`narration.handover_http_${res.status} (ask for a fresh address)`);
  const type = res.headers.get('content-type') ?? '';
  if (!/^(audio\/(mpeg|mp3)|application\/octet-stream)\b/.test(type))
    throw new Error('narration.handover_not_audio');
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_RECORDING_BYTES)
    throw new Error('narration.handover_size');
  const mp3 =
    (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
    (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
  if (!mp3) throw new Error('narration.handover_not_mp3');
  await writeFn(file, bytes);
}
