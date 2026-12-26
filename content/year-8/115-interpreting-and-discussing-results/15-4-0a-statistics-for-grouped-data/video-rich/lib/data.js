// Every number in the Statistics for grouped data lesson, worked out here and checked against what
// the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  // A grouped frequency table and its frequencies: classes [from, to), or (from, to] when `upper`.
  function grouped(letter, classes, freq, upper = false) {
    const n = sum(freq);
    const mid = classes.map(([a, b]) => (a + b) / 2);
    const prod = mid.map((m, i) => m * freq[i]);
    const running = freq.map((_, i) => sum(freq.slice(0, i + 1)));
    // the places of the middle value (one place for odd n, two for even n)
    const places = n % 2 ? [(n + 1) / 2] : [n / 2, n / 2 + 1];
    const medianIn = places.map((p) => running.findIndex((r) => r >= p));
    const low = classes[0][0],
      high = classes[classes.length - 1][1];
    return {
      label: classes.map(([a, b]) =>
        upper ? `${a} < ${letter} ≤ ${b}` : `${a} ≤ ${letter} < ${b}`,
      ),
      classes,
      freq,
      n,
      mid,
      prod,
      running,
      places,
      medianIn,
      modal: freq.indexOf(Math.max(...freq)),
      low,
      high,
      range: high - low,
      total: sum(prod),
      mean: sum(prod) / n,
      starts: classes.map(([a]) => a),
      startTotal: sum(classes.map(([a], i) => a * freq[i])),
      endTotal: sum(classes.map(([, b], i) => b * freq[i])),
    };
  }
  const steps = (from, w, k) =>
    Array.from({ length: k }, (_, i) => [from + i * w, from + (i + 1) * w]);
  const bus = grouped('d', steps(0, 4, 4), [3, 8, 5, 4]);
  const route = grouped('d', steps(0, 5, 4), [11, 8, 4, 2]);
  const swim = grouped('t', steps(30, 10, 4), [3, 9, 5, 3], true);

  if (bus.n !== 20 || bus.modal !== 1 || bus.freq[1] !== 8) fail('bus: 20 mornings, modal 4 to 8');
  if (bus.places.join() !== '10,11' || bus.running.join() !== '3,11,16,20') fail('bus running');
  if (bus.medianIn.join() !== '1,1' || bus.range !== 16) fail('bus median class and range');
  if (bus.mid.join() !== '2,6,10,14' || bus.prod.join() !== '6,48,50,56') fail('bus products');
  if (bus.total !== 160 || bus.mean !== 8) fail('bus mean 160 / 20 = 8');
  if (bus.startTotal !== 120 || bus.startTotal / bus.n !== 6) fail('starts give 6');
  if (bus.endTotal !== 200 || bus.endTotal / bus.n !== 10) fail('greatest values give 10');
  if (route.n !== 25 || route.modal !== 0 || route.freq[0] !== 11) fail('route modal 0 to 5');
  if (route.places.join() !== '13' || route.running.join() !== '11,19,23,25') fail('route running');
  if (route.medianIn.join() !== '1' || route.range !== 20) fail('route median 5 to 10, range 20');
  if (Math.round(route.mean) !== 7) fail('6.9 is 7 to the nearest minute');
  if (route.mid.join() !== '2.5,7.5,12.5,17.5') fail('route midpoints');
  if (!near(route.total, 172.5) || !near(route.mean, 6.9)) fail('route 172.5 / 25 = 6.9');
  if (Math.round(bus.mean - route.mean) !== 1) fail('about one minute less late');
  if (swim.n !== 20 || swim.modal !== 1 || swim.freq[1] !== 9) fail('swim modal 40 to 50');
  if (swim.running.join() !== '3,12,17,20' || swim.medianIn.join() !== '1,1') fail('swim median');
  if (swim.range !== 40 || swim.mid.join() !== '35,45,55,65') fail('swim range, midpoints');
  if (swim.total !== 980 || swim.mean !== 49) fail('swim 980 / 20 = 49');
  root.D = { bus, route, swim };
})(typeof window !== 'undefined' ? window : globalThis);
