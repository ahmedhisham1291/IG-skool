// Does a picture come before its words? In a rich video a scene asks when the voice says a phrase:
// S.said('Tails, tails', from). The answer is the first place where those words stand in a row, so
// it can be the wrong place: "Heads, tails. Tails, heads. Tails, tails." holds "tails. Tails," too.
// This check draws every scene and looks at each answer. A cue is wrong when a later place fits
// better: the place found runs over the end of a sentence and a later one does not, or the phrase
// starts a sentence ("One of each ...") and the place found is in the middle of one.
//   node tooling/lessons/voice-cues.mjs [lesson folder ...]      no folder: every lesson
//   node tooling/lessons/voice-cues.mjs --list <lesson folder>   every cue, to read by eye
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = resolve(fileURLToPath(import.meta.url), '../../..');
const SHARED = join(ROOT, 'tooling/rich-video');
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9'-]/g, '');

// Videos that were live before this check: a cue 1 to 9 seconds early that nobody has remade yet.
export const KNOWN = new Set([
  '7-2-0a-areas-of-compound-shapes s4 The mouth is a',
  '7-3-0a-large-and-small-units s10 Five minutes?',
  '13-1-0a-complementary-events s1 No!',
  '15-2-0c-trapezium-easy-order-estimates-and-units s6 Eighty millimetres',
  '15-4-0b-surface-area-of-a-pyramid s3 Four times three hundred',
  '16-4-0a-comparing-pie-charts s4 Sixty degrees',
  '16-4-0b-pie-charts-find-the-total s6 Eight times',
  '16-5-0b-misleading-graphs s5 Twice as tall and twice',
]);

// Where a phrase stands in the words of a scene ([start, end, word]), and whether the first place at
// or after `from` is the wrong one.
export function judge(words, phrase, from = 0) {
  const p = phrase.split(/\s+/).map(norm);
  const hits = words
    .map((_, i) => i)
    .filter(
      (i) => words[i][0] >= from && p.every((w, k) => words[i + k] && norm(words[i + k][2]) === w),
    );
  const crosses = (i) => words.slice(i, i + p.length - 1).some(([, , w]) => /[.?!]$/.test(w));
  const inside = (i) => /^[A-Z]/.test(phrase) && !/^[A-Z]/.test(words[i][2]);
  const [first, ...later] = hits;
  const better = (test) => (test(first) ? later.find((i) => !test(i)) : undefined);
  const right = first === undefined ? undefined : (better(crosses) ?? better(inside));
  return {
    at: words[first]?.[0],
    right: words[right]?.[0],
    context: context(words, first, p.length),
  };
}

const context = (words, i, n) =>
  i === undefined
    ? ''
    : words
        .slice(Math.max(0, i - 4), i + n + 3)
        .map(([, , w]) => w)
        .join(' ');

// A page that is enough to draw a scene as text: every unknown thing answers itself, 100 wide.
function page() {
  const any = () =>
    new Proxy(function () {}, {
      get: (_, k) =>
        k === Symbol.toPrimitive ? () => '' : k === 'style' ? {} : k === 'width' ? 100 : any(),
      apply: () => any(),
      set: () => true,
    });
  const w = {
    console,
    document: any(),
    requestAnimationFrame: () => 0,
    addEventListener: () => {},
  };
  w.window = w;
  w.location = { search: '', hash: '' };
  return vm.createContext(w);
}

// Every cue of a lesson's video, or null for an older page that is not timed by words.
export function cuesOf(lesson) {
  const dir = join(lesson, 'video-rich');
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  const w = page();
  for (const [, src] of html.matchAll(/<script[^>]*src="([^"]+)"/g)) {
    const file = [join(dir, src), join(SHARED, src.replace('/shared/', '/'))].find(existsSync);
    // the last script starts the film in the browser; the scenes are all there before it
    if (!file || /\/(frame|main|player)\.js$/.test(src)) continue;
    vm.runInContext(readFileSync(file, 'utf8'), w, { filename: file });
  }
  const scenes = w.Lesson?.scenes;
  if (!scenes || !scenes.every((s) => Array.isArray(w.VOICE?.[s.id]?.words?.[0]))) return null;
  const cues = new Map();
  for (const scene of scenes) {
    const ask = (real) => (phrase, from) => {
      const start = from ?? 0;
      cues.set(`${scene.id}|${phrase}|${start}`, { scene: scene.id, phrase, from: start });
      return real(phrase, from);
    };
    const S = { ...scene.S, said: ask(scene.S.said), end: ask(scene.S.end) };
    for (let t = 0; t < scene.dur; t += 0.5) scene.draw(t, S);
  }
  return [...cues.values()].map((c) => ({
    ...c,
    ...judge(w.VOICE[c.scene].words, c.phrase, c.from),
  }));
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const list = args.includes('--list');
  const given = args.filter((a) => a !== '--list').map((a) => resolve(a));
  const lessons = given.length
    ? given
    : globSync('content/*/*/*/video-rich/index.html', { cwd: ROOT })
        .map((f) => join(ROOT, f, '../..'))
        .sort();
  let wrong = 0,
    count = 0,
    older = 0;
  for (const lesson of lessons) {
    const cues = cuesOf(lesson);
    if (!cues) {
      older += 1;
      continue;
    }
    const name = lesson.split('/').at(-1);
    for (const c of cues) {
      count += 1;
      const bad = c.right !== undefined && !KNOWN.has(`${name} ${c.scene} ${c.phrase}`);
      if (bad) wrong += 1;
      if (bad || list)
        console.log(
          `${bad ? 'EARLY ' : ''}${relative(ROOT, lesson)} ${c.scene} "${c.phrase}" at ${c.at} s` +
            `${bad ? `, the voice says it at ${c.right} s` : ''}: ... ${c.context} ...`,
        );
    }
  }
  console.log(`voice-cues: ${count} cues, ${wrong} early; ${older} older pages without word times`);
  process.exit(wrong ? 1 : 0);
}
