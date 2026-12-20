// The voice track of a rich video (docs/adr/0116), built from the kept take and the lesson's
// video-rich/voice.json with ffmpeg: the take is decoded as the slice list says, each slice is
// copied sample for sample to its place on a silent timeline (only the fade the list names
// touches the first and last samples of a slice), then the one overall gain and the encoding the
// list names. Nothing else changes the take: no speed, pitch or spacing change.
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const HEX64 = /^[0-9a-f]{64}$/;
const FORMATS = { f32: { ff: 'f32le', bytes: 4 }, s16: { ff: 's16le', bytes: 2 } };
const RATES = [44100, 48000];
const BITRATE = /^(?:96|128|160|192|256)k$/;

export class VoiceError extends Error {}

const fail = (code) => {
  throw new VoiceError(code);
};
const int = (v, min = 0) => Number.isInteger(v) && v >= min;

/** Checks a voice.json text; answers the slice list, or throws VoiceError(`voice_json_<field>`). */
export function parseVoice(text) {
  let v;
  try {
    v = JSON.parse(text);
  } catch {
    fail('voice_json_not_json');
  }
  if (v?.format !== 'ig-skool/rich-voice' || v.version !== 1) fail('voice_json_format');
  const { take, decode, fade, slices, length, gain, encode } = v;
  if (!HEX64.test(take?.sha256 ?? '') || !HEX64.test(take?.decoded_sha256 ?? ''))
    fail('voice_json_take');
  if (!int(take.samples, 1)) fail('voice_json_take');
  if (!RATES.includes(decode?.sample_rate) || !FORMATS[decode?.sample_format])
    fail('voice_json_decode');
  if (!int(fade?.samples) || ![0, 1].includes(fade?.first)) fail('voice_json_fade');
  if (!int(length, 1)) fail('voice_json_length');
  if (!Array.isArray(slices) || slices.length === 0 || slices.length > 200)
    fail('voice_json_slices');
  for (const s of slices)
    if (!int(s?.from) || !int(s.to, s.from + 1) || s.to > take.samples || !int(s.at))
      fail('voice_json_slices');
    else if (s.at + (s.to - s.from) > length) fail('voice_json_slices');
  if (gain !== null) {
    if (typeof gain?.db !== 'number' || Math.abs(gain.db) > 12) fail('voice_json_gain');
    if (!['float', 'double'].includes(gain.precision)) fail('voice_json_gain');
    if (!['pcm', 'encode'].includes(gain.stage)) fail('voice_json_gain');
  }
  if (encode?.codec !== 'aac' || !BITRATE.test(encode.bitrate ?? '')) fail('voice_json_encode');
  if (encode.sample_rate !== null && !RATES.includes(encode.sample_rate)) fail('voice_json_encode');
  if (!['track', 'mux'].includes(encode.at)) fail('voice_json_encode');
  return v;
}

/** The voice.json's sha256: the recording hash of a rich lesson (its kept take's name). */
export const voiceHash = (text) => sha256(text);

/** Seconds of the voice timeline. */
export const voiceSeconds = (v) => v.length / v.decode.sample_rate;

async function ffmpeg(args) {
  await run('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1 << 20 });
}

/** The take decoded as the list says: raw samples, mono, at its rate and sample format. */
export async function decodeTake(take, v) {
  const { stdout } = await run(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      take,
      '-ac',
      '1',
      '-ar',
      String(v.decode.sample_rate),
      '-f',
      FORMATS[v.decode.sample_format].ff,
      '-',
    ],
    { encoding: 'buffer', maxBuffer: 1 << 30 },
  );
  return stdout;
}

/**
 * The silent timeline with every slice copied to its place. A slice's sample k of n is weighted
 * min(1, (k + first) / F, (n - k) / F) when the list has a fade of F samples (F = 0: no fade),
 * rounded as the sample format holds it (s16: to the nearest integer, halves up; f32: float).
 */
export function placeSlices(pcm, v) {
  const s16 = v.decode.sample_format === 's16';
  const Arr = s16 ? Int16Array : Float32Array;
  const src = new Arr(
    pcm.buffer,
    pcm.byteOffset,
    pcm.length / FORMATS[v.decode.sample_format].bytes,
  );
  const out = new Arr(v.length);
  const F = v.fade.samples;
  for (const { from, to, at } of v.slices) {
    const n = to - from;
    for (let k = 0; k < n; k++) {
      const g = F === 0 ? 1 : Math.min(1, (k + v.fade.first) / F, (n - k) / F);
      const x = src[from + k];
      out[at + k] = g === 1 ? x : s16 ? Math.round(x * g) : x * g;
    }
  }
  return Buffer.from(out.buffer, out.byteOffset, out.byteLength);
}

const volume = (gain) =>
  `volume=${gain.db.toFixed(2)}dB${gain.precision === 'double' ? ':precision=double' : ''}`;

/**
 * Builds the track in `work` from the take file. Refuses a take whose file or decoded samples
 * differ from the list (`voice_take_changed`, `voice_take_decodes_differently`). Answers
 * { file, at } where `at` is 'track' (an AAC file, copied into the video) or 'mux' (PCM, encoded
 * while the video is put together), and the numbers for the run log.
 */
export async function buildTrack({ take, voiceText, work }) {
  const v = parseVoice(voiceText);
  if (sha256(await readFile(take)) !== v.take.sha256) fail('voice_take_changed');
  const pcm = await decodeTake(take, v);
  if (sha256(pcm) !== v.take.decoded_sha256) fail('voice_take_decodes_differently');
  const raw = path.join(work, 'voice.raw');
  await writeFile(raw, placeSlices(pcm, v));
  const input = [
    '-f',
    FORMATS[v.decode.sample_format].ff,
    '-ar',
    String(v.decode.sample_rate),
    '-ac',
    '1',
    '-i',
    raw,
  ];
  // The PCM the encoder reads: the timeline itself, or (gain at the PCM stage) the timeline with
  // its gain written as 16-bit samples, as the approved tracks were.
  const wav = path.join(work, 'voice.wav');
  const atPcm = v.gain?.stage === 'pcm';
  await ffmpeg([
    ...input,
    ...(atPcm ? ['-af', volume(v.gain)] : []),
    '-c:a',
    atPcm || v.decode.sample_format === 's16' ? 'pcm_s16le' : 'pcm_f32le',
    wav,
  ]);
  const encodeArgs = [
    ...(v.gain?.stage === 'encode' ? ['-af', volume(v.gain)] : []),
    '-c:a',
    'aac',
    '-b:a',
    v.encode.bitrate,
    ...(v.encode.sample_rate ? ['-ar', String(v.encode.sample_rate)] : []),
  ];
  if (v.encode.at === 'mux') return { file: wav, at: 'mux', encodeArgs, seconds: voiceSeconds(v) };
  const file = path.join(work, 'voice.m4a');
  await ffmpeg(['-i', wav, ...encodeArgs, file]);
  return { file, at: 'track', seconds: voiceSeconds(v) };
}

/** Puts the picture and the track together: the picture copied, the voice as the list says. */
export async function mux({ picture, track, out }) {
  const audio = track.at === 'track' ? ['-c:a', 'copy'] : track.encodeArgs;
  await ffmpeg([
    '-i',
    picture,
    '-i',
    track.file,
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-c:v',
    'copy',
    ...audio,
    '-shortest',
    '-movflags',
    '+faststart',
    out,
  ]);
}
