#!/usr/bin/env node
// Prints the narration of a lesson exactly as it must be recorded, from video/script.md:
// one paragraph per scene, in order, with a 2-second break between scenes so that the pipeline
// can find each scene in the recording by its pauses (src/scene-split.mjs). The captions are made
// from the same text, so what is spoken is what the captions say.
//
//   pnpm content:narration content/year-8/01-integers/1-4-indices          the text, then a count
//   pnpm content:narration content/year-8/01-integers/1-4-indices --plain  without break tags
//   pnpm content:narration content/year-8/01-integers/1-4-indices --v4     for eleven_v4, which
//        takes no break tags: the line "[long pause]" between scenes
import path from 'node:path';
import { sha256 } from './src/hash.mjs';
import { readScenes } from './src/video.mjs';

export const SCENE_BREAK = '<break time="2.0s" />';
/** eleven_v4 makes pauses from audio tags, not break tags. */
export const SCENE_BREAK_V4 = '[long pause]';

/**
 * The hash that names a recording: SHA-256 of the eleven_v4 text exactly as printed by --v4
 * (without the final newline). A recording whose hash is not the script's is out of date.
 */
export function narrationHash(scenes) {
  return sha256(narrationText(scenes, { v4: true }));
}

export function narrationText(scenes, { plain = false, v4 = false } = {}) {
  const between = plain ? '' : v4 ? SCENE_BREAK_V4 : SCENE_BREAK;
  return scenes.map((s) => s.narration).join(between ? `\n\n${between}\n\n` : '\n\n');
}

if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2);
  const plain = args.includes('--plain');
  const v4 = args.includes('--v4');
  const dirs = args.filter((a) => !a.startsWith('--'));
  if (dirs.length === 0) {
    console.error('usage: pnpm content:narration <lesson-dir> [...] [--plain | --v4]');
    process.exit(2);
  }
  for (const dir of dirs) {
    const scenes = await readScenes(path.resolve(dir));
    const text = narrationText(scenes, { plain, v4 });
    const spoken = scenes.reduce((n, s) => n + s.narration.length, 0);
    process.stdout.write(`${text}\n`);
    console.error(
      `narration ${path.basename(dir)}: ${scenes.length} scenes, ${spoken} characters spoken, ${text.length} characters as printed, narration_hash ${narrationHash(scenes)}`,
    );
  }
}
