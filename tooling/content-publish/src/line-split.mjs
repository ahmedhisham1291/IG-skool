// Finds when each caption line of a scene is spoken in a recording, from its pauses. The scene's
// speech span comes from scene-split.mjs; inside it, the voice pauses after every sentence, so the
// sentence ends are the pauses that best fit the sentences' lengths. A sentence split over two
// lines for the screen is divided inside its span, at the pause nearest to where its characters
// put the break (a clear one after a comma). Answers absolute seconds for every line.
import { splitCaptions } from '../../lesson-video/src/timing.mjs';

const SENTENCE_END = /[.!?]["”]?$/;
const CLAUSE_END = /[,;:]$/;
const LONG_PAUSE = 0.3;
const SNAP_S = 0.6;
const CLAUSE_PAUSE = 0.12;

/** The units to place: the sentences, each one or more lines (a pause is expected after each). */
function unitsOf(lines) {
  const units = [];
  let run = [];
  lines.forEach((text, i) => {
    run.push(i);
    const last = i === lines.length - 1;
    if (last || SENTENCE_END.test(text)) {
      const inner = run.map((l) => lines[l]).join(' ');
      // Punctuation inside the unit, where the voice may pause too.
      const marks = (inner.slice(0, -1).match(/[,;:.!?](?=\s)/g) ?? []).length;
      units.push({ lines: run, sentence: SENTENCE_END.test(text), marks });
      run = [];
    }
  });
  return units;
}

/**
 * Chooses, in order, one pause after every unit but the last. Cost: how far each unit's length is
 * from its share of the scene by characters, less a reward for cutting at a long pause (more at a
 * sentence end), plus a charge for every long pause left inside a unit beyond one for each of its
 * commas, colons and inner full stops.
 */
function placeUnits(units, chars, start, end, pauses) {
  const total = chars.reduce((a, b) => a + b, 0);
  const rate = total / (end - start);
  const m = pauses.length;
  const from = [start, ...pauses.map((p) => p.end)];
  const to = [...pauses.map((p) => p.start), end];
  const len = pauses.map((p) => p.end - p.start);
  // Long pauses inside a unit beyond one for each punctuation mark in it.
  const longBetween = (a, b, marks) =>
    len
      .slice(a, b)
      .filter((l) => l >= LONG_PAUSE)
      .sort((x, y) => y - x)
      .slice(marks)
      .reduce((x, y) => x + y, 0);
  const n = units.length;
  const cost = Array.from({ length: n + 1 }, () => new Array(m + 2).fill(Infinity));
  const back = Array.from({ length: n + 1 }, () => new Array(m + 2).fill(-1));
  cost[0][0] = 0;
  for (let i = 1; i <= n; i++) {
    const unitChars = units[i - 1].lines.reduce((a, l) => a + chars[l], 0);
    const expected = unitChars / rate;
    for (let j = i; j <= m + 1; j++) {
      if ((i === n) !== (j === m + 1)) continue;
      for (let k = i - 1; k < j; k++) {
        if (cost[i - 1][k] === Infinity) continue;
        const d = to[j - 1] - from[k];
        if (d <= 0) continue;
        const fit = ((d - expected) / Math.max(1, expected)) ** 2 * expected;
        const cut = j <= m ? Math.min(len[j - 1], 1) * (units[i - 1].sentence ? 4 : 2) : 0;
        const c = cost[i - 1][k] + fit - cut + 3 * longBetween(k, j - 1, units[i - 1].marks);
        if (c < cost[i][j]) {
          cost[i][j] = c;
          back[i][j] = k;
        }
      }
    }
  }
  // Fewer pauses than sentences (a silent or clipped recording): share the span by characters.
  if (cost[n][m + 1] === Infinity) return byCharacters(units, chars, start, end);
  const cuts = [];
  for (let i = n, j = m + 1; i > 0; i--) {
    cuts.unshift(j);
    j = back[i][j];
  }
  let s = start;
  return cuts.map((j) => {
    const span = { start: s, end: j <= m ? pauses[j - 1].start : end };
    if (j <= m) s = pauses[j - 1].end;
    return span;
  });
}

function byCharacters(units, chars, start, end) {
  const weights = units.map((u) => u.lines.reduce((a, l) => a + chars[l], 0));
  const total = weights.reduce((a, b) => a + b, 0);
  let t = start;
  return weights.map((w) => {
    const span = { start: t, end: t + ((end - start) * w) / total };
    t = span.end;
    return span;
  });
}

/**
 * The pause within `snap` seconds of `t`, inside (from, to) and at least `min` seconds long that
 * is nearest, counting a longer pause as nearer, or null.
 */
function nearestPause(pauses, t, from, to, snap, min) {
  let best = null;
  for (const p of pauses) {
    if (p.start <= from || p.end >= to || p.end - p.start < min) continue;
    const d = Math.abs((p.start + p.end) / 2 - t);
    const score = d - (p.end - p.start);
    if (d <= snap && (!best || score < best.score)) best = { ...p, score };
  }
  return best;
}

/**
 * The spoken span of each caption line of one scene: `lines` (text), the scene's speech span
 * [start, end] and the recording's silences (any length). Answers [{ start, end }] in order.
 */
export function splitLines(lines, start, end, silences) {
  const chars = lines.map((l) => l.length);
  const pauses = silences.filter((p) => p.start > start + 0.05 && p.end < end - 0.05);
  const units = unitsOf(lines);
  const spans = placeUnits(units, chars, start, end, pauses);
  const out = [];
  units.forEach((u, i) => {
    const { start: a, end: b } = spans[i];
    const unitChars = u.lines.reduce((x, l) => x + chars[l], 0);
    let t = a;
    let done = 0;
    u.lines.forEach((l, k) => {
      done += chars[l];
      const last = k === u.lines.length - 1;
      const guess = a + ((b - a) * done) / unitChars;
      // After a comma the voice pauses clearly; inside a phrase any short gap will do.
      const min = CLAUSE_END.test(lines[l]) ? CLAUSE_PAUSE : 0;
      const pause = last ? null : nearestPause(pauses, guess, t, b, SNAP_S, min);
      const end = last ? b : pause ? pause.start : guess;
      out.push({ start: +t.toFixed(3), end: +end.toFixed(3) });
      t = pause ? pause.end : end;
    });
  });
  return out;
}

/**
 * Adds to every scene of `timings` the spoken span of each of its caption lines (`lines`, absolute
 * seconds), from the recording's short pauses. The renderer then shows each caption, and every
 * step drawn with it, while the line is spoken (lesson-video/src/timing.mjs, plan).
 */
export function withLines(timings, scenes, pauses) {
  return timings.map((t, i) => ({
    ...t,
    lines: splitLines(splitCaptions(scenes[i].narration), t.start, t.end, pauses),
  }));
}
