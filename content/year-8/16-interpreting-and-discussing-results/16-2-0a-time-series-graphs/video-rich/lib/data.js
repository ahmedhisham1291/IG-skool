// Every number in the Time series graphs lesson, worked out here and checked against the answers
// the narration says. The page stops if any result differs. Runs in the browser and in Node.
(function (root) {
  // The change between each pair of neighbouring points, in time order.
  const changes = (v) => v.slice(1).map((x, i) => x - v[i]);
  // Index i of the biggest rise (changes[i] > 0, largest) or fall (most negative).
  const biggest = (c, sign) => {
    let best = -1;
    c.forEach((d, i) => {
      if (sign * d > 0 && (best < 0 || sign * d > sign * c[best])) best = i;
    });
    return best;
  };
  const top = (v) => v.indexOf(Math.max(...v));
  // A point read off a straight line joining (x0, y0) and (x1, y1) at x.
  const onLine = (x0, y0, x1, y1, x) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);

  const D = {
    // Noha's weekly screen time, hours, weeks 1 to 6
    screen: { t: [1, 2, 3, 4, 5, 6], v: [28, 25, 26, 21, 18, 16] },
    // the gaming laptop: value in EGP at the end of each year, ages 0 to 4
    laptop: { t: [0, 1, 2, 3, 4], v: [40000, 31000, 25000, 21000, 18500] },
    // padel club members at the end of each month, Sep to Feb
    padel: { t: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'], v: [14, 22, 25, 27, 38, 40] },
    // total views of the video at the end of each day, days 1 to 5
    views: { t: [1, 2, 3, 4, 5], v: [120, 410, 650, 760, 800] },
  };
  for (const k of Object.keys(D)) D[k].c = changes(D[k].v);
  D.screen.fall = biggest(D.screen.c, -1);
  D.laptop.fall = biggest(D.laptop.c, -1);
  D.laptop.est = onLine(1, D.laptop.v[1], 2, D.laptop.v[2], 1.5);
  D.padel.rise = biggest(D.padel.c, 1);
  D.padel.top = top(D.padel.v);
  D.views.rise = biggest(D.views.c, 1);
  D.views.top = top(D.views.v);

  const bad = [];
  const eq = (a, b, what) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(what + ' ' + JSON.stringify(a));
  };
  eq(D.screen.c, [-3, 1, -5, -3, -2], 'screen changes');
  eq(D.screen.fall, 2, 'screen fall weeks 3 to 4');
  eq(Math.max(...D.screen.v) <= 30, true, 'screen scale 0 to 30');
  eq(D.screen.v.at(-1) < D.screen.v[0], true, 'screen trend down');
  eq(D.laptop.c, [-9000, -6000, -4000, -2500], 'laptop changes');
  eq(D.laptop.fall, 0, 'laptop fall in year 1');
  eq(
    D.laptop.c.every((d, i) => d < 0 && (i === 0 || -d < -D.laptop.c[i - 1])),
    true,
    'laptop down every year, by less each year',
  );
  eq(D.laptop.est, 28000, 'laptop at 1.5 years');
  eq(D.padel.c, [8, 3, 2, 11, 2], 'padel changes');
  eq(D.padel.rise, 3, 'padel rise Dec to Jan');
  eq(D.padel.top, 5, 'padel highest Feb');
  eq(D.padel.c[4], 2, 'padel Jan to Feb');
  eq(D.views.c, [290, 240, 110, 40], 'views changes');
  eq(D.views.rise, 0, 'views rise day 1 to 2');
  eq(D.views.top, 4, 'views highest day 5');
  eq(
    D.views.c.every((d, i) => d > 0 && (i === 0 || d < D.views.c[i - 1])),
    true,
    'views up every day, by less each day',
  );
  if (bad.length) throw new Error('data.js: wrong answers: ' + bad.join('; '));
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
