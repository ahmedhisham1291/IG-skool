// Draws one scene of a rich video again and joins it with the scenes kept from the full render, with
// the untouched voice under it (run it through render.sh, which takes the lock):
//   node tooling/lessons/one-scene.mjs <lesson dir> --take <take.mp3> --out <video.mp4> --scene 8
// Only for a change inside that scene: the scenes' lengths must be the ones of the full render. The
// result passes the renderer's own checks (length, sound, six frames against the page).
import { execFileSync, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { FPS, openPage } from '../rich-video/src/picture.mjs';
import { judgeRich, pageDirOf } from '../rich-video/src/produce.mjs';
import { buildTrack, mux } from '../rich-video/src/voice.mjs';

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: { take: { type: 'string' }, out: { type: 'string' }, scene: { type: 'string' } },
});
const [lessonDir] = positionals;
const n = Number(opt.scene);
if (!lessonDir || !opt.take || !opt.out || !Number.isInteger(n) || n < 1) {
  console.error(
    'Usage: one-scene.mjs <lesson dir> --take <take.mp3> --out <video.mp4> --scene <n>',
  );
  process.exit(2);
}
const out = path.resolve(opt.out);
// Where the full render of the same video left its scenes (tooling/rich-video/render.mjs).
const kept = path.join(path.dirname(out), `.work-${path.basename(path.resolve(lessonDir))}`);
const sceneFile = (i) => path.join(kept, `scene-${i}.mp4`);
const seconds = (file) =>
  Number(
    execFileSync('ffprobe', [
      ...['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0'],
      file,
    ]),
  );

async function draw(page, file) {
  const start = page.scenes.slice(0, n - 1).reduce((a, d) => a + d, 0);
  const frames = Math.round(page.scenes[n - 1] * FPS);
  // The same encoding as the full render: the files are joined without encoding again.
  const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', `${FPS}`];
  args.push('-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20');
  const p = spawn('ffmpeg', [...args, '-pix_fmt', 'yuv420p', '-r', `${FPS}`, file], {
    stdio: ['pipe', 'ignore', 'inherit'],
  });
  const ended = new Promise((ok, bad) => p.on('close', ok).on('error', bad));
  for (let f = 0; f < frames; f++) {
    const picture = await page.shot(start + f / FPS, 'jpeg');
    if (!p.stdin.write(picture)) await new Promise((r) => p.stdin.once('drain', r));
  }
  p.stdin.end();
  if ((await ended) !== 0) throw new Error('the scene could not be encoded');
  if (page.errors.length > 0) throw new Error(`page error: ${page.errors[0]}`);
}

const work = await mkdtemp(path.join(path.dirname(out), '.one-scene-'));
const page = await openPage(pageDirOf(lessonDir));
try {
  if (n > page.scenes.length) throw new Error(`the video has ${page.scenes.length} scenes`);
  for (const [i, length] of page.scenes.entries()) {
    if (!existsSync(sceneFile(i + 1)))
      throw new Error(`${sceneFile(i + 1)} is missing: render it all`);
    if (Math.abs(seconds(sceneFile(i + 1)) - length) > 0.5 / FPS)
      throw new Error(`scene ${i + 1} has another length now: render it all`);
  }
  const drawn = path.join(work, 'scene.mp4');
  await draw(page, drawn);
  const list = path.join(work, 'list.txt');
  const files = page.scenes.map((_, i) => (i === n - 1 ? drawn : sceneFile(i + 1)));
  await writeFile(list, files.map((f) => `file '${f}'`).join('\n'));
  const picture = path.join(work, 'picture.mp4');
  const join = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy'];
  execFileSync('ffmpeg', [...join, '-movflags', '+faststart', picture]);
  const voiceText = await readFile(path.join(pageDirOf(lessonDir), 'voice.json'), 'utf8');
  const track = await buildTrack({ take: opt.take, voiceText, work });
  const video = path.join(work, 'video.mp4');
  await mux({ picture, track, out: video });
  const { numbers, failures } = await judgeRich({ file: video, lessonDir, work });
  if (failures.length > 0) throw new Error(`${failures.join(', ')} ${JSON.stringify(numbers)}`);
  await rename(drawn, sceneFile(n));
  await rename(video, out);
  console.log(`one-scene.done ${JSON.stringify(numbers)}`);
} finally {
  await page.close();
  await rm(work, { recursive: true, force: true });
}
