// Every pose, every face and every hand-held item of the cast library, with the name to write in a
// scene: Cast.pose('<pose>', { face: '<face>' }). One kid each, in turn; all kids have them all.
/* global Cast */
(() => {
  const W = 3200;
  const INK = '#0F2542';
  const kids = Cast.roster().map((k) => k.id);
  const POSES = (
    'stand point pointUp pointer count shrug thumbsUp write armsFolded present celebrate wave think ' +
    'outOfBreath holdPen cheer jump puzzled oops handsOnHips holdCard holdUp holdItem sit sitSide sitDesk sitWrite'
  ).split(' ');
  const FACES = (
    'happy explaining thinking surprised confused oops proud laughing tired deadpan listening ' +
    'puzzled excited worried determined smug cheer'
  ).split(' ');
  const WITH = {
    holdCard: { card: '3.5' },
    holdUp: { props: { card: '42' } },
    holdItem: { props: { item: 'ruler' } },
  };
  const text = (x, y, s, size, font = 'Inter', anchor = 'middle') =>
    `<text x="${x}" y="${y}" font-family="${font}" font-weight="600" font-size="${size}" fill="${INK}" text-anchor="${anchor}">${s}</text>`;
  const cols = 9;
  const cw = W / cols;
  let s = '';
  let y = 110;
  s += text(60, y, 'Poses: Cast.pose(name)', 64, 'Jost', 'start');
  y += 40;
  POSES.forEach((name, i) => {
    const id = kids[i % kids.length];
    const x = (i % cols) * cw + cw / 2;
    const foot = y + Math.floor(i / cols) * 470 + 400;
    const pose = Cast.pose(name, { face: 'happy', ...WITH[name] });
    const at = `translate(${x} ${foot}) scale(1.1)`;
    if (pose.sit && !pose.desk) s += `<g transform="${at}">${Cast.chair(id, pose.turn || 0)}</g>`;
    s += `<g transform="${at}">${Cast.draw(id, pose)}</g>${text(x, foot + 44, name, 32)}`;
  });
  y += Math.ceil(POSES.length / cols) * 470 + 90;
  s += text(60, y, 'Faces: { face: name }', 64, 'Jost', 'start');
  y += 30;
  FACES.forEach((name, i) => {
    const id = kids[i % kids.length];
    const x = (i % cols) * cw + cw / 2;
    const top = y + Math.floor(i / cols) * 310;
    const pose = { face: name, noShadow: true };
    const [hx, hy] = Cast.frame(id, pose).headC;
    s += `<svg x="${x - 115}" y="${top}" width="230" height="230" viewBox="${hx - 75} ${hy - 81} 150 150">${Cast.draw(id, pose)}</svg>`;
    s += text(x, top + 266, name, 32);
  });
  const H = y + Math.ceil(FACES.length / cols) * 310 + 20;
  const v = document.getElementById('v');
  v.setAttribute('width', W);
  v.setAttribute('height', H);
  v.setAttribute('viewBox', `0 0 ${W} ${H}`);
  v.innerHTML = `<rect width="${W}" height="${H}" fill="#F5F7FA"/>${s}`;
})();
