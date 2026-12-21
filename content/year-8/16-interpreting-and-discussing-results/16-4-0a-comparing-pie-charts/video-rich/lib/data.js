// Every number in the Comparing pie charts lesson, worked out here and checked against the
// answers the narration says. The page stops if any result differs. Runs in the browser and in
// Node. Fractions are kept exact (numerator, denominator) so nothing is rounded.
(function (root) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  // angle / 360 in its simplest form
  const frac = (deg) => {
    const g = gcd(deg, 360);
    return [deg / g, 360 / g];
  };
  // the number a sector stands for: angle / 360 of the total (must be a whole number)
  const count = (deg, total) => (deg * total) / 360;
  // the angle of a count: count / total of 360
  const angle = (n, total) => (n * 360) / total;

  const PLACES = ['Ain Sokhna', 'Alexandria', 'Fayoum'];
  const D = {
    places: PLACES,
    // the trip vote: Year 8 from counts, Year 9 from its pie chart
    y8: { total: 240, counts: [80, 100, 60] },
    y9: { total: 160, angles: [135, 135, 90] },
    // the gaming clubs: share who play mostly on a phone
    clubX: { total: 40, phone: 144 },
    clubY: { total: 90, phone: 120 },
    // your turn: football sectors of two schools
    schoolP: { total: 180, football: 140 },
    schoolQ: { total: 270, football: 100 },
    bus: 50,
  };
  D.y8.perStudent = 360 / D.y8.total;
  D.y8.angles = D.y8.counts.map((n) => angle(n, D.y8.total));
  D.y9.counts = D.y9.angles.map((a) => count(a, D.y9.total));
  D.y9.frac = D.y9.angles.map(frac);
  D.sokhna = D.y8.counts[0] + D.y9.counts[0];
  D.buses = Math.ceil(D.sokhna / D.bus);
  D.spare = D.buses * D.bus - D.sokhna;
  D.clubX.n = count(D.clubX.phone, D.clubX.total);
  D.clubY.n = count(D.clubY.phone, D.clubY.total);
  D.clubX.frac = frac(D.clubX.phone);
  D.clubY.frac = frac(D.clubY.phone);
  D.schoolP.n = count(D.schoolP.football, D.schoolP.total);
  D.schoolQ.n = count(D.schoolQ.football, D.schoolQ.total);

  const bad = [];
  const eq = (a, b, what) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(what + ' ' + JSON.stringify(a));
  };
  const sum = (v) => v.reduce((a, b) => a + b, 0);
  eq(sum(D.y8.counts), D.y8.total, 'year 8 counts add up');
  eq(sum(D.y8.angles), 360, 'year 8 angles add up');
  eq(sum(D.y9.angles), 360, 'year 9 angles add up');
  eq(D.y8.perStudent, 1.5, 'year 8: 1.5 degrees a student');
  eq(D.y8.angles, [120, 150, 90], 'year 8 angles');
  eq(D.y9.counts, [60, 60, 40], 'year 9 counts');
  eq(D.y9.frac[0], [3, 8], 'year 9 Sokhna is 3/8');
  eq(
    D.y9.angles[0] > D.y8.angles[0] && D.y9.counts[0] < D.y8.counts[0],
    true,
    'bigger sector, fewer students',
  );
  eq(
    D.y8.angles[2] === D.y9.angles[2] && D.y8.counts[2] !== D.y9.counts[2],
    true,
    'same Fayoum sector',
  );
  eq([D.y8.counts[2], D.y9.counts[2]], [60, 40], 'Fayoum numbers');
  eq([D.sokhna, D.buses, D.spare], [140, 3, 10], 'Sokhna buses');
  eq(
    [D.clubX.frac, D.clubY.frac],
    [
      [2, 5],
      [1, 3],
    ],
    'club fractions',
  );
  eq([D.clubX.n, D.clubY.n], [16, 30], 'club numbers');
  eq(
    D.clubX.phone > D.clubY.phone && D.clubX.n < D.clubY.n,
    true,
    'clubs: proportion against number',
  );
  eq([D.schoolP.n, D.schoolQ.n, D.schoolQ.n - D.schoolP.n], [70, 75, 5], 'schools');
  if (bad.length) throw new Error('data.js: wrong answers: ' + bad.join('; '));
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
