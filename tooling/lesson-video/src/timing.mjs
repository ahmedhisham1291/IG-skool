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

// Reads timings.json: [{ scene, start, end }] or { scenes: [...] }, seconds from the audio start.
export function readTimings(json, sceneCount) {
  const list = Array.isArray(json) ? json : json.scenes;
  if (!Array.isArray(list) || list.length !== sceneCount)
    throw new Error('timings_scene_count_mismatch');
  const sorted = [...list].sort((a, b) => a.scene - b.scene);
  sorted.forEach((s, i) => {
    if (!(s.end > s.start) || (i > 0 && s.start < sorted[i - 1].end - 1e-6))
      throw new Error('timings_out_of_order');
  });
  return sorted;
}

// Plans the video: each scene's span on the timeline, its frame range and its caption cues
// (scene-local seconds). Without timings the script's durations are used. With timings, a scene
// boundary sits half-way through the pause between two narrations.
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
    const cues = cueLines(
      splitCaptions(s.narration),
      speech[i].start - start,
      speech[i].end - start,
    );
    return { ...s, start, frames: f1 - f0, length: (f1 - f0) / FPS, cues };
  });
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
