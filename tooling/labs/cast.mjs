// The kids of the lesson videos (tooling/rich-video/cast) as small portraits for a lab's speech
// bubble: the same drawing as in the video, cut at the chest. What all moods share is kept once and
// only what differs is kept for each mood.

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const CAST = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'rich-video', 'cast');
const FILES = ['rig', 'hair', 'hair-extra', 'face', 'head', 'props', 'library', 'cast', 'motion'];
/** A lab's mood and the expression of the cast that shows it. */
const MOODS = { calm: 'listening', happy: 'happy', think: 'thinking', wow: 'surprised' };

function studio() {
  const window = {};
  window.window = window;
  const context = createContext(window);
  const load = (name) => runInContext(readFileSync(join(CAST, `${name}.js`), 'utf8'), context);
  FILES.forEach(load);
  return { load, cast: window.Cast };
}

/** Texts as [what they all start with, the middle of each, what they all end with]. */
export function share(texts) {
  const least = Math.min(...texts.map((t) => t.length));
  const same = (at) => texts.every((t) => at(t) === at(texts[0]));
  let head = 0;
  while (head < least && same((t) => t[head])) head += 1;
  let tail = 0;
  while (tail < least - head && same((t) => t[t.length - 1 - tail])) tail += 1;
  const [first] = texts;
  return [
    first.slice(0, head),
    texts.map((t) => t.slice(head, t.length - tail)),
    first.slice(first.length - tail),
  ];
}

/** { id: { name, box, start, moods: { calm, happy, think, wow }, end } } */
export function portraits(ids) {
  const { load, cast } = studio();
  const out = {};
  for (const id of ids) {
    if (!/^[a-z]+$/.test(id)) throw new Error(`cast: "${id}" is not a kid's id`);
    load(`characters/${id}`);
    const names = Object.keys(MOODS);
    const [start, middles, end] = share(
      names.map((m) => cast.draw(id, { ...cast.pose('stand'), face: MOODS[m], noShadow: true })),
    );
    out[id] = {
      name: id[0].toUpperCase() + id.slice(1),
      box: `-60 ${Math.round(-cast.get(id).height - 12)} 120 120`,
      start,
      moods: Object.fromEntries(names.map((m, i) => [m, middles[i]])),
      end,
    };
  }
  return out;
}
