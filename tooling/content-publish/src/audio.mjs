// Audio and video tools on ffmpeg and ffprobe (on the path). Only file names and numbers go in and
// out; nothing is printed.
import { spawn } from 'node:child_process';

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err = (err + d).slice(-20000)));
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
 * Joins clips and pauses into one WAV at the target loudness. `parts`: { file } or { silence }.
 * Each clip gets a 10 ms fade in and out, so no join clicks.
 */
export async function join(parts, file, { lufs, truePeak }) {
  const args = ['-y', '-loglevel', 'error'];
  const labels = [];
  for (const [i, part] of parts.entries()) {
    if (part.file) args.push('-i', part.file);
    else args.push('-f', 'lavfi', '-t', part.silence.toFixed(3), '-i', 'anullsrc=r=44100:cl=mono');
    labels.push(i);
  }
  const prep = parts
    .map((part, i) => {
      const fmt = `aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=mono`;
      const fades =
        part.file && part.seconds > 0.05
          ? `,afade=t=in:d=0.01,afade=t=out:st=${(part.seconds - 0.01).toFixed(3)}:d=0.01`
          : '';
      return `[${i}:a]${fmt}${fades}[a${i}]`;
    })
    .join(';');
  const filter = `${prep};${labels.map((i) => `[a${i}]`).join('')}concat=n=${labels.length}:v=0:a=1,loudnorm=I=${lufs}:TP=${truePeak}:LRA=11,aresample=44100[out]`;
  args.push('-filter_complex', filter, '-map', '[out]', '-ac', '1', '-c:a', 'pcm_s16le', file);
  await run('ffmpeg', args);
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
export async function silences(file) {
  const { parseSilences } = await import('./scene-split.mjs');
  const { err } = await run('ffmpeg', [
    '-hide_banner',
    '-nostats',
    '-i',
    file,
    '-af',
    'silencedetect=noise=-40dB:d=0.3',
    '-f',
    'null',
    '-',
  ]);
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

export const ffmpegTools = { duration, silence, join, loudness, probe };
