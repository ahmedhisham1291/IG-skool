// Core of the lesson (rich look): easing, the scene list and the caption clock.
// Every scene lists its narration lines; their times come from the reading pace (130 words a
// minute), so a picture is timed to the words it goes with: S.said('phrase') is when the phrase
// is read. Runs in the browser and in Node (check.mjs, captions.mjs).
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
  // With the voice (lib/voice.js, written by voice/build.mjs from the recording), each line's
  // times are where it is spoken; `marks` are the pauses inside a line ([word, start, end] after
  // the line's start), so a phrase is timed between the pauses around it.
  function build(def) {
    const voice = root.VOICE && root.VOICE[def.id];
    let t = def.lead ?? 0.8;
    const lines = def.lines.map((l, i) => {
      const o = typeof l === 'string' ? { text: l } : l;
      if (voice) {
        const v = voice.lines[i];
        if (v.text !== o.text) throw new Error(`${def.id}: voice line ${i} is not the script line`);
        return {
          text: o.text,
          a: v.a,
          b: v.b,
          end: v.b + (o.hold || 0),
          n: words(o.text),
          marks: v.marks,
        };
      }
      const dur = Math.max(1.0, (words(o.text) * 60) / WPM + 0.08);
      const a = t;
      t = a + dur + (o.hold || 0) + (o.gap ?? 0.15);
      return { text: o.text, a, b: a + dur, end: a + dur + (o.hold || 0), n: words(o.text) };
    });
    // Spoken as recorded, a line's picture hold may run into the next line: it ends there.
    lines.forEach((L, i) => {
      L.stop = i + 1 < lines.length ? lines[i + 1].a : Infinity;
      L.end = Math.min(L.end, L.stop);
    });
    const dur = voice ? voice.dur : Math.round((t + (def.tail ?? 1.5)) * 30) / 30;
    const wordAt = (L, k) => {
      let w0 = 0,
        t0 = L.a,
        w1 = L.n,
        t1 = L.b;
      for (const [w, ps, pe] of L.marks || []) {
        if (k >= w) {
          w0 = w;
          t0 = L.a + pe;
        } else {
          w1 = w;
          t1 = L.a + ps;
          break;
        }
      }
      return t0 + ((t1 - t0) * (k - w0)) / Math.max(1, w1 - w0);
    };
    const said = (phrase, from = 0) => {
      for (let i = from; i < lines.length; i++) {
        const L = lines[i],
          k = L.text.indexOf(phrase);
        if (k >= 0) return wordAt(L, words(L.text.slice(0, k)));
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
      const L = s.lines.find(
        (l) => t >= l.a && t < Math.min(l.stop, l.end + (l === s.lines.at(-1) ? 1.2 : 0.25)),
      );
      return L ? L.text : '';
    },
  };
  root.K = { ease, clamp, prog, lerp, mix, pop, fade, words, WPM };
  root.Lesson = Lesson;
})(typeof window !== 'undefined' ? window : globalThis);
