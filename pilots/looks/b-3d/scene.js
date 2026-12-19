// Sample B: a real 3D scene in three.js, rendered in software (SwiftShader) frame by frame.
// The robot is RobotExpressive (CC0, see NOTICE); everything else is built here from primitives.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { pitchTexture, labelTexture, skyTexture } from './textures.js';

await document.fonts.load('600 40px Jost');
const { L, W } = TL;
TL.captions[0][2] = 'This is Bolt. Today he runs once round the edge of the pitch.';
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(1920, 1080);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = skyTexture(THREE);
scene.fog = new THREE.Fog(0xbfe3f7, 90, 220);
const camera = new THREE.PerspectiveCamera(40, 1920 / 1080, 0.5, 500);
// World: x along the long side (0..50), z across (0..30, z = 0 is the near side), y up.
// three.js looks down -z, so the scene uses z' = -z: the near side is nearer the camera.
const V = (x, y, z) => new THREE.Vector3(x, y, -z);

scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x2e6b4a, 1.3));
const sun = new THREE.DirectionalLight(0xfff3dc, 2.6);
sun.position.copy(V(-10, 40, -25));
sun.target.position.copy(V(25, 0, 15));
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 140 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
sun.shadow.radius = 4;
scene.add(sun, sun.target);

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const add = (mesh, shadow = true) => {
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
};

// Ground and the pitch (stripes and lines are one texture).
const ground = add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std(0x23825a)), false);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.01;
const pitchTex = pitchTexture(THREE, renderer);
const pitch = add(
  new THREE.Mesh(new THREE.PlaneGeometry(L + 12, W + 12), std(0xffffff, { map: pitchTex })),
  false,
);
pitch.rotation.x = -Math.PI / 2;
pitch.position.copy(V(L / 2, 0, W / 2));

// Goals (cartoon size, like sample A), with a net of thin lines.
const white = std(0xffffff, { roughness: 0.4 });
function goal(x0, s) {
  const h = 4.2,
    zl = 10,
    zr = 20,
    d = -s * 2.4,
    r = 0.16;
  const post = (z) => {
    const m = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), white));
    m.position.copy(V(x0, h / 2, z));
  };
  post(zl);
  post(zr);
  const bar = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, zr - zl + 2 * r, 16), white));
  bar.rotation.x = Math.PI / 2;
  bar.position.copy(V(x0, h, (zl + zr) / 2));
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const z = zl + ((zr - zl) * i) / 12;
    pts.push(V(x0, h, z), V(x0 + d, h * 0.7, z), V(x0 + d, h * 0.7, z), V(x0 + d, 0, z));
  }
  for (let j = 0; j <= 6; j++) {
    const y = (h * 0.7 * j) / 6;
    pts.push(V(x0 + d, y, zl), V(x0 + d, y, zr));
  }
  for (const z of [zl, zr])
    for (let j = 0; j <= 6; j++) {
      const k = j / 6;
      pts.push(V(x0, h * k, z), V(x0 + d, h * 0.7 * k, z));
    }
  scene.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }),
    ),
  );
}
goal(0, 1);
goal(L, -1);

// Stands with a crowd of instanced spheres, and advertising boards.
const stand = add(new THREE.Mesh(new THREE.BoxGeometry(92, 1, 14), std(0x24476f)));
stand.position.copy(V(25, 4.5, 49));
stand.rotation.x = 0.62;
const crowdCols = [0x0f2542, 0x3498db, 0xc9a35b, 0xffffff, 0xe3f6ef, 0xc23b3b, 0x1c6fb7, 0x51607a];
const crowd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 10, 8), std(0xffffff), 7 * 80);
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mtx = new THREE.Matrix4();
for (let j = 0, n = 0; j < 7; j++)
  for (let i = 0; i < 80; i++, n++) {
    mtx.setPosition(V(-14 + i * 1.0 + rnd() * 0.3, 1.6 + j * 1.25, 44 + j * 1.55));
    crowd.setMatrixAt(n, mtx);
    crowd.setColorAt(n, new THREE.Color(crowdCols[Math.floor(rnd() * 8)]));
  }
crowd.castShadow = true;
scene.add(crowd);
for (let i = 0; i < 11; i++) {
  const b = add(
    new THREE.Mesh(new THREE.BoxGeometry(6, 1.1, 0.3), std([0x0f2542, 0x3498db, 0xc9a35b][i % 3])),
  );
  b.position.copy(V(-8 + i * 6 + 3, 0.55, 39));
}
for (let i = 0; i < 24; i++) {
  const r = 3 + rnd() * 2.5,
    tr = add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), std(i % 2 ? 0x1d5a48 : 0x236b55)));
  tr.position.copy(V(-50 + i * 6.5, r * 0.8, 72 + rnd() * 8));
}
// Corner flags and training cones.
const brass = std(0xc9a35b, { roughness: 0.5, metalness: 0.2 });
const flags = [];
for (const [x, z] of [
  [L + 0.6, -0.6],
  [L + 0.6, W + 0.6],
  [-0.6, W + 0.6],
]) {
  const p = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 8), white));
  p.position.copy(V(x, 0.9, z));
  const f = add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.55),
      new THREE.MeshStandardMaterial({ color: 0xc9a35b, side: THREE.DoubleSide }),
    ),
  );
  f.position.copy(V(x + 0.4, 1.5, z));
  flags.push(f);
}
[
  [15, -8],
  [35, -8],
  [44, -6.5],
  [58, 12],
].forEach(([x, z], i) => {
  const c = add(
    new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 20), std(i % 2 ? 0x3498db : 0xc9a35b)),
  );
  c.position.copy(V(x, 0.45, z));
});
const ball = add(
  new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 4), std(0xffffff, { roughness: 0.45 })),
);
ball.position.copy(V(6.5, 0.4, -1.5));

// The trail: a flat brass ribbon round the edge, shown up to the metres run so far.
const STEP = 0.25,
  path = [];
TL.sides.forEach((s, i) => {
  const a = TL.corners[i],
    b = TL.corners[(i + 1) % 4];
  for (let m = 0; m < s.len; m += STEP)
    path.push([a.x + ((b.x - a.x) * m) / s.len, a.z + ((b.z - a.z) * m) / s.len]);
});
path.push([0, 0]);
const rib = [];
for (let i = 0; i < path.length - 1; i++) {
  const [x0, z0] = path[i],
    [x1, z1] = path[i + 1],
    dx = x1 - x0,
    dz = z1 - z0,
    l = Math.hypot(dx, dz),
    nx = (-dz / l) * 0.5,
    nz = (dx / l) * 0.5;
  const q = [
    V(x0 + nx, 0.04, z0 + nz),
    V(x0 - nx, 0.04, z0 - nz),
    V(x1 + nx, 0.04, z1 + nz),
    V(x1 - nx, 0.04, z1 - nz),
  ];
  rib.push(q[0], q[1], q[2], q[2], q[1], q[3]);
}
const trailGeo = new THREE.BufferGeometry().setFromPoints(rib);
trailGeo.computeVertexNormals();
const trail = new THREE.Mesh(
  trailGeo,
  new THREE.MeshStandardMaterial({
    color: 0xc9a35b,
    emissive: 0xc9a35b,
    emissiveIntensity: 0.15,
    roughness: 0.5,
    side: THREE.DoubleSide,
  }),
);
trail.receiveShadow = true;
scene.add(trail);

// The tower: four 3D blocks, one per side, 0.06 m tall per metre, that stack up to 160.
const tower = TL.sides.map((s, i) => {
  const m = add(
    new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1, 2.4),
      std(i % 2 ? 0x3498db : 0xc9a35b, { roughness: 0.45, metalness: 0.15 }),
    ),
  );
  m.visible = false;
  return m;
});
const towerX = -9,
  towerZ = 30,
  PER_M = 0.07;

// Billboard labels that pop up over each side, and one over the tower.
const label = (text, w) => {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: labelTexture(THREE, text), depthTest: false }),
  );
  s.renderOrder = 10;
  s.userData.w = w;
  s.visible = false;
  scene.add(s);
  return s;
};
const sideLabels = TL.sides.map((s, i) => {
  const l = label(`${s.len} m`, 4.6);
  l.position.copy([V(25, 2.4, -3), V(L + 5.5, 2.4, 26), V(25, 2.4, W + 3), V(-5.5, 2.4, 4)][i]);
  return l;
});
const topLabel = label('160 m', 6);

let robot,
  mixer,
  actions = {},
  head;
const loaded = new Promise((ok) =>
  new GLTFLoader().load('/b-3d/assets/RobotExpressive.glb', (g) => {
    robot = g.scene;
    robot.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
      if (o.morphTargetDictionary && o.name.startsWith('Head')) head = o;
    });
    const box = new THREE.Box3().setFromObject(robot);
    robot.scale.setScalar(3.4 / (box.max.y - box.min.y));
    scene.add(robot);
    mixer = new THREE.AnimationMixer(robot);
    for (const c of g.animations) actions[c.name] = mixer.clipAction(c);
    ok();
  }),
);

export {
  THREE,
  scene,
  camera,
  renderer,
  V,
  robot,
  mixer,
  actions,
  head,
  sideLabels,
  topLabel,
  tower,
  towerX,
  towerZ,
  PER_M,
  trailGeo,
  rib,
  flags,
  loaded,
  ball,
};
import('./animate.js');
