// Every number in the lesson Large and small units, worked out here with whole numbers (BigInt) and
// checked against what the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  // The prefixes, largest first: name, letter, power of ten, the word the voice says.
  const prefixes = [
    ['tera', 'T', 12, 'one trillion'],
    ['giga', 'G', 9, 'one billion'],
    ['mega', 'M', 6, 'one million'],
    ['kilo', 'k', 3, 'one thousand'],
    ['hecto', 'h', 2, 'one hundred'],
    ['centi', 'c', -2, 'one hundredth'],
    ['milli', 'm', -3, 'one thousandth'],
    ['micro', 'µ', -6, 'one millionth'],
    ['nano', 'n', -9, 'one billionth'],
  ].map(([name, letter, e, word]) => ({ name, letter, e, word, number: number(e) }));
  // 10 to the power e written out, the digits in groups of three.
  function number(e) {
    if (e >= 0 && e < 4) return '1' + '0'.repeat(e);
    if (e >= 0) return ('1' + '0'.repeat(e)).replace(/\B(?=(\d{3})+$)/g, ' ');
    return '0.' + ('0'.repeat(-e - 1) + '1').replace(/(\d{3})(?=\d)/g, '$1 ');
  }
  const by = Object.fromEntries(prefixes.map((q) => [q.name, q]));
  const p10 = (n) => 10n ** BigInt(n);
  const tonne = { kg: 1000n, g: 1000n * p10(by.kilo.e) };
  // The masses 3 kg, 3 µg, 3 t, 3 mg, 3 g as powers of ten of a gram, in the order the voice says them.
  const masses = [
    ['kg', 3],
    ['µg', -6],
    ['t', 6],
    ['mg', -3],
    ['g', 0],
  ].map(([unit, e]) => ({ unit, e }));
  const order = [...masses].sort((a, b) => a.e - b.e).map((q) => q.unit);
  const lengths = [
    ['Mm', 6],
    ['µm', -6],
    ['km', 3],
    ['cm', -2],
    ['nm', -9],
  ].map(([unit, e]) => ({ unit, e }));
  const partB = [...lengths].sort((a, b) => a.e - b.e).map((q) => q.unit);
  const partC = { ug: p10(-by.micro.e), mg: p10(-by.milli.e) };
  partC.each = partC.ug / partC.mg;
  const beetle = 5n * p10(by.mega.e);

  const steps = (list) => list.slice(1).map((n, i) => by[n].e - by[list[i]].e);
  if (steps(['kilo', 'mega', 'giga', 'tera']).join() !== '3,3,3') fail('steps up');
  if (steps(['milli', 'micro', 'nano']).join() !== '-3,-3') fail('steps down');
  if (tonne.g !== p10(by.mega.e)) fail('a tonne is a megagram');
  if (order.join() !== 'µg,mg,g,kg,t') fail('masses ' + order);
  if (partB.join() !== 'nm,µm,cm,km,Mm') fail('lengths ' + partB);
  if (partC.each !== 1000n) fail('part c');
  if (beetle !== 5000000n) fail('beetle');
  if (by.tera.number !== '1 000 000 000 000' || by.nano.number !== '0.000 000 001') fail('digits');
  root.D = {
    prefixes,
    by,
    masses,
    order,
    lengths,
    partB,
    tonne: { kg: String(tonne.kg), g: number(6) },
    partC: { ug: number(6), mg: number(3), each: String(partC.each) },
    beetle: '5' + number(6).slice(1),
  };
})(typeof window !== 'undefined' ? window : globalThis);
