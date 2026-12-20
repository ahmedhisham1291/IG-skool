// Core of the Perimeter lesson (rich look): easing, the scene list and the caption clock.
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

  // A scene: { id, lines: [text | { text, hold, gap, span, beats }], lead, tail, draw(t, S) }.
  // With the narration (globalThis.VOICE, from lib/voice.js) a line lasts as long as it is spoken
  // and is followed by a pause: at least GAP after a sentence, Q_GAP after a question, none
  // inside a sentence the voice reads without a break. `hold` keeps the picture going after the
  // words, `span` is the least time from the start of a line to the next (a run or a walk that
  // must finish first), and `beats` the least time between the starts of the line's spoken
  // chunks (the take is split at its pauses; silence is added, the voice is never stretched).
  // Without it the times come from the reading pace, as in the silent version.
  const GAP = 0.9,
    Q_GAP = 1.2;
  function build(def) {
    const voice = root.VOICE && root.VOICE[def.id];
    let t = def.lead ?? 0.8;
    const lines = def.lines.map((l, i) => {
      const o = typeof l === 'string' ? { text: l } : l;
      if (!voice) {
        const dur = Math.max(1.0, (words(o.text) * 60) / WPM + 0.08);
        const a = t;
        t = a + dur + (o.hold || 0) + (o.gap ?? 0.15);
        return { text: o.text, a, b: a + dur, end: a + dur + (o.hold || 0), n: words(o.text) };
      }
      const v = voice[i];
      // chunk starts and the silence added before each chunk
      const add = v.c.map(() => 0);
      if (o.beats) {
        if (o.beats.length !== v.c.length - 1)
          throw new Error(`${def.id}: "${o.text}" has ${v.c.length} spoken chunks`);
        let shift = 0;
        for (let k = 1; k < v.c.length; k++) {
          shift += Math.max(0, o.beats[k - 1] - (v.c[k][0] - v.c[k - 1][0]));
          add[k] = shift;
        }
      }
      const local = (x) => {
        let k = 0;
        while (k + 1 < v.c.length && x >= v.c[k + 1][0] - 1e-6) k++;
        return x + add[k];
      };
      const a = t,
        dur = v.b - v.a + add[add.length - 1],
        end = a + dur + (o.hold || 0);
      const joined = v.joined && /,$/.test(o.text);
      const pause = joined ? 0 : /\?$/.test(o.text) ? Q_GAP : GAP;
      t = Math.max(a + dur + Math.max(pause, (o.hold || 0) + (o.gap ?? 0.15)), a + (o.span || 0));
      if (joined) t = a + dur;
      const clips = v.c.map(([c0, c1], k) => ({
        at: a + c0 + add[k],
        from: v.a + c0,
        to: v.a + c1,
      }));
      if (joined) clips[0] = { at: a, from: v.a, to: v.b };
      return {
        text: o.text,
        a,
        b: a + dur,
        end,
        n: words(o.text),
        w: v.w.map((x) => a + local(x)),
        clips,
      };
    });
    const dur = Math.round((t + (def.tail ?? 1.5)) * 30) / 30;
    const said = (phrase, from = 0) => {
      for (let i = from; i < lines.length; i++) {
        const L = lines[i],
          k = L.text.indexOf(phrase);
        if (k >= 0) return word(i, words(L.text.slice(0, k)));
      }
      throw new Error(`${def.id}: no line says "${phrase}"`);
    };
    // when the k-th word (from 0) of line i is said
    const word = (i, k) => {
      const L = lines[i];
      return L.w ? L.w[Math.min(k, L.w.length - 1)] : L.a + ((L.b - L.a) * k) / L.n;
    };
    const lineOf = (phrase) => lines.findIndex((L) => L.text.includes(phrase));
    const line = (i) => lines[i];
    return { ...def, lines, dur, S: { said, word, lineOf, line, dur, lines } };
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
      const i = s.lines.findIndex(
        (l) => t >= l.a && t < l.end + (l === s.lines.at(-1) ? 1.2 : 0.25),
      );
      if (i < 0) return '';
      const next = s.lines[i + 1];
      return next && t >= next.a ? next.text : s.lines[i].text;
    },
  };
  root.K = { ease, clamp, prog, lerp, mix, pop, fade, words, WPM };
  root.Lesson = Lesson;
})(typeof window !== 'undefined' ? window : globalThis);
