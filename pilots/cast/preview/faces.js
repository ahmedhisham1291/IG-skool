// A review page: every kid's face in seven expressions, large, and at video size.
/* global Cast */
(() => {
  const FACES = ['happy', 'surprised', 'thinking', 'laughing', 'oops', 'worried', 'determined'];
  const cell = 200,
    W = 260 + cell * FACES.length + 260,
    kids = Cast.roster(),
    H = 90 + kids.length * cell;
  const f = (n) => n.toFixed(1);
  const bust = (id, pose, x, y, k) => {
    const [hx, hy] = Cast.frame(id, pose).headC;
    return `<svg x="${f(x - 75 * k)}" y="${f(y - 75 * k)}" width="${f(150 * k)}" height="${f(150 * k)}" viewBox="${f(hx - 75)} ${f(hy - 81)} 150 150">${Cast.draw(id, { ...pose, noShadow: true })}</svg>`;
  };
  let s = `<rect width="${W}" height="${H}" fill="#FFFFFF"/>`;
  FACES.forEach((fc, j) => {
    s += `<text x="${260 + j * cell + cell / 2}" y="60" text-anchor="middle" font-family="Inter" font-size="24" fill="#51607A">${fc}</text>`;
  });
  s += `<text x="${W - 130}" y="60" text-anchor="middle" font-family="Inter" font-size="24" fill="#51607A">video size</text>`;
  kids.forEach((d, i) => {
    const y = 90 + i * cell + cell / 2;
    s += `<text x="30" y="${y + 10}" font-family="Jost" font-weight="600" font-size="34" fill="#0F2542">${d.name}</text>`;
    FACES.forEach((fc, j) => {
      s += bust(d.id, { face: fc, turn: j === 2 ? 25 : 0 }, 260 + j * cell + cell / 2, y, 1.25);
    });
    s += `<g transform="translate(${W - 130} ${y + 70}) scale(0.5)">${Cast.draw(d.id, Cast.pose('stand', { face: 'happy' }))}</g>`;
  });
  const v = document.getElementById('v');
  v.setAttribute('width', W);
  v.setAttribute('height', H);
  v.setAttribute('viewBox', `0 0 ${W} ${H}`);
  window.__size = [W, H];
  window.__dur = 0;
  window.__setTime = () => {
    v.innerHTML = s;
    return true;
  };
  document.fonts.load('600 40px Jost').then(() => {
    window.__setTime(0);
    window.__ready = true;
  });
})();
