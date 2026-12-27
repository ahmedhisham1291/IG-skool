// Every number in the lesson Surface area of a pyramid, worked out here and checked against what the
// voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const round = (n) => Math.round(n * 1e6) / 1e6;
  const tri = (b, h) => round((b * h) / 2);
  // A square-based pyramid: base side b, f the height of a sloping face, measured on the face.
  const square = (b, f) => {
    const q = { b, f, up: Math.sqrt(f * f - (b * b) / 4), A: b * b, B: tri(b, f) };
    return { ...q, four: 4 * q.B, total: round(q.A + 4 * q.B) };
  };
  // A triangular-based pyramid: the base triangle b by h, its three sides b by f.
  const three = (b, h, f) => {
    const q = { b, h, f, A: tri(b, h), B: tri(b, f) };
    return { ...q, total: round(q.A + 3 * q.B) };
  };
  const gold = square(30, 25); // the museum's pyramid
  const stick = { B: tri(gold.b, gold.up), total: gold.A + 4 * tri(gold.b, gold.up) }; // the wrong height
  const puzzle = three(10, 8.7, 8.7);
  const tall = three(10, 8.7, 12);
  const letter = { times: 3, x: 4, sq: 16, k: 7, total: 112 };
  const back = square(8, 9);
  const partA = square(14, 10);
  const partB = three(6, 5.2, 5.2);
  const partC = square(5, 7);

  if ([gold.up, gold.A, gold.B, gold.four, gold.total].join() !== '20,900,375,1500,2400')
    fail('2400');
  if (stick.B !== 300 || stick.total !== 2100) fail('2100');
  if (puzzle.A !== 43.5 || puzzle.B !== 43.5 || puzzle.total !== 174) fail('174');
  if (tall.A !== 43.5 || tall.B !== 60 || tall.total !== 223.5) fail('223.5');
  if (tri(1, letter.times) !== 1.5 || 1 + 4 * 1.5 !== letter.k) fail('7 x squared');
  if (letter.x ** 2 !== letter.sq || letter.k * letter.sq !== letter.total) fail('112');
  if (square(letter.x, letter.times * letter.x).total !== letter.total) fail('112 by its faces');
  if ([back.A, back.four, back.B, back.total].join() !== '64,144,36,208') fail('208');
  if ([partA.A, partA.B, partA.four, partA.total].join() !== '196,70,280,476') fail('476');
  if (partB.B !== 15.6 || partB.total !== 62.4) fail('62.4');
  if ([partC.A, partC.four, partC.B, partC.total].join() !== '25,70,17.5,95') fail('95');
  root.D = { gold, stick, puzzle, tall, letter, back, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
