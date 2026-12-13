// The narration of a lesson video: one synthesis per scene (cached by a hash of its text and the
// voice settings, so an unchanged scene is never synthesised or charged again), then the scenes
// joined with pauses at one loudness. The timings of each scene's speech come from the synthesis
// itself (its character alignment), so the animation follows the real voice.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { hashOf } from './hash.mjs';

/** A cached clip's meta, or null when there is none (one read: no check-then-use). */
async function readMeta(metaFile) {
  try {
    return JSON.parse(await readFile(metaFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

/** Where each scene sits in the joined audio, and the speech timings the renderer reads. */
export function timeline(clips, { lead, pause }) {
  let t = lead;
  const timings = clips.map((clip, i) => {
    const start = t;
    t += clip.seconds + (i + 1 < clips.length ? pause : 0);
    return {
      scene: clip.scene,
      start: +(start + clip.speechStart).toFixed(3),
      end: +(start + clip.speechEnd).toFixed(3),
    };
  });
  return { timings, total: +(t + 1.5).toFixed(3), tail: 1.5 };
}

/** The cache key of one scene's synthesis. */
export function sceneKey(text, voice) {
  return hashOf({
    text,
    voice_id: voice.voice_id,
    model_id: voice.model_id,
    output_format: voice.output_format,
    voice_settings: voice.voice_settings,
  });
}

/**
 * Narrates the scenes. `narrator.speak(text)` answers { audio (bytes), speechStart, speechEnd };
 * `audio` is the ffmpeg tool set. Answers the joined WAV, the timings, its length and how many
 * characters were synthesised now (0 when everything came from the cache).
 */
export async function narrate({ scenes, narrator, voice, audio, cacheDir, workFile }) {
  await mkdir(cacheDir, { recursive: true });
  const clips = [];
  let characters = 0;
  for (const scene of scenes) {
    const key = sceneKey(scene.narration, voice);
    const file = path.join(cacheDir, `${key}.mp3`);
    const metaFile = path.join(cacheDir, `${key}.json`);
    // The meta file is written last, so its presence means the clip beside it is complete.
    let meta = await readMeta(metaFile);
    if (!meta) {
      const spoken = await narrator.speak(scene.narration);
      await writeFile(file, spoken.audio);
      meta = { speechStart: spoken.speechStart, speechEnd: spoken.speechEnd };
      characters += scene.narration.length;
      meta.seconds = await audio.duration(file);
      await writeFile(metaFile, JSON.stringify(meta));
    }
    clips.push({ scene: scene.number, file, ...meta });
  }
  const { timings, total, tail } = timeline(clips, { lead: voice.lead_in_s, pause: voice.pause_s });
  const parts = [{ silence: voice.lead_in_s }];
  clips.forEach((clip, i) => {
    parts.push({ file: clip.file, seconds: clip.seconds });
    parts.push({ silence: i + 1 < clips.length ? voice.pause_s : tail });
  });
  await audio.join(parts, workFile, { lufs: voice.loudness_lufs, truePeak: voice.true_peak_db });
  return { file: workFile, timings, audioLength: total, characters };
}
