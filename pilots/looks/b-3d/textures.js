// Canvas textures for sample B: the pitch (stripes, lines, a little grass noise), the sky and
// the pill labels. Drawn once; the pitch plane is 62 m by 42 m (6 m of grass round the pitch).
export function pitchTexture(THREE, renderer) {
  const PX = 40,
    M = 6,
    w = (50 + 2 * M) * PX,
    h = (30 + 2 * M) * PX;
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = c.getContext('2d');
  // Canvas y grows down; the plane is laid so that canvas top is the far side (z = 30).
  const X = (x) => (x + M) * PX,
    Y = (z) => (30 + M - z) * PX;
  g.fillStyle = '#2a8f62';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) {
    g.fillStyle = i % 2 ? '#2E9A6A' : '#37A574';
    g.fillRect(X(-5 + i * 5), Y(35), 5 * PX, 40 * PX);
  }
  let seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26000; i++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(10,60,40,0.10)' : 'rgba(255,255,255,0.05)';
    g.fillRect(rnd() * w, rnd() * h, 2, 5);
  }
  g.strokeStyle = 'rgba(255,255,255,0.95)';
  g.lineWidth = 0.14 * PX;
  g.lineJoin = 'round';
  const rect = (x0, z0, x1, z1) => g.strokeRect(X(x0), Y(z1), (x1 - x0) * PX, (z1 - z0) * PX);
  rect(0, 0, 50, 30);
  g.beginPath();
  g.moveTo(X(25), Y(0));
  g.lineTo(X(25), Y(30));
  g.stroke();
  g.beginPath();
  g.arc(X(25), Y(15), 4.5 * PX, 0, 2 * Math.PI);
  g.stroke();
  rect(0, 7, 8, 23);
  rect(42, 7, 50, 23);
  rect(0, 11, 3, 19);
  rect(47, 11, 50, 19);
  g.fillStyle = '#fff';
  for (const x of [6, 25, 44]) {
    g.beginPath();
    g.arc(X(x), Y(15), 0.25 * PX, 0, 2 * Math.PI);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
export function skyTexture(THREE) {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#1C6FB7');
  gr.addColorStop(0.55, '#3498DB');
  gr.addColorStop(1, '#BFE3F7');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  const sun = g.createRadialGradient(70, 60, 0, 70, 60, 70);
  sun.addColorStop(0, 'rgba(255,246,221,0.95)');
  sun.addColorStop(1, 'rgba(255,246,221,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, 200, 200);
  g.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [x, y, s] of [
    [150, 50, 1],
    [330, 80, 0.8],
    [450, 40, 0.7],
  ]) {
    for (const [dx, dy, r] of [
      [0, 0, 22],
      [-20, 6, 15],
      [22, 5, 17],
      [4, -10, 15],
    ]) {
      g.beginPath();
      g.ellipse(x + dx * s * 1.3, y + dy * s, r * s * 1.4, r * s, 0, 0, 2 * Math.PI);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function labelTexture(THREE, text) {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 224 });
  const g = c.getContext('2d');
  const pill = (x, y, w, h, r) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
  };
  g.fillStyle = 'rgba(10,26,48,0.3)';
  pill(22, 34, 470, 170, 85);
  g.fill();
  g.fillStyle = '#fff';
  pill(12, 16, 470, 170, 85);
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = '#C9A35B';
  g.stroke();
  g.fillStyle = '#0F2542';
  g.font = '600 112px Jost';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 247, 108);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
