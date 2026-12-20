/* Cast rig, natural motion (the default for new videos; Cast.mode('classic') turns it off).
 *
 * - Limbs are solved in the character's own 3-D frame (forward, up, sideways) and projected to
 *   the screen for any turn, so a knee or an elbow that comes toward the viewer is drawn shorter.
 * - Walk and run: each foot is planted on the ground during its stance and swings forward with
 *   knee lift; the hips bounce, the body leans, the arms swing with bent elbows. Move a walking
 *   kid Cast.stride(id, kind) * scale screen units per cycle (2 pi of phase) and the feet do not
 *   slide.
 * - Holding: pose.card (both hands on an answer card) and pose.hold ({ item, fwd, up, size }) put
 *   the hands on the object with the elbows in; pose.reach ({ L, R: [fwd, up, side] }) puts a
 *   hand on any point (feet at 0, up is negative y).
 * - Cast.track(id, t, spec) moves a kid from one place to another with anticipation before the
 *   start and a settle after the stop. Cast.mix(p, q, k) blends two poses. */
/* global window */
(function () {
  'use strict';
  const deg = (r) => (r * 180) / Math.PI,
    rad = (d) => (d * Math.PI) / 180;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]],
    add = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]],
    mul = (p, k) => [p[0] * k, p[1] * k, p[2] * k],
    len = (p) => Math.hypot(p[0], p[1], p[2]),
    dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];

  // Local frame: [fwd, y, side] with y down (screen), side toward screen-right when facing the
  // viewer. Screen x of a local vector for a turn T: fwd * sin T + side * cos T.
  function toLimb(v, T) {
    const sx = v[0] * Math.sin(rad(T)) + v[2] * Math.cos(rad(T));
    const l3 = len(v) || 1;
    return { ang: deg(Math.atan2(sx, v[1])), k: Math.hypot(sx, v[1]) / l3 };
  }

  // Two-bone IK in 3-D: root, target, bone lengths, a pole the joint points toward.
  function ik(root, target, l1, l2, pole) {
    let d = sub(target, root),
      D = len(d);
    const Dmax = (l1 + l2) * 0.998,
      Dmin = Math.abs(l1 - l2) + 0.5;
    if (D > Dmax) {
      d = mul(d, Dmax / D);
      D = Dmax;
    }
    if (D < Dmin) {
      d = mul(d, Dmin / (D || 1));
      D = Dmin;
    }
    const n = mul(d, 1 / D),
      a = (l1 * l1 - l2 * l2 + D * D) / (2 * D),
      r = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    let p = sub(pole, mul(n, dot(pole, n)));
    p = mul(p, 1 / (len(p) || 1));
    const joint = add(add(root, mul(n, a)), mul(p, r));
    return { j: sub(joint, root), e: sub(add(root, d), joint) };
  }
  // A limb { a, b, k, kb } for the rig, from IK in the local frame and a turn.
  function limb(root, target, l1, l2, pole, T, hand) {
    const { j, e } = ik(root, target, l1, l2, pole);
    const A = toLimb(j, T),
      Bv = toLimb(e, T);
    return { a: A.ang, b: Bv.ang, k: A.k, kb: Bv.k, hand };
  }

  // ----- walk and run ------------------------------------------------------------------------
  const GAITS = {
    walk: { duty: 0.6, L: 1.2, h: 0.13, hip: 0.955, bob: 0.022, lean: 3, arm: 22, elbow: 24 },
    run: { duty: 0.33, L: 2.7, h: 0.42, hip: 0.9, bob: 0.05, lean: 11, arm: 46, elbow: 92 },
  };
  const stride = (def, kind) => GAITS[kind].L * (def.body.thigh + def.body.shin);
  const ease = (x) => x * x * (3 - 2 * x);

  // Foot position relative to the hip for a foot at cycle fraction u (0 = it lands).
  function foot(G, u, Lg) {
    const half = (G.L * Lg * G.duty) / 2;
    if (u < G.duty) return [half * (1 - (2 * u) / G.duty), 0];
    const s = (u - G.duty) / (1 - G.duty);
    const lift = G.h * Lg * Math.sin(Math.PI * s ** (G.duty < 0.5 ? 0.6 : 0.8));
    return [half * (-1 + 2 * ease(s)), -lift];
  }

  function gait(def, kind, phase, T) {
    const G = GAITS[kind],
      B = def.body,
      Lg = B.thigh + B.shin;
    const u = (((phase / (2 * Math.PI)) % 1) + 1) % 1;
    const w = 2 * (phase - Math.PI * G.duty);
    const bob = (kind === 'run' ? 1 : -1) * G.bob * Lg * Math.cos(w);
    const hipY = -(B.foot + G.hip * Lg) + bob;
    const ground = -B.foot;
    const legs = {},
      arms = {},
      fwdOf = {};
    for (const [side, du] of [
      ['R', 0],
      ['L', 0.5],
    ]) {
      const uu = (u + du) % 1,
        [fx, fy] = foot(G, uu, Lg);
      fwdOf[side] = fx / ((G.L * Lg * G.duty) / 2);
      const lat = (side === 'L' ? -1 : 1) * B.hips * 0.22;
      legs[side] = limb([0, hipY, lat], [fx, ground + fy, lat], B.thigh, B.shin, [1, 0.2, 0], T);
    }
    // the arms swing against the legs; the elbows bend forward
    for (const side of ['L', 'R']) {
      const other = side === 'L' ? 'R' : 'L',
        a = G.arm * fwdOf[other];
      const up = [Math.sin(rad(a)), Math.cos(rad(a)), 0],
        fa = a + G.elbow + (kind === 'run' ? 10 * fwdOf[other] : 8);
      const fv = [Math.sin(rad(fa)), Math.cos(rad(fa)), 0];
      const A = toLimb(up, T),
        F2 = toLimb(fv, T);
      arms[side] = { a: A.ang, b: F2.ang, k: A.k, kb: F2.k, hand: 'fist' };
    }
    const base = -(B.foot + B.shin + B.thigh);
    return {
      legs,
      arms,
      bob: hipY - base,
      lean: G.lean,
      headTilt: -G.lean * 0.5,
      squash: kind === 'run' ? 0.03 * Math.max(0, Math.cos(w)) : 0,
      hairSwing: Math.sin(2 * Math.PI * u * 2),
      hemSwing: Math.sin(2 * Math.PI * u),
    };
  }

  // ----- hands on things -------------------------------------------------------------------
  // Shoulder of a side in the local frame, in the lean-free torso frame.
  function shoulder(def, pose, side) {
    const J = window.Cast.joints(def, pose),
      B = def.body;
    const lat = (side === 'L' ? -1 : 1) * (B.shoulders / 2 - B.arm * 0.45);
    return [0, J.F.shoulderY + 10, lat];
  }
  // A world point (feet at 0) into the torso frame, which the lean rotates about the hip.
  function unlean(def, pose, p) {
    const lean = rad(pose.lean || 0);
    if (!lean) return p;
    const hy = window.Cast.joints(def, pose).F.hipY,
      x = p[0],
      y = p[1] - hy;
    return [
      x * Math.cos(lean) + y * Math.sin(lean),
      -x * Math.sin(lean) + y * Math.cos(lean) + hy,
      p[2],
    ];
  }
  function reachArm(def, pose, side, target, hand) {
    const B = def.body,
      out = side === 'L' ? -1 : 1;
    return limb(
      shoulder(def, pose, side),
      unlean(def, pose, target),
      B.upperArm,
      B.foreArm + B.hand * 0.7,
      [-0.6, 0.8, out * 0.35],
      Math.abs(pose.turn || 0),
      hand,
    );
  }

  function resolve(def, p) {
    let pose = p;
    if (pose.gait) {
      const { gait: g, ...rest } = pose;
      pose = { ...rest, ...gait(def, g.kind, g.phase, Math.abs(rest.turn ?? 90)) };
      if (p.arms) pose.arms = p.arms;
    }
    const B = def.body,
      T = Math.abs(pose.turn || 0);
    if (pose.squat) {
      // knees bend and the hips drop, the feet stay where they are
      const Lg = B.thigh + B.shin,
        drop = pose.squat * 0.5 * Lg,
        hipY = -(B.foot + B.shin + B.thigh) + drop,
        legs = {};
      for (const [side, fx] of [
        ['L', -8],
        ['R', 10],
      ]) {
        const lat = (side === 'L' ? -1 : 1) * B.hips * 0.22;
        legs[side] = limb([0, hipY, lat], [fx, -B.foot, lat], B.thigh, B.shin, [1, -0.1, 0], T);
      }
      pose = { ...pose, legs, bob: drop, crouch: 0 };
    }
    if (pose.card && !pose.armsFree) {
      const J = window.Cast.joints(def, pose),
        w = B.shoulders * 1.18,
        y = J.F.shoulderY + B.torso * 0.5 + w * 0.2;
      const arms = {};
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        // the card's lower corners, in front of the chest
        const lat = s * w * 0.4;
        arms[side] = reachArm(
          def,
          pose,
          side,
          [B.shoulders * 0.32 * (T > 20 ? 1 : 0.4), y, lat],
          'fist',
        );
      }
      pose = { ...pose, arms };
    }
    if (pose.hold) {
      const h = pose.hold,
        size = h.size || 1,
        hw = 27 * size;
      const c = [
        h.fwd ?? B.shoulders * 0.45,
        h.up ?? -(B.foot + B.shin + B.thigh + B.torso * 0.45),
        0,
      ];
      const arms = {};
      for (const side of ['L', 'R'])
        arms[side] = reachArm(def, pose, side, [c[0], c[1], (side === 'L' ? -1 : 1) * hw], 'open');
      // the object itself, drawn in the torso frame like the arms
      const tc = unlean(def, pose, c);
      const sx = tc[0] * Math.sin(rad(T));
      pose = { ...pose, arms, hold: { ...h, x: sx, y: tc[1] } };
    }
    if (pose.reach) {
      const arms = { ...(pose.arms || window.CastLibrary.poses.stand.arms) };
      for (const side of ['L', 'R'])
        if (pose.reach[side]) arms[side] = reachArm(def, pose, side, pose.reach[side], 'open');
      pose = { ...pose, arms };
    }
    return pose;
  }

  // ----- blending, starts and stops ----------------------------------------------------------
  const lerp = (a, b, k) => a + (b - a) * k;
  const mixLimb = (a, b, k) => ({
    a: lerp(a.a, b.a, k),
    b: lerp(a.b, b.b, k),
    k: lerp(a.k ?? 1, b.k ?? 1, k),
    kb: lerp(a.kb ?? 1, b.kb ?? 1, k),
    hand: k < 0.5 ? a.hand : b.hand,
  });
  // Blend two poses of one character (gait markers are resolved first).
  function mix(def, p, q, k) {
    if (k <= 0) return p;
    if (k >= 1) return q;
    const P = resolve(def, p),
      Q = resolve(def, q),
      S = window.CastLibrary.poses.stand;
    const num = (n) => lerp(P[n] || 0, Q[n] || 0, k);
    const A = P.arms || S.arms,
      Bm = Q.arms || S.arms,
      La = P.legs || S.legs,
      Lb = Q.legs || S.legs;
    return {
      ...(k < 0.5 ? P : Q),
      turn: num('turn'),
      bob: num('bob'),
      lean: num('lean'),
      crouch: num('crouch'),
      headTilt: num('headTilt'),
      squash: num('squash'),
      arms: { L: mixLimb(A.L, Bm.L, k), R: mixLimb(A.R, Bm.R, k) },
      legs: { L: mixLimb(La.L, Lb.L, k), R: mixLimb(La.R, Lb.R, k) },
    };
  }

  // Move from x0 to x1 (screen units at scale `scale`) starting at t0: a small crouch and lean
  // back before the start, speed that ramps up and down, the phase tied to the distance (planted
  // feet), and a lean forward that settles after the stop. Returns { x, pose, moving }.
  function track(def, t, spec) {
    const { kind = 'walk', t0, x0, x1, speed, scale = 1, end = {} } = spec;
    const L = stride(def, kind) * scale,
      D = Math.abs(x1 - x0),
      dir = Math.sign(x1 - x0) || 1,
      ta = kind === 'run' ? 0.35 : 0.25;
    const cruise = Math.max(0, D / speed - ta),
      T1 = t0 + cruise + ta * 2;
    const stand = { ...window.CastLibrary.poses.stand, face: 'happy', ...end };
    const dist = (tt) => {
      const u = tt - t0;
      if (u <= 0) return 0;
      if (u < ta) return (speed * u * u) / (2 * ta);
      if (u < ta + cruise) return (speed * ta) / 2 + speed * (u - ta);
      const v = Math.min(u - ta - cruise, ta);
      return (speed * ta) / 2 + speed * cruise + speed * v - (speed * v * v) / (2 * ta);
    };
    const turn = 90 * dir;
    if (t < t0 - 0.22) return { x: x0, pose: stand, moving: false };
    if (t < t0) {
      const a = Math.sin((clamp((t - (t0 - 0.22)) / 0.22) * Math.PI) / 2);
      return {
        x: x0,
        pose: { ...stand, crouch: 0.16 * a, lean: -6 * a, turn: turn * a },
        moving: false,
      };
    }
    const d = Math.min(dist(t), D),
      ph = (d / L) * 2 * Math.PI;
    const g = { turn, gait: { kind, phase: ph }, face: stand.face };
    if (t < T1) {
      const start = clamp((t - t0) / 0.18);
      const p = start < 1 ? mix(def, { ...stand, crouch: 0.16, lean: -6, turn }, g, start) : g;
      return { x: x0 + dir * d, pose: p, moving: true };
    }
    const u = clamp((t - T1) / 0.5);
    const settle = mix(
      def,
      g,
      { ...stand, turn: lerp(turn, end.turn ?? turn, u) },
      Math.sin((u * Math.PI) / 2),
    );
    return {
      x: x1,
      pose: {
        ...settle,
        lean: (settle.lean || 0) + 7 * Math.sin(Math.PI * u) * (1 - u),
        squash: -0.02 * Math.sin(Math.PI * u),
      },
      moving: false,
    };
  }

  window.CastMotion = { resolve, gait, stride, mix, track, ik };
  const C = window.Cast;
  C.stride = (id, kind) => stride(C.get(id), kind);
  C.mix = (id, p, q, k) => mix(C.get(id), p, q, k);
  C.track = (id, t, spec) => track(C.get(id), t, spec);
  C.resolve = (id, p) => resolve(C.get(id), p);
})();
