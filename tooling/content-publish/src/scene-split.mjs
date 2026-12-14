// Finds the scenes in one recording of a whole lesson by its pauses: the narration is recorded
// as one paragraph per scene with a long break between scenes (narration-text.mjs), so the
// scene joins are the longest silences. Answers the speech span of each scene, for timings.json.

/** Silences from ffmpeg's silencedetect output: [{ start, end }]. */
export function parseSilences(stderr) {
  const list = [];
  let start = null;
  for (const line of stderr.split('\n')) {
    const s = /silence_start:\s*(-?[\d.]+)/.exec(line);
    if (s) start = Math.max(0, Number(s[1]));
    const e = /silence_end:\s*([\d.]+)/.exec(line);
    if (e && start !== null) {
      list.push({ start, end: Number(e[1]) });
      start = null;
    }
  }
  if (start !== null) list.push({ start, end: Infinity });
  return list;
}

export class SplitError extends Error {}

/**
 * The speech span of each of `scenes` scenes in a recording of `length` seconds: the
 * `scenes - 1` longest pauses inside the speech are the scene joins. Fails when there are too few
 * pauses, or when a join is not clearly longer than the pauses inside a scene.
 */
export const MIN_SCENE_BREAK_S = 0.8;
export const BREAK_OVER_PAUSE = 1.3;

export function splitScenes(
  silences,
  length,
  scenes,
  { minJoin = MIN_SCENE_BREAK_S, offset = 0 } = {},
) {
  const lead = silences.find((s) => s.start <= 0.01);
  const tail = silences.find((s) => s.end >= length - 0.01 || s.end === Infinity);
  const speechStart = lead ? lead.end : 0;
  const speechEnd = tail ? tail.start : length;
  const inside = silences
    .filter((s) => s !== lead && s !== tail && s.start > speechStart && s.end < speechEnd)
    .map((s) => ({ ...s, len: s.end - s.start }));
  if (inside.length < scenes - 1)
    throw new SplitError(
      `narration.scene_count: found ${inside.length + 1} parts but the script has ${scenes} scenes; record again with a clear break between scenes`,
    );
  const ranked = [...inside].sort((a, b) => b.len - a.len);
  const joins = ranked.slice(0, scenes - 1).sort((a, b) => a.start - b.start);
  const shortest = Math.min(...joins.map((j) => j.len), Infinity);
  const nextLongest = ranked[scenes - 1]?.len ?? 0;
  const needed = Math.max(minJoin, nextLongest * BREAK_OVER_PAUSE);
  if (scenes > 1 && shortest < needed) {
    const at = (x) => (x.start - offset).toFixed(1);
    const weak = joins.find((j) => j.len === shortest);
    const rival = ranked[scenes - 1];
    throw new SplitError(
      `narration.scene_breaks_unclear: every break between scenes must be at least ${needed.toFixed(2)} s of silence (at least ${minJoin} s, and ${BREAK_OVER_PAUSE} times the longest pause inside a scene). The shortest break taken is ${shortest.toFixed(2)} s at ${at(weak)} s of the recording, and a pause of ${rival.len.toFixed(2)} s at ${at(rival)} s is nearly as long, so one of these is a break that is too short. Listen there, then record again with a longer break, or hand the recording over with an edit {"insert_silence_at_s": <the break's time>, "duration_s": 1.0}`,
    );
  }
  const edges = [speechStart, ...joins.flatMap((j) => [j.start, j.end]), speechEnd];
  return Array.from({ length: scenes }, (_, i) => ({
    scene: i + 1,
    start: +edges[2 * i].toFixed(3),
    end: +edges[2 * i + 1].toFixed(3),
  }));
}

/**
 * Checks found scene spans against the text: each scene's speaking rate (characters a second)
 * must be within `tolerance` of the median, or a boundary is in the wrong place. Answers the rates.
 */
export function checkRates(spans, chars, { tolerance = 0.3 } = {}) {
  const rates = spans.map((s, i) => chars[i] / Math.max(0.1, s.end - s.start));
  const median = [...rates].sort((a, b) => a - b)[Math.floor(rates.length / 2)];
  const off = rates.findIndex((r) => Math.abs(r / median - 1) > tolerance);
  if (off >= 0)
    throw new SplitError(
      `narration.scene_rate: scene ${off + 1} is spoken at ${rates[off].toFixed(1)} characters a second against ${median.toFixed(1)} for the lesson, so a scene break was found in the wrong place`,
    );
  return rates.map((r) => +r.toFixed(1));
}
