// Level 8, chapters 7 and 8: fractions, shapes and symmetry.
import { R, fr, frac, gcd } from '../../exam-bank/lib.mjs';
import { DEG_UNITS } from '../figures.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const mix = (w, n, d) => (w ? r`${w}${fr(n, d)}` : fr(n, d));
/** The mixed number of n/d in lowest terms, as LaTeX. */
const asMixed = (n, d) => {
  const g = gcd(n, d);
  const [a, b] = [n / g, d / g];
  const w = Math.floor(a / b);
  return a % b === 0 ? `${w}` : mix(w, a % b, b);
};
/** The key of n/d: in the form `as`, or in any form when none is asked for. */
const fracKey = (n, d, as) => {
  const { k } = frac(n, d, as);
  return {
    a: n / d,
    k: as ? k : { allow_fraction: true, ...(k.tolerance ? { tolerance: k.tolerance } : {}) },
  };
};

lesson('7:7-1-0a');
num(
  1,
  [
    [7, 20, 0.35],
    [9, 25, 0.36],
    [13, 40, 0.325],
    [11, 16, 0.6875],
  ],
  (n, d, v) => [
    `Write $${fr(n, d)}$ as a decimal.`,
    v,
    r`A fraction is a division: $${n} \div ${d}$.¶Write $${n}$ as $${n}.0000$ and divide until nothing is left. The division ends, so this is a terminating decimal.`,
    { form: 'decimal' },
  ],
);
mc(
  1,
  [
    [
      [7, 8],
      [4, 5],
      [5, 6],
      [3, 4],
    ],
    [
      [3, 5],
      [5, 9],
      [1, 2],
      [7, 12],
    ],
    [
      [11, 20],
      [1, 2],
      [6, 11],
      [8, 15],
    ],
    [
      [9, 10],
      [8, 9],
      [17, 20],
      [7, 8],
    ],
  ],
  (...f) => [
    'Change the fractions to decimals. Which one is the greatest?',
    [...f].sort((a, b) => b[0] / b[1] - a[0] / a[1]).map(([n, d]) => `$${fr(n, d)}$`),
    r`Divide the top by the bottom for each one, to three decimal places, and compare place by place.¶${[
      ...f,
    ]
      .sort((a, b) => b[0] / b[1] - a[0] / a[1])
      .map(
        ([n, d]) =>
          `$${fr(n, d)} ${R(n / d) === Number((n / d).toFixed(3)) ? '=' : r`\approx`} ${Number((n / d).toFixed(3))}$`,
      )
      .join(', ')}.`,
  ],
);
num(
  2,
  [
    [24, 9],
    [50, 18],
    [32, 20],
    [40, 26],
  ],
  (t, b) => [
    `There are $${t}$ seats on a small bus, and $${b}$ of them are taken. What fraction of the seats is free? Give your answer as a decimal.`,
    (t - b) / t,
    r`First find how many seats are free: $${t} - ${b} = ${t - b}$.¶The fraction is $${fr(t - b, t)}$. Divide: $${t - b} \div ${t} = ${(t - b) / t}$.`,
    { form: 'decimal' },
  ],
);

lesson('7:7-1-0b');
mc(
  1,
  [
    [5, 11, r`0.\dot{4}\dot{5}`, r`0.4\dot{5}`, '0.45', r`0.\dot{5}\dot{4}`, '0.4545...'],
    [7, 9, r`0.\dot{7}`, '0.7', r`0.\dot{7}\dot{9}`, r`0.\dot{9}`, '0.777...'],
    [5, 12, r`0.41\dot{6}`, r`0.\dot{4}1\dot{6}`, r`0.4\dot{1}\dot{6}`, '0.416', '0.41666...'],
    [4, 15, r`0.2\dot{6}`, r`0.\dot{2}\dot{6}`, '0.26', r`0.\dot{2}6`, '0.2666...'],
  ],
  (n, d, a, b, c, e, long) => [
    `Which decimal is equal to $${fr(n, d)}$?`,
    [a, b, c, e].map((x) => `$${x}$`),
    r`Divide: $${n} \div ${d} = ${long}$¶See which digits repeat. The dots go over the first and the last digit of the part that repeats, and only there.`,
  ],
);

lesson('7:7-2-0a');
mc(
  1,
  [
    [
      [5, 8],
      [7, 12],
    ],
    [
      [7, 10],
      [11, 15],
    ],
    [
      [5, 6],
      [7, 9],
    ],
    [
      [3, 7],
      [2, 5],
    ],
  ],
  ([a, b], [c, d]) => {
    const first = a / b > c / d;
    const l = (b * d) / gcd(b, d);
    return [
      `Which sentence about $${fr(a, b)}$ and $${fr(c, d)}$ is true?`,
      [
        `$${fr(a, b)} ${first ? '>' : '<'} ${fr(c, d)}$`,
        `$${fr(a, b)} ${first ? '<' : '>'} ${fr(c, d)}$`,
        `$${fr(a, b)} = ${fr(c, d)}$`,
        'You cannot compare them',
      ],
      r`Write both with the same denominator, then compare the numerators.¶The lowest common denominator is $${l}$: $${fr(a, b)} = ${fr((a * l) / b, l)}$ and $${fr(c, d)} = ${fr((c * l) / d, l)}$.`,
    ];
  },
);
mc(
  1,
  [
    [
      [5, 4],
      [4, 3],
      [7, 6],
      [3, 2],
    ],
    [
      [7, 5],
      [5, 3],
      [3, 2],
      [9, 10],
    ],
    [
      [11, 4],
      [8, 3],
      [5, 2],
      [13, 6],
    ],
    [
      [9, 4],
      [7, 3],
      [12, 5],
      [13, 6],
    ],
  ],
  (...f) => {
    const s = [...f].sort((a, b) => a[0] / a[1] - b[0] / b[1]);
    return [
      `Which of these numbers is the smallest?`,
      s.map(([n, d]) => `$-${fr(n, d)}$`).reverse(),
      r`All are negative, so the one furthest from zero is the smallest. Write each as a mixed number, or change them to decimals, without the sign.¶${s.map(([n, d]) => `$${fr(n, d)} ${Number.isInteger((n / d) * 1000) ? '=' : r`\approx`} ${Number((n / d).toFixed(3))}$`).join(', ')}. The greatest of these becomes the smallest when it is negative.`,
    ];
  },
);
mc(
  1,
  [
    [
      [2, 3],
      [3, 5],
      [7, 10],
    ],
    [
      [3, 4],
      [5, 6],
      [7, 12],
    ],
    [
      [5, 8],
      [1, 2],
      [9, 16],
    ],
    [
      [4, 9],
      [1, 3],
      [7, 18],
    ],
  ],
  (...f) => {
    const s = [...f].sort((a, b) => a[0] / a[1] - b[0] / b[1]);
    const show = (o) => o.map(([n, d]) => `$${fr(n, d)}$`).join(', ');
    const l = f.reduce((m, [, d]) => (m * d) / gcd(m, d), 1);
    return [
      'Which list is in order, starting with the smallest?',
      [show(s), show([...s].reverse()), show([s[1], s[0], s[2]]), show([s[0], s[2], s[1]])],
      r`Write all three with one common denominator.¶With $${l}$: ${s.map(([n, d]) => `$${fr(n, d)} = ${fr((n * l) / d, l)}$`).join(', ')}. Now compare the numerators.`,
    ];
  },
);
mc(
  1,
  [
    ['Aya', 18, 25, 'Ziad', 7, 10, 'Lina', 71, 'Aya'],
    ['Samir', 33, 50, 'Hoda', 13, 20, 'Adam', 64, 'Samir'],
    ['Maya', 4, 5, 'Omar', 21, 25, 'Dalia', 82, 'Omar'],
    ['Tarek', 9, 20, 'Jana', 23, 50, 'Malak', 47, 'Malak'],
  ],
  (a, n1, d1, b, n2, d2, c, p, best) => [
    `${a} gets $${fr(n1, d1)}$ of the marks in a test, ${b} gets $${fr(n2, d2)}$ and ${c} gets $${p}\\%$. Who has the best result?`,
    [best, ...[a, b, c].filter((x) => x !== best), 'Two of them are equal'],
    r`Change the fractions to percentages: write them with the denominator $100$.¶${a}: $${(n1 * 100) / d1}\%$, ${b}: $${(n2 * 100) / d2}\%$, ${c}: $${p}\%$.`,
  ],
);

const sub = (w1, n1, d1, w2, n2, d2) => {
  const l = (d1 * d2) / gcd(d1, d2);
  const a = (w1 * d1 + n1) * (l / d1);
  const b = (w2 * d2 + n2) * (l / d2);
  return { l, a, b };
};
lesson('7:7-3-0a');
num(
  2,
  [
    [6, 1, 5, 2, 3, 5],
    [7, 2, 9, 4, 5, 9],
    [5, 1, 8, 1, 5, 8],
    [9, 3, 10, 3, 7, 10],
  ],
  (w1, n1, d, w2, n2) => {
    const { a, b } = sub(w1, n1, d, w2, n2, d);
    const { a: v, k } = fracKey(a - b, d, 'mixed_number');
    return [
      `Work out $${mix(w1, n1, d)} - ${mix(w2, n2, d)}$. Give your answer as a mixed number in its simplest form.`,
      v,
      r`The second fraction is greater than the first, so write both as improper fractions.¶$${fr(a, d)} - ${fr(b, d)} = ${fr(a - b, d)}$.¶Change back to a mixed number, and simplify if you can.`,
      k,
    ];
  },
);
num(
  3,
  [
    [8, 1, 2, 3, 2, 3],
    [6, 1, 4, 2, 5, 6],
    [10, 2, 5, 4, 1, 2],
    [7, 1, 6, 5, 3, 4],
  ],
  (...v) => {
    const { l, a, b } = sub(...v);
    const { a: x, k } = fracKey(a - b, l, 'mixed_number');
    return [
      `A rope is $${mix(v[0], v[1], v[2])}$ m long. A piece of $${mix(v[3], v[4], v[5])}$ m is cut off. How many metres are left? Give your answer as a mixed number in its simplest form.`,
      x,
      r`Subtract. First write both as improper fractions with a common denominator, $${l}$.¶$${fr(a, l)} - ${fr(b, l)} = ${fr(a - b, l)}$.¶Then change the answer to a mixed number.`,
      { ...k, units: ['m', 'metres', 'meters'], unit_asked: true },
    ];
  },
);
mc(
  1,
  [
    [
      r`4\frac{1}{3} - 1\frac{2}{3}`,
      r`2\frac{2}{3}`,
      r`3\frac{1}{3}`,
      r`3\frac{2}{3}`,
      r`2\frac{1}{3}`,
      'He took the smaller fraction from the greater one. The whole number must give one whole to the thirds first: $3\\frac{4}{3} - 1\\frac{2}{3}$.',
    ],
    [
      r`5\frac{1}{5} - 2\frac{4}{5}`,
      r`2\frac{2}{5}`,
      r`3\frac{3}{5}`,
      r`3\frac{2}{5}`,
      r`2\frac{3}{5}`,
      'He took the smaller fraction from the greater one. The whole number must give one whole to the fifths first: $4\\frac{6}{5} - 2\\frac{4}{5}$.',
    ],
    [
      r`7\frac{2}{7} - 3\frac{5}{7}`,
      r`3\frac{4}{7}`,
      r`4\frac{3}{7}`,
      r`4\frac{4}{7}`,
      r`3\frac{3}{7}`,
      'He took the smaller fraction from the greater one. The whole number must give one whole to the sevenths first: $6\\frac{9}{7} - 3\\frac{5}{7}$.',
    ],
    [
      r`6\frac{1}{9} - 1\frac{5}{9}`,
      r`4\frac{5}{9}`,
      r`5\frac{4}{9}`,
      r`5\frac{5}{9}`,
      r`4\frac{4}{9}`,
      'He took the smaller fraction from the greater one. The whole number must give one whole to the ninths first: $5\\frac{10}{9} - 1\\frac{5}{9}$.',
    ],
  ],
  (e, a, b, c, d, why) => [
    `Youssef works out $${e}$ and gets $${b}$. His answer is wrong. What is the right answer?`,
    [a, b, c, d].map((x) => `$${x}$`),
    `Look at the two fraction parts. The one you take away is greater.¶${why}`,
  ],
);

lesson('7:7-4-0a');
num(
  1,
  [
    [3, 2, 1, 5],
    [5, 1, 2, 11],
    [4, 3, 1, 9],
    [2, 5, 3, 8],
  ],
  (k, w, n, d) => {
    const { a, k: key } = fracKey(k * (w * d + n), d);
    return [
      r`Work out $${k} \times ${mix(w, n, d)}$.`,
      a,
      r`Split the mixed number: multiply the whole part and the fraction part by $${k}$, then add.¶$${k} \times ${w} = ${k * w}$ and $${k} \times ${fr(n, d)} = ${fr(k * n, d)}$.`,
      key,
    ];
  },
);
num(
  2,
  [
    [8, 2, 5, 6],
    [10, 1, 3, 4],
    [6, 3, 4, 9],
    [12, 1, 7, 8],
  ],
  (k, w, n, d) => {
    const { a, k: key } = fracKey(k * (w * d + n), d, 'mixed_number');
    return [
      r`Work out $${k} \times ${mix(w, n, d)}$. Give your answer as a mixed number in its simplest form.`,
      a,
      r`Multiply the two parts by $${k}$: $${k} \times ${w} = ${k * w}$ and $${k} \times ${fr(n, d)} = ${fr(k * n, d)} = ${asMixed(k * n, d)}$.¶Then add the two results.`,
      key,
    ];
  },
);
num(
  2,
  [
    [6, 2, 1, 4, 'flour', 'cake'],
    [9, 1, 2, 3, 'milk', 'bowl'],
    [4, 3, 3, 8, 'cloth', 'curtain'],
    [14, 2, 2, 7, 'sand', 'box'],
  ],
  (k, w, n, d, x, y) => {
    const { a, k: key } = fracKey(k * (w * d + n), d);
    return [
      `One ${y} needs $${mix(w, n, d)}$ ${x === 'flour' ? 'cups of flour' : x === 'milk' ? 'cups of milk' : x === 'cloth' ? 'metres of cloth' : 'buckets of sand'}. How many ${x === 'cloth' ? 'metres' : x === 'sand' ? 'buckets' : 'cups'} do $${k}$ of them need?`,
      a,
      r`Multiply the amount for one by $${k}$. Work with the whole part and the fraction part apart.¶$${k} \times ${w} = ${k * w}$ and $${k} \times ${fr(n, d)} = ${asMixed(k * n, d)}$. Then add.`,
      { ...key, units: [x === 'cloth' ? 'metres' : x === 'sand' ? 'buckets' : 'cups'] },
    ];
  },
);
mc(
  1,
  [
    [7, 3, 1, 2],
    [5, 4, 2, 3],
    [9, 2, 1, 5],
    [6, 5, 3, 4],
  ],
  (k, w, n, d) => [
    r`Without working it out exactly: between which two whole numbers is $${k} \times ${mix(w, n, d)}$?`,
    [
      [k * w, k * (w + 1)],
      [k * (w + 1), k * (w + 2)],
      [k * (w - 1), k * w],
      [w * d, w * d + 2],
    ].map(([a, b]) => `$${a}$ and $${b}$`),
    r`The mixed number is between $${w}$ and $${w + 1}$.¶So multiply both of these by $${k}$: $${k} \times ${w} = ${k * w}$ and $${k} \times ${w + 1} = ${k * (w + 1)}$.`,
  ],
);

lesson('7:7-5-0a');
num(
  1,
  [
    [6, 1, 4],
    [9, 1, 5],
    [12, 1, 3],
    [7, 1, 8],
  ],
  (a, n, d) => [
    r`Work out $${a} \div ${fr(n, d)}$.`,
    a * d,
    r`Ask how many pieces of size $${fr(n, d)}$ fit into $${a}$. In one whole there are $${d}$ of them.¶So multiply: $${a} \times ${d} = ${a * d}$. The answer is greater than $${a}$.`,
  ],
);
num(
  1,
  [
    [8, 2, 3],
    [15, 5, 6],
    [18, 3, 7],
    [20, 4, 5],
  ],
  (a, n, d) => [
    r`Work out $${a} \div ${fr(n, d)}$.`,
    (a * d) / n,
    r`Dividing by a fraction is the same as multiplying by its reciprocal, the fraction upside down.¶$${a} \times ${fr(d, n)} = ${fr(a * d, n)}$. Then simplify.`,
  ],
);
num(
  2,
  [
    [5, 3, 4],
    [7, 2, 5],
    [4, 6, 7],
    [9, 5, 8],
  ],
  (a, n, d) => {
    const { a: v, k } = fracKey(a * d, n, 'mixed_number');
    return [
      r`Work out $${a} \div ${fr(n, d)}$. Give your answer as a mixed number in its simplest form.`,
      v,
      r`Multiply by the reciprocal: $${a} \times ${fr(d, n)} = ${fr(a * d, n)}$.¶Then divide $${a * d}$ by $${n}$ to get the whole part, and keep the rest as a fraction.`,
      k,
    ];
  },
);
mc(
  1,
  [
    [
      r`10 \div \frac{2}{5}`,
      r`10 \times \frac{5}{2}`,
      r`10 \times \frac{2}{5}`,
      r`\frac{1}{10} \times \frac{2}{5}`,
      r`10 \div \frac{5}{2}`,
    ],
    [
      r`6 \div \frac{3}{8}`,
      r`6 \times \frac{8}{3}`,
      r`6 \times \frac{3}{8}`,
      r`\frac{1}{6} \times \frac{3}{8}`,
      r`6 \div \frac{8}{3}`,
    ],
    [
      r`14 \div \frac{7}{9}`,
      r`14 \times \frac{9}{7}`,
      r`14 \times \frac{7}{9}`,
      r`\frac{1}{14} \times \frac{7}{9}`,
      r`14 \div \frac{9}{7}`,
    ],
    [
      r`5 \div \frac{4}{3}`,
      r`5 \times \frac{3}{4}`,
      r`5 \times \frac{4}{3}`,
      r`\frac{1}{5} \times \frac{4}{3}`,
      r`5 \div \frac{3}{4}`,
    ],
  ],
  (e, ...m) => [
    `Which calculation has the same answer as $${e}$?`,
    m.map((x) => `$${x}$`),
    r`Keep the first number. Change the division to a multiplication, and turn the second number upside down.¶Only the number after the division sign is turned.`,
  ],
);

lesson('8:8-1-0a');
num(
  1,
  [
    [9, 'lines of symmetry'],
    [12, 'lines of symmetry'],
    [15, 'lines of symmetry'],
    [20, 'lines of symmetry'],
  ],
  (n) => [
    `How many lines of symmetry does a regular polygon with $${n}$ sides have?`,
    n,
    r`Each line of symmetry of a regular polygon goes through its centre.¶There is one for each side, whether the number of sides is odd or even.`,
    { units: ['lines', 'lines of symmetry'] },
  ],
);
num(2, [[8], [9], [10], [12]], (n) => [
  `A regular polygon with $${n}$ sides is turned about its centre until it looks the same again for the first time.¶Through how many degrees is it turned?`,
  360 / n,
  r`Its order of rotational symmetry is equal to its number of sides, so it looks the same $${n}$ times in a whole turn.¶The turns are equal: $360 \div ${n} = ${360 / n}$.`,
  { units: DEG_UNITS },
]);

lesson('8:8-1-0b');
mc(
  1,
  [
    [
      'All four sides are equal, but the angles are not right angles.',
      'Rhombus',
      'Square',
      'Rectangle',
      'Kite',
    ],
    [
      'It has exactly one pair of parallel sides.',
      'Trapezium',
      'Parallelogram',
      'Rhombus',
      'Rectangle',
    ],
    [
      'It has two pairs of equal sides next to each other, and no parallel sides.',
      'Kite',
      'Parallelogram',
      'Trapezium',
      'Rectangle',
    ],
    [
      'Its opposite sides are equal and its angles are right angles, but its sides are not all equal.',
      'Rectangle',
      'Square',
      'Rhombus',
      'Kite',
    ],
  ],
  (d, ...m) => [
    `${d} Which quadrilateral is it?`,
    m,
    `Check the sides first: which are equal, and which are parallel? Then check the angles.¶Cross out each name that breaks one of the facts.`,
  ],
);

lesson('8:8-1-0c');
mc(1, [
  [
    'Every square is also a …',
    [
      'rhombus',
      'trapezium with one pair of parallel sides',
      'kite with no parallel sides',
      'triangle',
    ],
    r`A special case has all the properties of the bigger group.¶A rhombus is a quadrilateral with four equal sides. A square has four equal sides too, and right angles as well.`,
  ],
  [
    'Every rectangle is also a …',
    ['parallelogram', 'square', 'rhombus', 'kite'],
    r`A parallelogram has two pairs of parallel sides. Nothing is said about its angles.¶A rectangle has two pairs of parallel sides, so it belongs to this group.`,
  ],
  [
    'Every rhombus is also a …',
    ['parallelogram', 'square', 'rectangle', 'trapezium with one pair of parallel sides'],
    r`Opposite sides of a rhombus are parallel.¶So it has two pairs of parallel sides. It need not have right angles, so it is not always a square or a rectangle.`,
  ],
  [
    'Which shape is a rectangle and also a rhombus?',
    ['Square', 'Kite', 'Parallelogram', 'Trapezium'],
    r`It needs four right angles, like every rectangle, and four equal sides, like every rhombus.¶Only one quadrilateral has both.`,
  ],
]);
mc(1, [
  [
    'Mariam says: "A parallelogram is a special rectangle." Is she right?',
    [
      'No, a rectangle is a special parallelogram',
      'Yes, both have parallel sides',
      'Yes, both have four right angles',
      'No, they have nothing in common',
    ],
    r`The special one has all the properties of the other, and something more.¶A rectangle has the parallel sides of a parallelogram, and right angles as well.`,
  ],
  [
    'Hassan says: "A rhombus with one right angle is a square." Is he right?',
    [
      'Yes, then all its angles are right angles',
      'No, its sides can still be different',
      'No, its other angles can still be different',
      'Yes, every rhombus is a square',
    ],
    r`In a rhombus opposite angles are equal, and angles next to each other add up to $180^\circ$.¶So one right angle makes all four right angles. The four sides are equal already.`,
  ],
  [
    'Nada says: "All quadrilaterals with four equal angles are squares." Is she right?',
    [
      'No, a rectangle has four equal angles too',
      'Yes, four equal angles mean four equal sides',
      'No, a rhombus has four equal angles too',
      'Yes, only a square has right angles',
    ],
    r`Four equal angles are $360 \div 4 = 90$ degrees each.¶Look for another shape with four right angles. Its sides need not be equal.`,
  ],
  [
    'Which statement is true?',
    [
      'A square is a rectangle',
      'A rectangle is a square',
      'A kite is a parallelogram',
      'A trapezium is a rhombus',
    ],
    r`Ask whether the first shape always has every property of the second.¶A square always has four right angles and two pairs of parallel sides, and that is all a rectangle needs.`,
  ],
]);
mc(
  1,
  [
    [
      'All angles are $90^\\circ$? Yes. All sides are equal? No.',
      'Rectangle',
      'Square',
      'Rhombus',
      'Parallelogram',
    ],
    [
      'All angles are $90^\\circ$? No. Two pairs of parallel sides? Yes. All sides are equal? Yes.',
      'Rhombus',
      'Square',
      'Rectangle',
      'Kite',
    ],
    [
      'All angles are $90^\\circ$? No. Two pairs of parallel sides? Yes. All sides are equal? No.',
      'Parallelogram',
      'Rhombus',
      'Rectangle',
      'Trapezium',
    ],
    [
      'All angles are $90^\\circ$? Yes. All sides are equal? Yes.',
      'Square',
      'Rectangle',
      'Rhombus',
      'Kite',
    ],
  ],
  (q, ...m) => [
    `Omar sorts quadrilaterals with questions. One of them gets these answers.¶${q}¶Which quadrilateral is it?`,
    m,
    `Follow the answers in order. Each one leaves fewer shapes.¶The right angles leave squares and rectangles. Without them, look at the parallel sides, then at the lengths.`,
  ],
);

lesson('8:8-2-0a');
mc(
  1,
  [
    [
      'the distance from the centre of a circle to its edge',
      'Radius',
      'Diameter',
      'Chord',
      'Circumference',
    ],
    ['the distance all the way round a circle', 'Circumference', 'Diameter', 'Area', 'Arc'],
    [
      'a straight line from edge to edge through the centre',
      'Diameter',
      'Radius',
      'Tangent',
      'Arc',
    ],
    [
      'a straight line from edge to edge that does not go through the centre',
      'Chord',
      'Diameter',
      'Radius',
      'Tangent',
    ],
  ],
  (w, ...m) => [
    `What is the name of ${w}?`,
    m,
    `Ask two things: does it go through the centre, and is it straight or curved?¶The radius and the diameter both touch the centre. The distance round the edge is curved.`,
  ],
);
mc(1, [
  [
    'What does the number $\\pi$ tell you about every circle?',
    [
      r`How many times the diameter fits round the circle`,
      'How many times the radius fits round the circle',
      'How long the diameter is',
      'How many degrees the circle has',
    ],
    r`Divide the circumference of any circle by its diameter. You always get the same number, a little more than $3$.¶The radius fits twice as often, because it is half as long.`,
  ],
  [
    'The diameter of a circle is $20$ cm. About how long is its circumference?',
    ['$60$ cm', '$40$ cm', '$20$ cm', '$120$ cm'],
    r`The circumference is a little more than three diameters.¶So multiply the diameter by $3$ for an estimate.`,
  ],
  [
    r`A wheel has a circumference of $150$ cm. About how long is its diameter?`,
    ['$50$ cm', '$75$ cm', '$450$ cm', '$25$ cm'],
    r`The circumference is about three times the diameter.¶So divide the circumference by $3$ for an estimate.`,
  ],
  [
    'The radius of a circle is $4$ cm. What is its diameter?',
    ['$8$ cm', '$2$ cm', '$4$ cm', '$12$ cm'],
    r`The diameter goes from edge to edge through the centre.¶It is made of two radii, so double the radius.`,
  ],
]);

lesson('8:8-2-0b');
const circ = (rad, show) => ({
  kind: 'shape',
  unit: 'cm',
  parts: [{ shape: 'circle', at: [rad, rad], radius: rad }],
  round: [{ part: 0, show }],
});
num(1, [[7], [12], [4.5], [20]], (d) => [
  'Work out the circumference of the circle. Use $3.14$ for $\\pi$.',
  R(3.14 * d),
  r`The diameter is given, and the circumference is $\pi$ times the diameter.¶$3.14 \times ${d} = ${R(3.14 * d)}$.`,
  { units: ['cm'] },
  { f: circ(d / 2, 'diameter'), c: { by_eye: `3.14*${d} = ${R(3.14 * d)}` }, calc: true },
]);
num(2, [[6], [3.5], [11], [8]], (rad) => [
  'Work out the circumference of the circle. Use $3.14$ for $\\pi$.',
  R(6.28 * rad),
  r`The radius is given, so double it first to get the diameter: $2 \times ${rad} = ${2 * rad}$.¶Then multiply by $\pi$: $3.14 \times ${2 * rad} = ${R(6.28 * rad)}$.`,
  { units: ['cm'] },
  { f: circ(rad, 'radius'), c: { by_eye: `3.14*2*${rad} = ${R(6.28 * rad)}` }, calc: true },
]);

lesson('8:8-2-0c');
num(1, [[31.4], [62.8], [47.1], [15.7]], (c) => [
  `The circumference of a circle is $${c}$ cm. Work out its diameter, in cm. Use $3.14$ for $\\pi$.`,
  R(c / 3.14),
  r`The circumference is $\pi$ times the diameter, so undo the multiplication.¶$${c} \div 3.14 = ${R(c / 3.14)}$. Half of this would be the radius.`,
  { units: ['cm'] },
  { calc: true },
]);

lesson('8:8-2-0d');
const half = (rad) => ({
  kind: 'shape',
  unit: 'cm',
  parts: [{ shape: 'semicircle', radius: rad }],
  round: [{ part: 0, show: 'diameter' }],
});
const quarter = (rad) => ({
  kind: 'shape',
  unit: 'cm',
  parts: [{ shape: 'quarter', radius: rad }],
  round: [{ part: 0, show: 'radius' }],
});
num(2, [[5], [10], [3], [7.5]], (rad) => {
  const a = R(3.14 * rad + 2 * rad);
  return [
    'Work out the perimeter of the semicircle. Use $3.14$ for $\\pi$.',
    a,
    r`The perimeter has two parts: half of the circumference, and the straight side.¶The curve is $3.14 \times ${2 * rad} \div 2 = ${R(3.14 * rad)}$. The straight side is the diameter, $${2 * rad}$.¶Add them.`,
    { units: ['cm'] },
    { f: half(rad), c: { by_eye: `3.14*${2 * rad}/2 + ${2 * rad} = ${a}` }, calc: true },
  ];
});
num(3, [[8], [10], [6], [20]], (rad) => {
  const a = R((6.28 * rad) / 4 + 2 * rad);
  return [
    'Work out the perimeter of the quarter circle. Use $3.14$ for $\\pi$.',
    a,
    r`The perimeter has three parts: a quarter of the circumference, and two straight sides.¶The curve is $3.14 \times ${2 * rad} \div 4 = ${R((6.28 * rad) / 4)}$. Each straight side is the radius, $${rad}$.¶Add all three.`,
    { units: ['cm'] },
    { f: quarter(rad), c: { by_eye: `3.14*${2 * rad}/4 + 2*${rad} = ${a}` }, calc: true },
  ];
});
mc(1, [
  [
    'Farah works out the perimeter of a semicircle as half of the circumference only. What did she forget?',
    [
      'The straight side',
      'The other half of the curve',
      'The radius on each side',
      'To double her answer',
    ],
    r`The perimeter is the whole way round the shape.¶Walk along the curve, and you are at the other end of the diameter. You still have to walk back.`,
  ],
  [
    'How many radii are part of the perimeter of a quarter circle?',
    ['$2$', '$1$', '$4$', '$0$'],
    r`Picture a quarter of a round cake, and go round its edge.¶There is one curve, and a straight cut on each side from the edge to the centre.`,
  ],
  [
    'The perimeter of which shape needs half of the circumference and one diameter?',
    ['A semicircle', 'A quarter circle', 'A whole circle', 'Three quarters of a circle'],
    r`Half of the circumference is the curve of half a circle.¶Its straight side goes from edge to edge through the centre, so it is a diameter.`,
  ],
  [
    'The curve of a quarter circle is $15.7$ cm long and its radius is $10$ cm. What is its perimeter?',
    ['$35.7$ cm', '$25.7$ cm', '$15.7$ cm', '$62.8$ cm'],
    r`Add all the edges: the curve and the two straight sides.¶Each straight side is a radius: $15.7 + 10 + 10$.`,
  ],
]);

const cubes = (heights) => ({ kind: 'solid', solid: { form: 'cubes', heights, paper: true } });
lesson('8:8-3-0b');
num(
  1,
  [
    [
      [
        [2, 1, 1],
        [1, 0, 0],
      ],
    ],
    [
      [
        [3, 1],
        [1, 1],
      ],
    ],
    [
      [
        [1, 2, 1],
        [1, 0, 1],
      ],
    ],
    [
      [
        [2, 2, 1],
        [1, 1, 0],
      ],
    ],
  ],
  (h) => {
    const n = h.flat().filter((x) => x > 0).length;
    return [
      'The shape is made from cubes with edges of $1$ cm. No cubes are hidden.¶How many squares are in its plan view?',
      n,
      r`The plan view is what you see from straight above. A tower of cubes shows only one square, however high it is.¶So count the places where at least one cube stands.`,
      { units: ['squares'] },
      { f: cubes(h), c: { measure: 'plan_squares' } },
    ];
  },
);
mc(
  1,
  [
    [
      'a cylinder that stands on its circular base',
      'A circle',
      'A rectangle',
      'A triangle',
      'A semicircle',
      'plan view',
    ],
    [
      'a cylinder that stands on its circular base',
      'A rectangle',
      'A circle',
      'A triangle',
      'An oval',
      'front elevation',
    ],
    [
      'a pyramid that stands on its square base',
      'A triangle',
      'A square',
      'A rectangle',
      'A circle',
      'front elevation',
    ],
    [
      'a cone that stands on its circular base',
      'A triangle',
      'A circle',
      'A rectangle',
      'A semicircle',
      'side elevation',
    ],
  ],
  (s, a, b, c, d, v) => [
    `What shape is the ${v} of ${s}?`,
    [a, b, c, d],
    `The plan is the view from above. The front and the side elevation are the views from the front and from the side.¶Imagine that you look straight at the solid from there, and think only of its outline.`,
  ],
);
num(
  1,
  [
    [
      [
        [2, 1],
        [1, 1],
      ],
      5,
    ],
    [
      [
        [3, 1, 1],
        [1, 0, 0],
      ],
      6,
    ],
    [
      [
        [2, 2],
        [1, 0],
      ],
      5,
    ],
    [
      [
        [1, 3],
        [1, 1],
      ],
      6,
    ],
  ],
  (h, n) => [
    'The shape is made from cubes. No cubes are hidden.¶How many cubes are in the shape?',
    n,
    r`Count the towers one at a time: how many cubes stand in each place?¶Remember that a cube in an upper layer has cubes below it. Then add the towers.`,
    { units: ['cubes'] },
    { f: cubes(h), c: { measure: 'cubes' } },
  ],
);

lesson('8:8-3-0c');
num(
  1,
  [
    [1, 5, 30],
    [1, 20, 140],
    [1, 4, 26],
    [1, 50, 350],
  ],
  (a, k, len) => [
    `The front elevation of a box is drawn with a scale of $${a} : ${k}$. The real box is $${len}$ cm wide. How wide is the drawing, in cm?`,
    len / k,
    r`The scale says that $1$ cm on the drawing is $${k}$ cm on the real box. The drawing is smaller, so divide.¶$${len} \div ${k} = ${len / k}$.`,
    { units: ['cm'] },
  ],
);
num(
  2,
  [
    [2.4, 40, 6],
    [3, 50, 6],
    [1.8, 20, 9],
    [4.5, 90, 5],
  ],
  (m, k, a) => [
    `A shed is $${m}$ m high. Its side elevation is drawn with a scale of $1 : ${k}$. How high is the drawing, in cm?`,
    a,
    r`Change the height to centimetres first: $${m} \times 100 = ${m * 100}$.¶Then divide by the scale: $${m * 100} \div ${k} = ${a}$.`,
    { units: ['cm'] },
  ],
);
num(
  2,
  [
    [6, 120],
    [7, 175],
    [9, 90],
    [5, 200],
  ],
  (d, l) => [
    `On a plan, a table is $${d}$ cm long. The real table is $${l}$ cm long, and the scale is $1 : n$.¶Work out the value of $n$.`,
    l / d,
    r`The scale tells how many centimetres one centimetre of the drawing stands for.¶Divide the real length by the length on the plan: $${l} \div ${d} = ${l / d}$.`,
  ],
);
mc(1, [
  [
    'A box is $20$ cm long, $12$ cm wide and $8$ cm high. What is the size of its plan view with a scale of $1 : 4$?',
    ['$5$ cm by $3$ cm', '$5$ cm by $2$ cm', '$3$ cm by $2$ cm', '$80$ cm by $48$ cm'],
    r`The plan view is the view from above, so it shows the length and the width, not the height.¶Divide both by $4$.`,
  ],
  [
    'A box is $30$ cm long, $20$ cm wide and $10$ cm high. What is the size of its front elevation with a scale of $1 : 5$? The long side is in front.',
    ['$6$ cm by $2$ cm', '$6$ cm by $4$ cm', '$4$ cm by $2$ cm', '$150$ cm by $50$ cm'],
    r`The front elevation shows the length and the height.¶Divide both by $5$.`,
  ],
  [
    'A cylinder has a diameter of $16$ cm and a height of $24$ cm. What is its plan view with a scale of $1 : 2$?',
    [
      'A circle with a diameter of $8$ cm',
      'A circle with a radius of $8$ cm',
      'A rectangle of $8$ cm by $12$ cm',
      'A circle with a diameter of $32$ cm',
    ],
    r`From above, the cylinder is a circle. The height is not seen.¶Halve the diameter for the scale.`,
  ],
  [
    'A plan is drawn with a scale of $1 : 100$. What is $1$ cm on the plan in real life?',
    ['$1$ m', '$10$ m', '$1$ km', '$10$ cm'],
    r`Both numbers of the scale have the same unit.¶So $1$ cm stands for $100$ cm. Change that to metres.`,
  ],
]);
