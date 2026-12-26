// The map of the lesson: every place is worked out from a bearing and a distance (page units),
// and every angle the voice says is measured back from the places. The page stops if one differs.
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const rad = (b) => (b * Math.PI) / 180;
  // The point `d` away from `p` on bearing `b` (north is up the page, y grows downwards).
  const go = (p, b, d) => [p[0] + d * Math.sin(rad(b)), p[1] - d * Math.cos(rad(b))];
  // The bearing of q from p.
  const bearing = (p, q) =>
    ((Math.atan2(q[0] - p[0], p[1] - q[1]) * 180) / Math.PI + 360) % 360;
  // Three figures: 70 is 070°.
  const three = (b) => `${String(Math.round(b)).padStart(3, '0')}°`;

  const tent = [800, 560];
  const well = go(tent, 70, 480);
  const flag = go(tent, 140, 330);
  const boat = go(tent, 230, 440);
  const kiosk = go(well, 160, 400);
  const drawn = go(well, 110, 380);
  const tower = go(boat, 298, 330);
  const wrong = go(boat, 62, 250);
  const tentNorth = go(tent, 0, 170);
  const tentSouth = go(tent, 180, 150);
  const lighthouse = [560, 300];
  const ship = go(lighthouse, 124, 620);
  const P = { tent, well, flag, boat, kiosk, drawn, tower, wrong, tentNorth, tentSouth, lighthouse, ship };

  const check = (a, b, want) => {
    if (Math.abs(bearing(P[a], P[b]) - want) > 1e-9) fail(`${b} from ${a} is ${want}`);
  };
  check('tent', 'well', 70);
  check('tent', 'flag', 140);
  check('tent', 'boat', 230);
  check('well', 'kiosk', 160);
  check('well', 'drawn', 110);
  check('boat', 'tower', 298);
  check('boat', 'wrong', 62);
  check('lighthouse', 'ship', 124);
  check('ship', 'lighthouse', 304);
  if (298 + 62 !== 360) fail('298 + 62 = 360');
  const north = bearing(tentNorth, well),
    south = bearing(tentSouth, well);
  if (!(north > 70 && south < 70)) fail('walking north opens the angle, walking south closes it');
  if (three(70) !== '070°' || three(8) !== '008°' || three(140) !== '140°') fail('three figures');
  root.D = { P, go, bearing, three, north, south };
})(typeof window !== 'undefined' ? window : globalThis);
