// Core of the lesson "Choosing a chart: change, links and groups" (rich look, Year 8 tone): easing, the scene list and the
// clock. Every time in a scene comes from the recorded voice (lib/voice.js, the take's own word
// times): S.said('phrase') is when the voice starts the phrase, S.end('phrase') when it ends it,
// so the picture follows the voice. The captions are the voice's words, chunk by chunk.
(function (root) {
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
  // 0 before a, then a calm ease to 1 over d seconds (no overshoot or bounce: the Year 8 look).
  const pop = (t, a, d = 0.45) => (t < a ? 0 : ease.out(prog(t, a, d)));
  const fade = (t, a, d = 0.5) => ease.out(prog(t, a, d));
  const norm = (w) => w.toLowerCase().replace(/[^a-z0-9'-]/g, '');

  function build(def) {
    const V = root.VOICE && root.VOICE[def.id];
    if (!V) throw new Error(`${def.id}: no voice`);
    const words = V.words.map(([a, b, w]) => ({ a, b, w: norm(w) }));
    // The first place, at or after `from` seconds, where the voice says the phrase.
    const find = (phrase, from = 0) => {
      const p = phrase.split(/\s+/).map(norm);
      for (let i = 0; i < words.length; i++) {
        if (words[i].a < from) continue;
        if (p.every((w, k) => words[i + k] && words[i + k].w === w)) return [i, i + p.length - 1];
      }
      throw new Error(`${def.id}: the voice never says "${phrase}"`);
    };
    const S = {
      dur: V.dur,
      said: (phrase, from) => words[find(phrase, from)[0]].a,
      end: (phrase, from) => words[find(phrase, from)[1]].b,
    };
    return { ...def, dur: V.dur, caps: V.caps, S };
  }

  const scenes = [];
  const Lesson = {
    add: (def) => scenes.push(build(def)),
    scenes,
    durations: () => scenes.map((s) => s.dur),
    total: () => scenes.reduce((a, s) => a + s.dur, 0),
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
      const c = s.caps.find(([a, b]) => t >= a && t < b);
      return c ? c[2] : '';
    },
  };
  root.K = { ease, clamp, prog, lerp, mix, pop, fade };
  root.Lesson = Lesson;
})(typeof window !== 'undefined' ? window : globalThis);
