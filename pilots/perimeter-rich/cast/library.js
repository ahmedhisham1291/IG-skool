/* Cast library: the named expressions, poses and cycles every cast member shares.
 * Limb angles are absolute screen angles in degrees: 0 points straight down, 90 points to +x
 * (screen right), 180 points up. `a` is the upper arm or thigh, `b` the forearm or shin. */
/* global window */
(function () {
  'use strict';
  const brows = (l, lt, r, rt) => ({ L: [l, lt], R: [r, rt] });
  const faces = {
    happy: { eyes: 'open', mouth: 'smile', brows: brows(2, 0, 2, 0) },
    explaining: { eyes: 'open', mouth: 'open', brows: brows(0, 0, 7, -4), look: [0.25, 0] },
    thinking: { eyes: 'open', mouth: 'smirk', brows: brows(-2, 0, 8, 6), look: [0.6, -0.7] },
    surprised: { eyes: 'wide', mouth: 'O', brows: brows(11, 0, 11, 0) },
    confused: { eyes: 'open', mouth: 'wavy', brows: brows(-3, -8, 9, 10), look: [-0.3, 0] },
    oops: { eyes: 'squint', mouth: 'grimace', brows: brows(6, 14, 6, 14), sweat: true },
    proud: { eyes: 'happy', mouth: 'smile', brows: brows(5, 0, 5, 0), blush: true },
    laughing: { eyes: 'happy', mouth: 'laugh', brows: brows(6, 0, 6, 0), blush: true },
    tired: { eyes: 'half', mouth: 'pant', brows: brows(2, 10, 2, 10), sweat: true },
    deadpan: { eyes: 'half', mouth: 'flat', brows: brows(0, 0, 9, 0), look: [0, 0.1] },
    listening: { eyes: 'open', mouth: 'rest', brows: brows(3, 0, 3, 0) },
  };
  const limb = (a, b, hand) => ({ a, b, hand });
  const stance = { L: limb(-4, 0), R: limb(4, 0) };
  const rest = { L: limb(-12, -6, 'fist'), R: limb(12, 6, 'fist') };
  const poses = {
    stand: { arms: rest, legs: stance },
    point: { arms: { L: rest.L, R: limb(100, 112, 'point') }, legs: stance },
    pointUp: { arms: { L: rest.L, R: limb(130, 150, 'point') }, legs: stance },
    pointer: {
      arms: { L: rest.L, R: limb(70, 118, 'pointer') },
      legs: stance,
      props: { pointer: 150 },
    },
    count: { arms: { L: rest.L, R: limb(22, 168, 'count3') }, legs: stance },
    shrug: {
      arms: { L: limb(-38, -112, 'open'), R: limb(38, 112, 'open') },
      legs: stance,
      headTilt: 8,
    },
    thumbsUp: { arms: { L: rest.L, R: limb(30, 165, 'thumb') }, legs: stance },
    write: { turn: 35, arms: { L: rest.L, R: limb(112, 138, 'pen') }, legs: stance },
    armsFolded: {
      arms: { L: limb(-14, 78, 'fist'), R: limb(14, -78, 'fist') },
      legs: { L: limb(-6, -2), R: limb(6, 2) },
    },
    present: { arms: { L: rest.L, R: limb(52, 78, 'open') }, legs: stance },
    celebrate: {
      arms: { L: limb(-148, -168, 'fist'), R: limb(148, 168, 'fist') },
      legs: { L: limb(-10, -6), R: limb(10, 6) },
    },
    wave: { arms: { L: rest.L, R: limb(140, 172, 'open') }, legs: stance },
    think: {
      arms: { L: limb(-8, 72, 'fist'), R: limb(-58, -172, 'fist') },
      legs: stance,
      headTilt: -6,
    },
    outOfBreath: {
      crouch: 0.6,
      arms: { L: limb(-14, 10, 'open'), R: limb(14, -10, 'open') },
      legs: { L: limb(-32, 12), R: limb(32, -12) },
    },
    holdPen: { arms: { L: rest.L, R: limb(36, 150, 'pen') }, legs: stance },
  };
  // Side-view cycles (turn 90): phase in radians; one stride is 2 pi.
  function cycle(ph, A) {
    const leg = (p) => {
      const a = A.thigh * Math.sin(p);
      return limb(a, a - (A.knee0 + A.knee * Math.max(0, Math.cos(p)) ** 1.3));
    };
    const arm = (p) => {
      const a = -A.arm * Math.sin(p);
      return limb(a, a + A.elbow, 'fist');
    };
    return {
      turn: 90,
      legs: { L: leg(ph + Math.PI), R: leg(ph) },
      arms: { L: arm(ph + Math.PI), R: arm(ph) },
      bob: -Math.abs(Math.sin(ph)) * A.bob,
      lean: A.lean,
      squash: A.squash * Math.cos(2 * ph),
    };
  }
  const run = (ph) =>
    cycle(ph, {
      thigh: 42,
      knee0: 14,
      knee: 88,
      arm: 48,
      elbow: 88,
      bob: 11,
      lean: 11,
      squash: 0.035,
    });
  const walk = (ph) =>
    cycle(ph, { thigh: 24, knee0: 4, knee: 34, arm: 22, elbow: 18, bob: 4, lean: 2, squash: 0 });
  // Talking: a mouth shape for time t while a line is spoken (about 9 shapes a second).
  const VIS = ['A', 'E', 'M', 'O', 'A', 'rest', 'E', 'A', 'O', 'M'];
  const talk = (t, seed = 0) => VIS[Math.abs(Math.floor(t * 9) * 7 + seed * 3) % VIS.length];
  // Blink: 0 open .. 1 closed; a blink of 0.16 s every `every` seconds.
  const blink = (t, every = 3.4, offset = 0) => {
    const u = ((t + offset) % every) / every,
      w = 0.16 / every;
    return u > 1 - w ? Math.sin(((u - (1 - w)) / w) * Math.PI) : 0;
  };
  window.CastLibrary = { faces, poses, run, walk, talk, blink };
})();
