/* The IG Skool cast: who exists, in which order they rotate, and how a lesson chooses its kids.
 * Load after every file in characters/. See README.md. */
/* global window */
(function () {
  'use strict';
  const C = window.Cast;
  // The rotation: no three boys in a row (counting round the end), so any three kids in a row
  // include a girl.
  const ROTATION = [
    'omar',
    'layla',
    'yassin',
    'youssef',
    'hadeer',
    'eslam',
    'aya',
    'mahmoud',
    'noha',
    'ahmed',
    'talia',
    'yassir',
    'hana',
    'mohamed',
    'nadeen',
    'hussein',
    'rehab',
  ];
  for (const id of ROTATION) if (!C.get(id)) throw new Error(`roster: ${id} is not loaded`);
  // The owner's rule: no kid wears glasses.
  for (const id of ROTATION)
    if (C.get(id).glasses) throw new Error(`roster: ${id} wears glasses; no kid does`);

  // The kids of lesson number `index` (its place in the course, from 0): `n` kids in a row of
  // the rotation, starting `n` places after the previous lesson's, so neighbouring lessons never
  // share a kid and every kid appears as often as the others.
  function choose(index, n = 3) {
    const start = (((index * n) % ROTATION.length) + ROTATION.length) % ROTATION.length;
    return Array.from({ length: n }, (_, i) => ROTATION[(start + i) % ROTATION.length]);
  }

  C.roster = () => ROTATION.map((id) => C.get(id));
  C.choose = choose;
  // Relative size: draw a kid at `omarHeight * Cast.scale(id)` world units to keep the heights.
  C.scale = (id) => C.get(id).height / C.get('omar').height;
})();
