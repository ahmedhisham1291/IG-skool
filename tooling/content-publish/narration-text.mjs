#!/usr/bin/env node
// Prints the narration of a lesson exactly as it must be recorded, from video/script.md:
// one paragraph per scene, in order, with a 2-second break between scenes so that the pipeline
// can find each scene in the recording by its pauses (src/scene-split.mjs). The captions are made
// from the same text, so what is spoken is what the captions say.
//
//   pnpm content:narration content/year-8/01-integers/1-4-indices          the text, then a count
//   pnpm content:narration content/year-8/01-integers/1-4-indices --plain  without break tags
import path from 'node:path';
import { readScenes } from './src/video.mjs';

export const SCENE_BREAK = '<break time="2.0s" />';

export function narrationText(scenes, { plain = false } = {}) {
  return scenes.map((s) => s.narration).join(plain ? '\n\n' : `\n\n${SCENE_BREAK}\n\n`);
}

if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2);
  const plain = args.includes('--plain');
  const dirs = args.filter((a) => !a.startsWith('--'));
  if (dirs.length === 0) {
    console.error('usage: pnpm content:narration <lesson-dir> [...] [--plain]');
    process.exit(2);
  }
  for (const dir of dirs) {
    const scenes = await readScenes(path.resolve(dir));
    const text = narrationText(scenes, { plain });
    const spoken = scenes.reduce((n, s) => n + s.narration.length, 0);
    process.stdout.write(`${text}\n`);
    console.error(
      `narration ${path.basename(dir)}: ${scenes.length} scenes, ${spoken} characters spoken, ${text.length} characters with the break tags`,
    );
  }
}
