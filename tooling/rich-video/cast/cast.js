/* Cast: draws any cast member in any pose. Cast.draw(name, pose) -> SVG string, feet at (0, 0).
 * Cast.pose(name, overrides) builds a pose from the library; Cast.run(phase), Cast.walk(phase)
 * give the cycles; Cast.talk(t) gives the mouth shape while speaking. See README.md. */
/* global window */
(function () {
  'use strict';
  const R = window.CastRig,
    Hd = window.CastHead,
    L = window.CastLibrary,
    P = window.CastProps;
  const defs = {};
  // 'natural' (the default for new videos): walks and runs with planted feet, hands that reach
  // what they hold. 'classic': the stiff cycles of the first approved pilots, drawn as before.
  let mode = 'natural';

  // Where the shoulders and hips of a character sit in a pose (feet at 0, 0).
  function joints(def, pose) {
    const turn = Math.abs(pose.turn || 0),
      F = R.frame(def, pose),
      B = def.body,
      side = turn >= 60 && turn <= 120;
    const w = Math.abs(Math.cos(R.rad(turn)));
    const sx = (B.shoulders / 2 - B.arm * 0.45) * (0.25 + 0.75 * w);
    const hx = B.hips * 0.22 * (0.3 + 0.7 * w);
    return {
      F,
      shL: [-sx - (side ? 4 : 0), F.shoulderY + 10],
      shR: [sx, F.shoulderY + 10],
      hipL: [-hx - (side ? 3 : 0), F.hipY],
      hipR: [hx, F.hipY],
    };
  }

  function draw(name, p) {
    const def = typeof name === 'string' ? defs[name] : name;
    if (!def) throw new Error(`Cast: no character "${name}"`);
    let pose = { turn: 0, blink: 0, ...p };
    if (mode === 'natural' && window.CastMotion) pose = window.CastMotion.resolve(def, pose);
    const turn = Math.abs(pose.turn),
      flip = pose.turn < 0;
    const face = typeof pose.face === 'string' ? L.faces[pose.face] : pose.face || L.faces.happy;
    const B = def.body,
      side = turn >= 60 && turn <= 120,
      back = turn > 140;
    const { F, shL, shR, hipL, hipR } = joints(def, pose);
    const arms = pose.arms || L.poses.stand.arms,
      legs = pose.legs || L.poses.stand.legs;
    const legsSvg = R.leg(def, hipL, legs.L, side, side) + R.leg(def, hipR, legs.R, false, side);
    const armL = R.arm(def, shL, arms.L, side || back, pose),
      armR = R.arm(def, shR, arms.R, false, pose);
    const neck = [0, F.shoulderY - B.neck * 0.5];
    const tilt = `rotate(${R.f(pose.headTilt || 0)} ${R.f(neck[0])} ${R.f(neck[1])})`;
    const headSvg = `<g transform="${tilt}">${Hd.head(def, F.headC, turn, face, pose.blink, pose.mouth, pose.open, pose)}</g>`;
    const hairBack = def.hair && (def.hair.long || def.hair.ponytail || def.hair.bun) && !def.hijab;
    const backSvg = hairBack
      ? `<g transform="${tilt}">${window.CastHair.back(def, F.headC[0], F.headC[1], turn, pose)}</g>`
      : '';
    const skirtSvg = R.skirt(def, F, hipL, hipR, legs, turn, pose);
    const card =
      (pose.card ? P.chest(def, F, pose.card, turn) : '') + (pose.hold ? P.held(pose.hold) : '');
    const desk = pose.desk ? P.desk(def, { side, ...(pose.desk.width ? pose.desk : {}) }) : '';
    let torsoSvg = R.torso(def, F, turn);
    if (flip && def.outfit.top.number)
      torsoSvg = torsoSvg.replace(
        /<text x="([-\d.]+)"/,
        (m, x) => `<text transform="scale(-1,1)" x="${-Number(x)}"`,
      );
    const upper = side
      ? backSvg + armL + torsoSvg + headSvg + card + desk + armR
      : back
        ? armL + armR + torsoSvg + headSvg + backSvg
        : backSvg +
          torsoSvg +
          (pose.armsBehind ? armL + armR + headSvg : headSvg + card + desk + armL + armR);
    const lean = `rotate(${R.f(pose.lean || 0)} 0 ${R.f(F.hipY)})`;
    const shadow = pose.noShadow
      ? ''
      : `<ellipse cx="0" cy="2" rx="${R.f(B.shoulders * 0.75)}" ry="9" fill="#0A1A30" opacity="0.16"/>`;
    const sq = pose.squash || 0;
    return `${shadow}<g transform="${flip ? 'scale(-1,1) ' : ''}scale(${R.f(1 + sq)},${R.f(1 - sq)})">${legsSvg}<g transform="${lean}">${skirtSvg}${upper}</g></g>`;
  }

  // A character without its own body lengths gets Omar's proportions, scaled to its height
  // (legs and body) and build (widths). Omar keeps his own numbers.
  const BASE = {
    foot: 8,
    shin: 46,
    thigh: 44,
    torso: 70,
    neck: 6,
    neckW: 18,
    shoulders: 74,
    hips: 58,
    upperArm: 42,
    foreArm: 38,
    hand: 10,
    arm: 16,
    leg: 18,
  };
  function derive(def) {
    if (def.body) return def;
    const k = (def.height - BASE.neck - 1.88 * def.head.ry) / 168,
      w = def.build ?? 1;
    const body = {};
    for (const [key, v] of Object.entries(BASE))
      body[key] = ['neckW', 'shoulders', 'hips', 'arm', 'leg', 'hand'].includes(key)
        ? v * w * (0.5 + 0.5 * k)
        : v * k;
    body.neck = BASE.neck;
    return { ...def, body };
  }

  const pose = (name, over = {}) => ({ ...L.poses[name], ...over });
  const order = [];
  window.Cast = {
    define: (d) => {
      const def = derive(d);
      defs[def.id] = def;
      if (!order.includes(def.id)) order.push(def.id);
      return def;
    },
    ids: () => order.slice(),
    mode: (m) => {
      if (m) mode = m;
      return mode;
    },
    joints: (id, p = {}) => joints(typeof id === 'string' ? defs[id] : id, { turn: 0, ...p }),
    frame: (id, p = {}) => R.frame(defs[id], { turn: 0, ...p }),
    chair: (id, turn = 0) => P.chair(defs[id], turn),
    desk: (id, o = {}) => P.desk(defs[id], o),
    idle: L.idle,
    get: (id) => defs[id],
    draw,
    pose,
    faces: L.faces,
    poses: L.poses,
    // the cycles: classic in classic mode; in natural mode a marker that draw() turns into a
    // stride with planted feet for the character being drawn (see motion.js)
    run: (ph) => (mode === 'classic' ? L.run(ph) : { turn: 90, gait: { kind: 'run', phase: ph } }),
    walk: (ph) =>
      mode === 'classic' ? L.walk(ph) : { turn: 90, gait: { kind: 'walk', phase: ph } },
    classic: { run: L.run, walk: L.walk },
    talk: L.talk,
    blink: L.blink,
  };
})();
