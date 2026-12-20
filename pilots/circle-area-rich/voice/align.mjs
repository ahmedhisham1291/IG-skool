// Align the take to the scene lines: scene joins = 7 longest pauses; lines by the repo's line-split.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
const [pilotArg, audio, outJson] = process.argv.slice(2);
const pilot = (await import('node:path')).resolve(pilotArg);
const repo = pilot.replace(/\/pilots\/.*/, '');
const { parseSilences } = await import(repo + '/tooling/content-publish/src/scene-split.mjs');
const { splitLines } = await import(repo + '/tooling/content-publish/src/line-split.mjs');
const html = readFileSync(pilot + '/index.html', 'utf8');
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
ctx.window = ctx;
for (const [, src] of html.matchAll(
  /<script src="\/((?:lib\/(?:core|data|w3d)|scenes\/[^"]+)\.js)"/g,
))
  vm.runInContext(readFileSync(pilot + '/' + src, 'utf8'), ctx);
const scenes = ctx.Lesson.scenes;
const sil = parseSilences(
  execFileSync(
    'sh',
    [
      '-c',
      `ffmpeg -hide_banner -nostats -i "${audio}" -af silencedetect=noise=-38dB:d=0.08 -f null - 2>&1`,
    ],
    {
      encoding: 'utf8',
      maxBuffer: 1e8,
    },
  ),
);
const len = Number(
  execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio],
    { encoding: 'utf8' },
  ),
);
const lead = sil.find((s) => s.start <= 0.01),
  tail = sil.find((s) => s.end >= len - 0.01 || s.end === Infinity);
const s0 = lead ? lead.end : 0,
  s1 = tail ? tail.start : len;
const inside = sil
  .filter((s) => s !== lead && s !== tail)
  .map((s) => ({ ...s, len: s.end - s.start }));
const joins = [...inside]
  .sort((a, b) => b.len - a.len)
  .slice(0, scenes.length - 1)
  .sort((a, b) => a.start - b.start);
const edges = [s0, ...joins.flatMap((j) => [j.start, j.end]), s1];
const res = scenes.map((s, i) => {
  const st = edges[2 * i],
    en = edges[2 * i + 1];
  const texts = s.lines.map((l) => l.text);
  const spans = splitLines(texts, st, en, sil);
  // inner pauses of each line (for word anchors)
  const lines = spans.map((sp, k) => ({
    text: texts[k],
    start: sp.start,
    end: sp.end,
    pauses: sil
      .filter((p) => p.start > sp.start + 0.02 && p.end < sp.end - 0.02)
      .map((p) => [+p.start.toFixed(3), +p.end.toFixed(3)]),
  }));
  return { id: s.id, start: st, end: en, lines };
});
writeFileSync(outJson, JSON.stringify({ audio, length: len, scenes: res }, null, 1));
let worst = 0;
for (const s of res) {
  const w = s.lines.reduce((a, l) => a + l.text.split(/\s+/).length, 0);
  console.log(
    `${s.id} ${s.start.toFixed(2)}-${s.end.toFixed(2)} ${((w / (s.end - s.start)) * 60).toFixed(0)} wpm`,
  );
  for (const l of s.lines) {
    const n = l.text.split(/\s+/).length,
      rate = (n / (l.end - l.start)) * 60;
    if (process.argv.includes('-v'))
      console.log(
        `   ${l.start.toFixed(2)} ${(l.end - l.start).toFixed(2)}s ${rate.toFixed(0)}wpm p${l.pauses.length} ${l.text}`,
      );
    worst = Math.max(worst, rate);
  }
}
console.log('worst line rate', worst.toFixed(0));
