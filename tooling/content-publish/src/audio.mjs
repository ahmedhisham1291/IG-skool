// Audio and video tools on ffmpeg and ffprobe (on the path). Only file names and numbers go in and
// out; nothing is printed.
import { spawn } from 'node:child_process';

function run(cmd, args, { keep = 20000 } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err = (err + d).slice(-keep)));
    p.on('error', reject);
    p.on('close', (code) =>
      code === 0
        ? resolve({ out, err })
        : reject(new Error(`${cmd}_exited_${code}: ${err.slice(-400)}`)),
    );
  });
}

/** Seconds of a media file. */
export async function duration(file) {
  const { out } = await run('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    file,
  ]);
  return Number(out.trim());
}

/** Silent mono audio of `seconds`, as WAV. */
export async function silence(seconds, file) {
  await run('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'lavfi',
    '-t',
    seconds.toFixed(3),
    '-i',
    'anullsrc=r=44100:cl=mono',
    file,
  ]);
}

/**
 * Joins clips and pauses into one WAV at the target loudness. `parts`: { file, seconds } or
 * { silence }. Each clip gets a 10 ms fade in and out, so no join clicks. Loudness in two passes
 * (measure, then a linear gain), so the voice keeps its dynamics and every lesson sounds alike.
 */
export async function join(parts, file, { lufs, truePeak }) {
  const inputs = [];
  for (const part of parts) {
    if (part.file) inputs.push('-i', part.file);
    else
      inputs.push('-f', 'lavfi', '-t', part.silence.toFixed(3), '-i', 'anullsrc=r=44100:cl=mono');
  }
  const prep = parts
    .map((part, i) => {
      const fmt = 'aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=mono';
      const fades =
        part.file && part.seconds > 0.05
          ? `,afade=t=in:d=0.01,afade=t=out:st=${(part.seconds - 0.01).toFixed(3)}:d=0.01`
          : '';
      return `[${i}:a]${fmt}${fades}[a${i}]`;
    })
    .join(';');
  const joined = `${prep};${parts.map((_, i) => `[a${i}]`).join('')}concat=n=${parts.length}:v=0:a=1`;
  const target = `I=${lufs}:TP=${truePeak}:LRA=11`;
  const { err } = await run('ffmpeg', [
    '-hide_banner',
    '-nostats',
    ...inputs,
    '-filter_complex',
    `${joined},loudnorm=${target}:print_format=json[out]`,
    '-map',
    '[out]',
    '-f',
    'null',
    '-',
  ]);
  const m = JSON.parse(err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1));
  // Silence (the dry run's narrator) has no loudness to bring to the target: joined as it is.
  const silent = !Number.isFinite(Number(m.input_i));
  const measured = `measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  await run('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    ...inputs,
    '-filter_complex',
    silent ? `${joined}[out]` : `${joined},loudnorm=${target}:${measured},aresample=44100[out]`,
    '-map',
    '[out]',
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    file,
  ]);
}

/**
 * Puts silences into a recording (each edit: { insert_silence_at_s, duration_s }) and writes it as
 * MP3 at 192 kb/s. Used to give a scene break the length a recording lacked.
 */
export async function insertSilences(input, edits, file) {
  const cuts = [...edits].sort((a, b) => a.insert_silence_at_s - b.insert_silence_at_s);
  const n = cuts.length + 1;
  const fmt = 'aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=mono';
  const pieces = [
    `[0:a]${fmt},asplit=${n}${Array.from({ length: n }, (_, i) => `[p${i}]`).join('')}`,
  ];
  const order = [];
  cuts.forEach((cut, i) => {
    const from = i === 0 ? 0 : cuts[i - 1].insert_silence_at_s;
    pieces.push(
      `[p${i}]atrim=start=${from}:end=${cut.insert_silence_at_s},asetpts=PTS-STARTPTS[s${i}]`,
    );
    pieces.push(`anullsrc=r=44100:cl=mono,atrim=duration=${cut.duration_s},${fmt}[z${i}]`);
    order.push(`[s${i}]`, `[z${i}]`);
  });
  const last = cuts.at(-1)?.insert_silence_at_s ?? 0;
  pieces.push(`[p${n - 1}]atrim=start=${last},asetpts=PTS-STARTPTS[s${n - 1}]`);
  order.push(`[s${n - 1}]`);
  const filter = `${pieces.join(';')};${order.join('')}concat=n=${order.length}:v=0:a=1[out]`;
  await run('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    input,
    '-filter_complex',
    filter,
    '-map',
    '[out]',
    '-c:a',
    'libmp3lame',
    '-b:a',
    '192k',
    file,
  ]);
}

/** Integrated loudness (LUFS) and true peak (dBTP) of a file's audio. */
export async function loudness(file) {
  const { err } = await run('ffmpeg', [
    '-hide_banner',
    '-nostats',
    '-i',
    file,
    '-af',
    'ebur128=peak=true',
    '-f',
    'null',
    '-',
  ]);
  const summary = err.slice(err.lastIndexOf('Summary:'));
  const lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1]);
  const peak = Number(/Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(summary)?.[1]);
  return { lufs, truePeak: peak };
}

/** The silence log of a recording (ffmpeg silencedetect at -40 dB, 0.3 s or longer). */
export function silences(file) {
  return silenceLog(file, 'silencedetect=noise=-40dB:d=0.3');
}

/**
 * Every short pause of a recording (-38 dB, 0.08 s or longer): the gaps between sentences and
 * after most commas, from which the caption lines are placed (line-split.mjs).
 */
export function pauses(file) {
  return silenceLog(file, 'silencedetect=noise=-38dB:d=0.08');
}

async function silenceLog(file, filter) {
  const { parseSilences } = await import('./scene-split.mjs');
  const { err } = await run(
    'ffmpeg',
    ['-hide_banner', '-nostats', '-i', file, '-af', filter, '-f', 'null', '-'],
    { keep: 2_000_000 },
  );
  return parseSilences(err);
}

/** Width, height and the duration of each stream of a video file. */
export async function probe(file) {
  const { out } = await run('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'stream=codec_type,width,height,duration',
    '-of',
    'json',
    file,
  ]);
  const streams = JSON.parse(out).streams ?? [];
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.codec_type === 'audio');
  return {
    width: video?.width ?? 0,
    height: video?.height ?? 0,
    videoSeconds: Number(video?.duration ?? 0),
    audioSeconds: audio ? Number(audio.duration ?? 0) : null,
  };
}

export const ffmpegTools = {
  duration,
  silence,
  join,
  loudness,
  probe,
  silences,
  pauses,
  insertSilences,
};
