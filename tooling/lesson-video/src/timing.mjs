// Scene lengths and caption cues, from the script's durations or from recorded narration.

export const FPS = 30;
const MAX_CUE = 84;

// Splits narration into caption lines of at most MAX_CUE characters, at sentence ends first,
// then at commas, then between words.
export function splitCaptions(text) {
  const sentences = text
    .match(/[^.!?]+(?:[.!?]+["”]?|$)/g)
    .map((s) => s.trim())
    .filter(Boolean);
  const out = [];
  for (const s of sentences) {
    if (s.length <= MAX_CUE) out.push(s);
    else out.push(...splitLong(s));
  }
  return out;
}

function splitLong(s) {
  if (s.length <= MAX_CUE) return [s];
  const mid = s.length / 2;
  let best = -1;
  for (const re of [/[,;:]\s/g, /\s/g]) {
    for (const m of s.matchAll(re)) {
      if (best < 0 || Math.abs(m.index - mid) < Math.abs(best - mid)) best = m.index;
    }
    if (best > 0 && Math.abs(best - mid) < s.length * 0.3) break;
  }
  const head = s.slice(0, best + 1).trim();
  const tail = s.slice(best + 1).trim();
  return [...splitLong(head), ...splitLong(tail)];
}

// Spreads caption lines over [start, end] in proportion to their length.
export function cueLines(lines, start, end) {
  const weights = lines.map((l) => l.length + 12);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = start;
  return lines.map((text, i) => {
    const d = ((end - start) * weights[i]) / total;
    const cue = { start: round(t), end: round(t + d), text };
    t += d;
    return cue;
  });
}

const round = (v) => Math.round(v * 1000) / 1000;

// Reads timings.json: [{ scene, start, end, lines? }] or { scenes: [...] }, seconds from the audio
// start. `lines`, when present, is the spoken span [{ start, end }] of each caption line of the
// scene (splitCaptions of its narration), found in the recording.
export function readTimings(json, sceneCount) {
  const list = Array.isArray(json) ? json : json.scenes;
  if (!Array.isArray(list) || list.length !== sceneCount)
    throw new Error('timings_scene_count_mismatch');
  const sorted = [...list].sort((a, b) => a.scene - b.scene);
  sorted.forEach((s, i) => {
    if (!(s.end > s.start) || (i > 0 && s.start < sorted[i - 1].end - 1e-6))
      throw new Error('timings_out_of_order');
    if (s.lines !== undefined) checkLines(s);
  });
  return sorted;
}

function checkLines(s) {
  if (!Array.isArray(s.lines) || s.lines.length === 0) throw new Error('timings_lines_invalid');
  s.lines.forEach((l, j) => {
    const prev = j === 0 ? s.start : s.lines[j - 1].end;
    if (!(l.end > l.start) || l.start < prev - 1e-3 || l.end > s.end + 1e-3)
      throw new Error('timings_lines_out_of_order');
  });
}

// A piecewise-linear map from the script's seconds to the scene's real seconds, through
// [[script, real], ...] anchors in increasing order. Past the last anchor it keeps the last slope.
// Two anchors may share a script second (one line ends where the next begins in the script, while
// the voice pauses between them): that second maps to the later one, the start of the next line.
export function timeMap(anchors) {
  return (t) => {
    let i = 1;
    while (i < anchors.length - 1 && t >= anchors[i][0]) i++;
    const [x0, y0] = anchors[i - 1];
    const [x1, y1] = anchors[i];
    return y0 + ((t - x0) * (y1 - y0)) / (x1 - x0);
  };
}

// The script second at which `phrase` is said in a scene whose caption lines take the script's
// seconds `lines` ([{ start, end, text }]): the start of the line holding it, plus its share of the
// line by characters. `n` picks a later occurrence. Scene files call it as s.said(phrase), so a
// step drawn with words appears when the voice says them (the time map does the rest). Runs in
// the capture page too (page.mjs), so it uses nothing from outside.
export function saidAt(lines, phrase, n = 1) {
  const norm = (t) => t.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
  const want = norm(phrase).trim();
  let seen = 0;
  for (const line of lines) {
    const text = norm(line.text);
    let at = text.indexOf(want);
    while (at >= 0) {
      const edge = at === 0 || /[^a-z0-9']/.test(text[at - 1]);
      if (edge && ++seen === n) return line.start + ((line.end - line.start) * at) / text.length;
      at = text.indexOf(want, at + 1);
    }
  }
  throw new Error(`phrase_not_in_narration: "${phrase}"`);
}

// Plans the video: each scene's span on the timeline, its frame range, its caption cues and the
// anchors that map the script's seconds (the cue times in scenes.js) to the scene's seconds.
// Without timings the script's durations are used and the map is the identity. With timings, a
// scene boundary sits half-way through the pause between two narrations. With the spoken span of
// every caption line (timings[i].lines), each caption shows exactly while its line is spoken, and
// the map takes each line's place in the script (where its caption shows in a video made from the
// script's durations) to the moment the voice says it, so every step drawn with a line appears
// with it. Without lines the script's seconds are stretched evenly over the scene.
export function plan(scenes, { timings, audioLength } = {}) {
  let spans;
  let speech;
  if (!timings) {
    let t = 0;
    spans = scenes.map((s) => {
      const span = { start: t, end: t + s.duration };
      t += s.duration;
      return span;
    });
    speech = spans.map((sp) => ({ start: sp.start + 0.3, end: sp.end - 0.6 }));
  } else {
    speech = timings.map((t) => ({ start: t.start, end: t.end }));
    spans = timings.map((t, i) => {
      const start = i === 0 ? 0 : (timings[i - 1].end + t.start) / 2;
      const last = Math.max(t.end + 1.5, audioLength || 0);
      const end = i + 1 < timings.length ? (t.end + timings[i + 1].start) / 2 : last;
      return { start, end };
    });
  }
  return scenes.map((s, i) => {
    const f0 = Math.round(spans[i].start * FPS);
    const f1 = Math.round(spans[i].end * FPS);
    const start = f0 / FPS;
    const length = (f1 - f0) / FPS;
    const lines = splitCaptions(s.narration);
    const scripted = cueLines(lines, 0.3, s.duration - 0.6);
    const spoken = timings?.[i]?.lines;
    if (spoken && spoken.length !== lines.length) throw new Error('timings_lines_count_mismatch');
    const cues = spoken
      ? lines.map((text, j) => ({
          start: round(spoken[j].start - start),
          end: round(spoken[j].end - start),
          text,
        }))
      : cueLines(lines, speech[i].start - start, speech[i].end - start);
    const anchors = spoken
      ? [
          [0, 0],
          ...scripted.flatMap((c, j) => [
            [c.start, cues[j].start],
            [c.end, cues[j].end],
          ]),
          [s.duration, length],
        ]
      : [
          [0, 0],
          [s.duration, length],
        ];
    return { ...s, start, frames: f1 - f0, length, cues, anchors, scripted };
  });
}

// How far, at most, a step drawn with a caption line appears from that line's caption (seconds):
// the script's place of each line, through the scene's map, against the line's cue.
export function stepDrift(planned) {
  let worst = 0;
  for (const p of planned) {
    const map = timeMap(p.anchors);
    p.scripted.forEach((c, j) => {
      worst = Math.max(worst, Math.abs(map(c.start) - p.cues[j].start));
    });
  }
  return round(worst);
}

const stamp = (t) => {
  const ms = Math.round(t * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const p = (v, n = 2) => String(v).padStart(n, '0');
  return `${p(h)}:${p(m)}:${p(s)}.${p(ms % 1000, 3)}`;
};

export function toVtt(planned) {
  const lines = ['WEBVTT', ''];
  let n = 1;
  for (const s of planned) {
    for (const c of s.cues) {
      lines.push(
        String(n++),
        `${stamp(s.start + c.start)} --> ${stamp(s.start + c.end)}`,
        c.text,
        '',
      );
    }
  }
  return lines.join('\n');
}
