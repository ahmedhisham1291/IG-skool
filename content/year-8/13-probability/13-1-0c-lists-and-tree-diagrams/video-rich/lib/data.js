// Every list and every tree of the Lists and tree diagrams lesson, made here path by path and
// checked against what the voice says. The page stops if one differs. Browser and Node.
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const same = (got, want, what) =>
    String(got) === String(want) || fail(`${what}: ${got}, the voice says ${want}`);
  // Every path of `steps` choices, in order; `again`: the same thing may come again.
  const paths = (things, steps, again) =>
    steps === 0
      ? [[]]
      : things.flatMap((x) =>
          paths(again ? things : things.filter((y) => y !== x), steps - 1, again).map((p) => [
            x,
            ...p,
          ]),
        );
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const low = (a, b) => [a / gcd(a, b), b / gcd(a, b)];
  const num = (p) => Number(p.join(''));
  const heads = (p) => p.filter((x) => x === 'H').length;

  const codes = paths(['1', '7', '8'], 3, false);
  const two = paths(['H', 'T'], 2, true);
  const three = paths(['H', 'T'], 3, true);
  const juice = paths(['M', 'G', 'L'], 2, true);
  const cards = paths(['2', '3', '5', '9'], 2, false);
  const shirts = paths(['1', '4', '7', '8'], 2, false);
  const lock = paths(['5', '6'], 3, true);

  same(codes.map(num), '178,187,718,781,817,871', 'codes in order');
  same(codes.filter((p) => num(p) % 2 === 0).map(num), '178,718', 'even codes');
  same(low(2, 6), '1,3', '2 of 6');
  same(
    two.map((p) => p.join('')),
    'HH,HT,TH,TT',
    'two throws',
  );
  same(two.filter((p) => heads(p) === 1).length, 2, 'one head and one tail');
  same(three.length, 8, 'three coins');
  same(three.filter((p) => heads(p) === 3).length, 1, 'three heads');
  same(
    three.filter((p) => heads(p) === 2).map((p) => p.join('')),
    'HHT,HTH,THH',
    'two heads',
  );
  same(juice.length, 9, 'juices');
  same(juice.filter((p) => p.includes('L')).length, 5, 'lemon at least once');
  same(cards.length, 12, 'cards');
  same(shirts.map(num), '14,17,18,41,47,48,71,74,78,81,84,87', 'shirts');
  same(
    shirts.map(num).filter((n) => n % 2 === 0),
    '14,18,48,74,78,84',
    'even shirts',
  );
  same(low(6, 12), '1,2', '6 of 12');
  same(
    shirts.map(num).filter((n) => n > 80),
    '81,84,87',
    'more than 80',
  );
  same(low(3, 12), '1,4', '3 of 12');
  same(lock.length, 8, 'the lock');
  root.D = { codes, two, three, juice, cards, shirts, lock, num, heads, low };
})(typeof window !== 'undefined' ? window : globalThis);
