// Sample B, frame by frame: the robot's clips are mixed by hand from the time, so every frame is
// a pure function of t (no real-time clock), like the lesson renderer.
import * as S from './scene.js';

const { THREE, V } = S;
const { ease, prog, clamp, L } = TL;
const tEnd = TL.sides[3].t + TL.sides[3].dur;
const mix = (a, b, k) => a.clone().lerp(b, k);
const lerpAngle = (a, b, k) => {
  let d = ((b - a + Math.PI) % (2 * Math.PI)) - Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return a + d * k;
};
const yawOf = (dx, dz) => Math.atan2(dx, -dz); // world direction (x, z) to a yaw for the model (+z forward)
const YAW_CAM = Math.atan2(5.5, 11);

function camera(t, r) {
  const c0 = { pos: V(5.5, 3.0, -11), tgt: V(0.8, 2.0, 0) };
  const wide = {
    pos: V(25 + 0.12 * (r.x - 25), 16, -41 + 0.1 * (r.z - 15)),
    tgt: V(25 + 0.12 * (r.x - 25), 4.5, 14),
  };
  const end = { pos: V(7, 3.6, -11.5), tgt: V(2.6, 1.4, 0.5) };
  const k1 = ease.io(prog(t, 2.6, 2.4)),
    k2 = ease.io(prog(t, TL.tJoke - 0.4, 1.6));
  S.camera.position.copy(mix(mix(c0.pos, wide.pos, k1), end.pos, k2));
  S.camera.lookAt(mix(mix(c0.tgt, wide.tgt, k1), end.tgt, k2));
}

// Clip weights and times for time t.
function pose(t) {
  const A = S.actions,
    dur = (n) => A[n].getClip().duration;
  const loop = (n, x) => ((x % dur(n)) + dur(n)) % dur(n);
  const once = (n, x) => clamp(x, 0, dur(n) - 0.001);
  const run = clamp((t - 3.4) / 0.5) * (1 - clamp((t - tEnd) / 0.35));
  const jump =
    t >= TL.tTotal && t < TL.tTotal + dur('Jump')
      ? Math.sin(Math.PI * prog(t, TL.tTotal, dur('Jump')))
      : 0;
  const flop = clamp((t - (TL.tJoke + 2.8)) / 0.3);
  const wave = t < 3.9 ? 1 - clamp((t - 3.4) / 0.5) : 0;
  const w = {
    Wave: wave * (1 - flop),
    Running: run,
    Jump: jump * (1 - flop),
    Death: flop,
  };
  w.Idle = Math.max(0, 1 - w.Wave - w.Running - w.Jump - w.Death);
  const times = {
    Wave: loop('Wave', t),
    Running: loop('Running', (t - 3.4) * 1.7),
    Jump: once('Jump', t - TL.tTotal),
    Death: once('Death', (t - TL.tJoke - 2.8) * 1.1),
    Idle: loop('Idle', t * (t > tEnd && t < TL.tJoke ? 2.2 : 1)),
  };
  for (const [n, a] of Object.entries(A)) {
    a.enabled = true;
    a.play();
    a.setEffectiveWeight(w[n] || 0);
    a.time = times[n] ?? 0;
  }
  S.mixer.update(0);
  if (S.head) {
    const d = S.head.morphTargetDictionary,
      m = S.head.morphTargetInfluences;
    const surprised = t >= TL.tJoke && t < TL.tJoke + 3.2 ? ease.out(prog(t, TL.tJoke, 0.3)) : 0;
    m[d.Surprised] = surprised;
    m[d.Sad] = t >= TL.tJoke + 2.8 ? 0.8 : 0;
    m[d.Angry] = 0;
  }
}

function place(t, r) {
  S.robot.position.copy(V(r.x, 0, r.z));
  const dirs = TL.sides.map((_, i) => {
    const a = TL.corners[i],
      b = TL.corners[(i + 1) % 4];
    return yawOf(b.x - a.x, b.z - a.z);
  });
  let yaw;
  if (t < 3.4) yaw = YAW_CAM;
  else if (t < TL.sides[0].t) yaw = lerpAngle(YAW_CAM, dirs[0], ease.io(prog(t, 3.4, 0.5)));
  else if (t >= tEnd) yaw = lerpAngle(dirs[3], YAW_CAM, ease.io(prog(t, tEnd, 0.6)));
  else {
    const i = r.side;
    yaw = r.moving
      ? dirs[i]
      : lerpAngle(dirs[(i + 3) % 4], dirs[i], ease.io(prog(t, TL.sides[i].t - 0.4, 0.4)));
  }
  S.robot.rotation.y = yaw;
}

function numbers(t, r) {
  S.trailGeo.setDrawRange(0, Math.floor(r.run / 0.25) * 6);
  const fadeOut = 1 - ease.io(prog(t, TL.tJoke - 0.4, 0.6));
  TL.sides.forEach((s, i) => {
    const k = t < s.t + s.dur ? 0 : ease.back(prog(t, s.t + s.dur, 0.5)) * fadeOut;
    const l = S.sideLabels[i];
    l.visible = k > 0.001;
    l.scale.set(l.userData.w * k, (l.userData.w * k * 224) / 512, 1);
  });
  let y = 0;
  TL.sides.forEach((s, i) => {
    const h = s.len * S.PER_M * prog(t, s.t, s.dur);
    const m = S.tower[i];
    m.visible = h > 0.001;
    m.scale.y = Math.max(h, 0.001);
    m.position.copy(V(S.towerX, y + h / 2, S.towerZ));
    y += h;
  });
  const k = t < TL.tTotal ? 0 : ease.back(prog(t, TL.tTotal, 0.6)) * fadeOut;
  S.topLabel.visible = k > 0.001;
  S.topLabel.scale.set(6 * k, (6 * k * 224) / 512, 1);
  S.topLabel.position.copy(V(S.towerX, y + 1.8, S.towerZ));
  S.flags.forEach((f, i) => {
    f.rotation.y = 0.35 * Math.sin(t * 5 + i);
  });
}

const bubble = document.getElementById('bubble');
function talk(t) {
  const lines = [
    [TL.tJoke + 0.2, TL.tJoke + 2.8, '160 metres?!'],
    [TL.tJoke + 3.4, 99, 'Next time I measure it on paper.'],
  ];
  const cur = lines.find(([a, b]) => t >= a && t < b);
  if (!cur) {
    bubble.style.display = 'none';
    return;
  }
  const head = new THREE.Vector3();
  S.robot.getWorldPosition(head);
  head.y += cur[0] > TL.tJoke + 1 ? 1.2 : 3.6;
  head.project(S.camera);
  const x = (head.x * 0.5 + 0.5) * 1920 + 70,
    y = (-head.y * 0.5 + 0.5) * 1080 - 150;
  bubble.style.display = 'block';
  bubble.textContent = cur[2];
  bubble.style.left = `${x}px`;
  bubble.style.top = `${y}px`;
  bubble.style.transform = `scale(${ease.back(prog(t, cur[0], 0.45))})`;
}

await S.loaded;
window.__scenes = TL.scenes;
window.__setTime = (t) => {
  const r = TL.runner(t);
  camera(t, r);
  pose(t);
  place(t, r);
  numbers(t, r);
  S.renderer.render(S.scene, S.camera);
  HUD(t);
  talk(t);
  document.getElementById('cap').textContent = TL.caption(t);
  return true;
};
await document.fonts.load('500 40px Inter');
window.__setTime(0);
window.__ready = true;
