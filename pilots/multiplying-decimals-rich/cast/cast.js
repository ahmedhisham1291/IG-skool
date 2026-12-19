/* Cast: draws any cast member in any pose. Cast.draw(name, pose) -> SVG string, feet at (0, 0).
 * Cast.pose(name, overrides) builds a pose from the library; Cast.run(phase), Cast.walk(phase)
 * give the cycles; Cast.talk(t) gives the mouth shape while speaking. See README.md. */
/* global window */
(function () {
  'use strict';
  const R = window.CastRig,
    Hd = window.CastHead,
    L = window.CastLibrary;
  const defs = {};

  function draw(name, p) {
    const def = typeof name === 'string' ? defs[name] : name;
    const pose = { turn: 0, blink: 0, ...p };
    const turn = Math.abs(pose.turn),
      flip = pose.turn < 0;
    const face = typeof pose.face === 'string' ? L.faces[pose.face] : pose.face || L.faces.happy;
    const F = R.frame(def, pose);
    const B = def.body,
      side = turn >= 60 && turn <= 120,
      back = turn > 140;
    const w = Math.abs(Math.cos(R.rad(turn)));
    const sx = (B.shoulders / 2 - B.arm * 0.45) * (0.25 + 0.75 * w);
    const shL = [-sx - (side ? 4 : 0), F.shoulderY + 10],
      shR = [sx, F.shoulderY + 10];
    const hx = B.hips * 0.22 * (0.3 + 0.7 * w);
    const hipL = [-hx - (side ? 3 : 0), F.hipY],
      hipR = [hx, F.hipY];
    const arms = pose.arms || L.poses.stand.arms,
      legs = pose.legs || L.poses.stand.legs;
    const legsSvg = R.leg(def, hipL, legs.L, side, side) + R.leg(def, hipR, legs.R, false, side);
    const armL = R.arm(def, shL, arms.L, side || back, pose),
      armR = R.arm(def, shR, arms.R, false, pose);
    const neck = [0, F.shoulderY - B.neck * 0.5];
    const headSvg = `<g transform="rotate(${R.f(pose.headTilt || 0)} ${R.f(neck[0])} ${R.f(neck[1])})">${Hd.head(def, F.headC, turn, face, pose.blink, pose.mouth, pose.open)}</g>`;
    let torsoSvg = R.torso(def, F, turn);
    if (flip && def.outfit.top.number)
      torsoSvg = torsoSvg.replace(
        /<text x="([-\d.]+)"/,
        (m, x) => `<text transform="scale(-1,1)" x="${-Number(x)}"`,
      );
    const upper = side
      ? armL + torsoSvg + headSvg + armR
      : back
        ? armL + armR + torsoSvg + headSvg
        : torsoSvg + (pose.armsBehind ? armL + armR + headSvg : headSvg + armL + armR);
    const lean = `rotate(${R.f(pose.lean || 0)} 0 ${R.f(F.hipY)})`;
    const shadow = pose.noShadow
      ? ''
      : `<ellipse cx="0" cy="2" rx="${R.f(B.shoulders * 0.75)}" ry="9" fill="#0A1A30" opacity="0.16"/>`;
    const sq = pose.squash || 0;
    return `${shadow}<g transform="${flip ? 'scale(-1,1) ' : ''}scale(${R.f(1 + sq)},${R.f(1 - sq)})">${legsSvg}<g transform="${lean}">${upper}</g></g>`;
  }

  const pose = (name, over = {}) => ({ ...L.poses[name], ...over });
  window.Cast = {
    define: (def) => {
      defs[def.id] = def;
      return def;
    },
    get: (id) => defs[id],
    draw,
    pose,
    faces: L.faces,
    poses: L.poses,
    run: L.run,
    walk: L.walk,
    talk: L.talk,
    blink: L.blink,
  };
})();
