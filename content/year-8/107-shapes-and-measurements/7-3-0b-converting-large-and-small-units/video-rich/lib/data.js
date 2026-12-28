// Every number in the lesson Converting large and small units, worked out here with whole numbers
// (BigInt) and checked against what the voice says. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const same = (name, got, want) => String(got) === want || fail(`${name}: ${got}, not ${want}`);
  const p10 = (n) => 10n ** BigInt(n);
  // A decimal such as 3.6 or 0.00006, times or divided by a power of ten, written out exactly.
  function shift(text, e) {
    const [a, b = ''] = text.split('.');
    let digits = BigInt(a + b),
      places = b.length - e;
    if (places < 0) {
      digits *= p10(-places);
      places = 0;
    }
    const s = digits.toString().padStart(places + 1, '0');
    const whole = s.slice(0, s.length - places),
      rest = s.slice(s.length - places).replace(/0+$/, '');
    return (places ? whole : s) + (places && rest ? '.' + rest : '');
  }
  // Digits in groups of three, from five digits on.
  const big = (s) => (s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, ' '));

  const large = { n: '3.6', e: 6, value: shift('3.6', 6) };
  const litres = { n: '0.4', e: 9, value: shift('0.4', 9) };
  const seed = { n: '45000', e: -6, value: shift('45000', -6) };
  const moon = { m: '384000000', value: shift('384000000', -6) };
  const rock = { m: '6200000000000', value: shift('6200000000000', -12) };
  const year = { s: 60 * 60 * 24 * 365, speed: 3e8 };
  year.m = year.s * year.speed;
  year.four = 4 * year.m;
  const bytes = [
    ['KB', 10],
    ['MB', 20],
    ['GB', 30],
    ['TB', 40],
  ].map(([unit, e]) => ({ unit, e, value: big((2n ** BigInt(e)).toString()) }));
  const songs = { gb: 256, each: 250, all: 256 * 250 };
  const slip = { n: '7000', wrong: shift('7000', 6), value: shift('7000', -6) };
  const partA = shift('2.7', 9),
    partB = shift('83000', -3),
    partC = { g: shift('0.00006', 3), mg: shift('0.00006', 6) };

  same('3.6 Mm', large.value, '3600000');
  same('0.4 GL', litres.value, '400000000');
  same('45 000 µg', seed.value, '0.045');
  same('the Moon', moon.value, '384');
  same('the rock', rock.value, '6.2');
  same('seconds', (year.s / 1e6).toFixed(1), '31.5');
  same('a light year', (year.m / 1e15).toFixed(1), '9.5');
  same('four light years', (year.four / 1e16).toFixed(1), '3.8');
  same('1 KB', bytes[0].value, '1024');
  same('songs', songs.all, '64000');
  same('the slip', slip.wrong, '7000000000');
  same('7000 µm', slip.value, '0.007');
  same('a', partA, '2700000000');
  same('b', partB, '83');
  same('c', [partC.g, partC.mg], '0.06,60');
  root.D = {
    large: big(large.value),
    litres: big(litres.value),
    seed: seed.value,
    moon: { m: big(moon.m), value: moon.value },
    rock: { m: big(rock.m), value: rock.value },
    year: { s: big(String(year.s)), m: 9.5, four: 3.8 },
    bytes,
    songs: { ...songs, all: big(String(songs.all)) },
    slip: { wrong: big(slip.wrong), value: slip.value },
    partA: big(partA),
    partB,
    partC,
  };
})(typeof window !== 'undefined' ? window : globalThis);
