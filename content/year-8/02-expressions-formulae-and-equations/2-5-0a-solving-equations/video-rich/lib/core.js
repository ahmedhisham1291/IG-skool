// Core of the Solving equations lesson (rich look): easing, the scene list and the caption clock.
// Every scene lists its narration lines; their times come from the reading pace (130 words a
// minute), or from the recorded voice when lib/voice.js is loaded, so a picture is timed to the
// words it goes with: S.said('phrase') is when the phrase is read. Runs in the browser and in
// Node (check.mjs, captions.mjs).
(function (root) {
  const WPM = 130;
  const ease = {
    io: (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2),
    out: (p) => 1 - (1 - p) ** 3,
    in: (p) => p * p * p,
    back: (p) => {
      const c = 1.7;
      return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2;
    },
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const prog = (t, a, d) => clamp((t - a) / d);
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  // 0 before a, an overshooting pop to 1 over d seconds.
  const pop = (t, a, d = 0.45) => (t < a ? 0 : ease.back(prog(t, a, d)));
  const fade = (t, a, d = 0.5) => ease.out(prog(t, a, d));
  const words = (s) => s.split(/\s+/).filter(Boolean).length;

  // A scene: { id, lines: [text | { text, hold, gap }], lead, tail, draw(t, S) }.
  function build(def) {
    let t = def.lead ?? 0.8;
    const lines = def.lines.map((l) => {
      const o = typeof l === 'string' ? { text: l } : l;
      const dur = Math.max(1.0, (words(o.text) * 60) / WPM + 0.08);
      const a = t;
      t = a + dur + (o.hold || 0) + (o.gap ?? 0.15);
      return { text: o.text, a, b: a + dur, end: a + dur + (o.hold || 0), n: words(o.text) };
    });
    let dur = Math.round((t + (def.tail ?? 1.5)) * 30) / 30;
    // With a recorded voice (lib/voice.js), every line and word takes its time from the recording.
    const v = root.VOICE && root.VOICE[def.id];
    if (v) {
      if (v.lines.length !== lines.length) throw new Error(`${def.id}: voice timings do not match`);
      v.lines.forEach((r, i) =>
        Object.assign(lines[i], { a: r.a, b: r.b, end: r.end, at: r.words }),
      );
      dur = v.dur;
    }
    const said = (phrase, from = 0) => {
      for (let i = from; i < lines.length; i++) {
        const L = lines[i],
          k = L.text.indexOf(phrase);
        if (k < 0) continue;
        const w = words(L.text.slice(0, k));
        if (L.at) return L.at[w];
        return L.a + ((L.b - L.a) * w) / L.n;
      }
      throw new Error(`${def.id}: no line says "${phrase}"`);
    };
    const line = (i) => lines[i];
    return { ...def, lines, dur, S: { said, line, dur, lines } };
  }

  const scenes = [];
  const Lesson = {
    add: (def) => scenes.push(build(def)),
    scenes,
    durations: () => scenes.map((s) => s.dur),
    total: () => scenes.reduce((a, s) => a + s.dur, 0),
    // Which scene and local time a global time falls in.
    at(t) {
      let a = 0;
      for (const s of scenes) {
        if (t < a + s.dur) return { s, t: t - a, start: a };
        a += s.dur;
      }
      const s = scenes[scenes.length - 1];
      return { s, t: s.dur - 1e-3, start: a - s.dur };
    },
    caption(s, t) {
      const L = s.lines.find((l) => t >= l.a && t < l.end + (l === s.lines.at(-1) ? 1.2 : 0.25));
      return L ? L.text : '';
    },
  };
  root.K = { ease, clamp, prog, lerp, mix, pop, fade, words, WPM };
  root.Lesson = Lesson;
})(typeof window !== 'undefined' ? window : globalThis);
