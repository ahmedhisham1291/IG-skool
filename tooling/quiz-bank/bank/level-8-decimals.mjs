// Level 8, chapters 3 and 4: place value and decimals.
import { R } from '../../exam-bank/lib.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const br = (n) => (n < 0 ? `(${n})` : `${n}`);

lesson('3:3-1-0a');
mc(
  1,
  [
    [52, 0.1, 5.2, 0.52, 520],
    [307, 0.01, 3.07, 30.7, 0.307],
    [8.4, 0.1, 0.84, 84, 0.084],
    [60, 0.01, 0.6, 6, 0.06],
  ],
  (a, k, b, c, d) => [
    r`$${a} \times \square = ${b}$¶Which number goes in the box?`,
    [`$${k}$`, `$${k === 0.1 ? 0.01 : 0.1}$`, '$10$', '$100$'],
    r`The answer is smaller than $${a}$, so the box holds a number less than $1$. See how many places the digits moved.¶One place is $\times 0.1$, two places are $\times 0.01$. Here $${a} \div ${Math.round(a / b)} = ${b}$.`,
  ],
);

lesson('4:4-1-0a');
mc(
  1,
  [
    [6.07, 6.7, 6.077, 6.1],
    [3.45, 3.5, 3.405, 3.054],
    [0.9, 0.91, 0.19, 0.091],
    [12.3, 12.33, 12.033, 12.303],
  ],
  (...v) => {
    const s = [...v].sort((a, b) => b - a);
    return [
      `Which number is the greatest?`,
      [s[0], ...s.slice(1)].map((x) => `$${x}$`),
      r`The whole-number parts are equal, so compare the tenths, then the hundredths, then the thousandths.¶Write zeros at the end to make the numbers equally long: ${s.map((x) => `$${x.toFixed(3)}$`).join(', ')}. More digits do not make a number greater.`,
    ];
  },
);
mc(
  1,
  [
    [-4.3, -4.9, -4.35, -4.09],
    [-0.6, -0.65, -0.06, -0.5],
    [-7.12, -7.2, -7.02, -7.1],
    [-2.8, -2.08, -2.81, -2.18],
  ],
  (...v) => {
    const s = [...v].sort((a, b) => a - b);
    return [
      `Which number is the smallest?`,
      s.map((x) => `$${x}$`),
      r`For negative numbers the order turns round: the one that is furthest from zero is the smallest.¶Without the signs, $${-s[0]}$ is the greatest, so $${s[0]}$ is the furthest to the left on a number line.`,
    ];
  },
);
mc(
  1,
  [
    ['3.4 kg', '620 g', '0.9 kg', '3050 g', 'grams', '3400 g, 620 g, 900 g and 3050 g'],
    ['1.25 m', '98 cm', '0.7 m', '119 cm', 'centimetres', '125 cm, 98 cm, 70 cm and 119 cm'],
    ['2.06 km', '1990 m', '0.85 km', '2006 m', 'metres', '2060 m, 1990 m, 850 m and 2006 m'],
    [
      '0.48 litres',
      '395 ml',
      '0.4 litres',
      '440 ml',
      'millilitres',
      '480 ml, 395 ml, 400 ml and 440 ml',
    ],
  ],
  (a, b, c, d, u, s) => [
    `Which amount is the greatest?`,
    [a, b, c, d],
    `The units are different, so change all the amounts to ${u} first.¶They are ${s}.`,
  ],
);
num(
  2,
  [
    [2.36, 2.41],
    [5.08, 5.15],
    [-1.3, -1.24],
    [0.95, 1.02],
  ],
  (a, b) => [
    r`A number has exactly two decimal places when it is written, and it is greater than $${a}$ and less than $${b}$.¶How many such numbers are there? Count numbers such as $1.50$ too.`,
    Math.round((b - a) * 100) - 1,
    r`Count in hundredths. The first one is $0.01$ more than $${a}$, and the last one is $0.01$ less than $${b}$.¶The gap is $${Math.round((b - a) * 100)}$ hundredths. The two ends do not count, so there is one number fewer than the gap.`,
    { units: ['numbers'] },
  ],
);

lesson('4:4-2-0b');
num(
  1,
  [
    [46, 73, 3358, 4.6, 7.3],
    [58, 34, 1972, 0.58, 34],
    [127, 62, 7874, 12.7, 0.62],
    [85, 49, 4165, 8.5, 0.49],
  ],
  (a, b, p, x, y) => [
    r`$${a} \times ${b} = ${p}$¶Use this to work out $${x} \times ${y}$.`,
    R(x * y),
    r`The digits are the same, so only the point moves. Compare each number with the one in the known product.¶$${a} \div ${x} = ${R(a / x)}$ and $${b} \div ${y} = ${R(b / y)}$, so the answer is $${p} \div ${R((a / x) * (b / y))}$.`,
  ],
);
num(
  2,
  [
    [36, 54, 1944, 5.4],
    [72, 23, 1656, 2.3],
    [64, 38, 2432, 3.8],
    [91, 17, 1547, 1.7],
  ],
  (a, b, p, y) => [
    r`$${a} \times ${b} = ${p}$¶Use this to work out $${p} \div ${y}$.`,
    R(p / y),
    r`Turn the product into a division: $${p} \div ${b} = ${a}$.¶$${y}$ is ten times smaller than $${b}$. Dividing by a number that is ten times smaller gives an answer that is ten times greater.`,
  ],
);

lesson('4:4-3-0b');
mc(
  1,
  [
    [45, 0.9, 1.5, 9, 1],
    [6.3, 0.7, 2.1, 7, 1],
    [120, 0.4, 1.2, 4, 1],
    [2.4, 0.06, 1.6, 6, 1],
  ],
  (a, k, l, m, o) => [
    `Without working it out, say which answer is greater than $${a}$.`,
    [k, l, m, o].map((x) => r`$${a} \div ${x}$`),
    r`Dividing by a number between $0$ and $1$ makes a positive number greater. Dividing by $1$ leaves it as it is, and dividing by a number above $1$ makes it smaller.¶Only $${k}$ is between $0$ and $1$.`,
  ],
);
mc(
  1,
  [
    [
      r`$7.2 \div 0.8$`,
      'Greater than $7.2$',
      'Less than $7.2$',
      'Equal to $7.2$',
      'Equal to $0.8$',
      'The divisor is less than $1$, so more than $7$ groups fit in.',
    ],
    [
      r`$7.2 \div 1.8$`,
      'Less than $7.2$',
      'Greater than $7.2$',
      'Equal to $7.2$',
      'Less than $1$',
      'The divisor is greater than $1$, so fewer groups fit in.',
    ],
    [
      r`$0.5 \div 0.25$`,
      'Greater than $0.5$',
      'Less than $0.5$',
      'Equal to $0.5$',
      'Equal to $0.25$',
      'The divisor is less than $1$, so the answer is greater than the number that is divided.',
    ],
    [
      r`$0.36 \div 1.2$`,
      'Less than $0.36$',
      'Greater than $0.36$',
      'Equal to $0.36$',
      'Greater than $1.2$',
      'The divisor is greater than $1$, so the answer is smaller.',
    ],
  ],
  (c, a, b, d, e, why) => [
    `What can you say about the answer to ${c}?`,
    [a, b, d, e],
    `Compare the number you divide by with $1$.¶${why}`,
  ],
);
mc(1, [
  [
    r`Ali works out $12 \div 0.3$ and gets $4$. How can you see at once that it is wrong?`,
    [
      'The answer must be greater than $12$',
      'The answer must be less than $0.3$',
      'The answer must be a decimal',
      'The answer must be negative',
    ],
    r`$0.3$ is less than $1$, so dividing by it makes the number greater.¶In fact $12 \div 0.3 = 120 \div 3$.`,
  ],
  [
    r`Mona says: "Dividing always makes a number smaller." Which calculation shows that she is wrong?`,
    [r`$8 \div 0.5$`, r`$8 \div 2$`, r`$8 \div 1.5$`, r`$8 \div 8$`],
    r`Look for a number between $0$ and $1$ to divide by.¶There are $16$ halves in $8$, so $8 \div 0.5 = 16$.`,
  ],
  [
    r`$30 \div n$ is greater than $30$. What can $n$ be?`,
    ['$0.6$', '$1$', '$1.6$', '$6$'],
    r`Dividing makes a positive number greater only when the divisor is between $0$ and $1$.¶Check each number against $1$.`,
  ],
  [
    r`$18 \div n$ is less than $18$, and $n$ is positive. What must be true?`,
    [
      '$n$ is greater than $1$',
      '$n$ is less than $1$',
      '$n$ is equal to $1$',
      '$n$ is a whole number',
    ],
    r`Try some values: $18 \div 2 = 9$, $18 \div 1.5 = 12$ and $18 \div 0.5 = 36$.¶The answer is smaller exactly when the divisor is above $1$. It need not be whole.`,
  ],
]);
mc(
  1,
  [
    [9, 0.3, 0.5, 0.9],
    [20, 0.1, 0.4, 0.8],
    [6, 0.2, 0.25, 0.6],
    [36, 0.03, 0.3, 0.9],
  ],
  (a, ...v) => [
    `Which calculation has the greatest answer?`,
    [...v, 3].map((x) => r`$${a} \div ${x}$`),
    r`The same number is divided each time. The smaller the divisor, the more groups fit in, so the greater the answer.¶The smallest divisor is $${v[0]}$.`,
  ],
);

lesson('4:4-4-0a');
num(
  1,
  [
    [2.5, 6.3, 4],
    [0.5, 47, 2],
    [2.5, 0.9, 8],
    [0.2, 38, 5],
  ],
  (a, b, c) => [
    r`Work out $${a} \times ${b} \times ${c}$.`,
    R(a * b * c),
    r`Change the order. Multiply $${a}$ and $${c}$ first, because their product is easy.¶$${a} \times ${c} = ${R(a * c)}$, and then multiply $${R(a * c)}$ by $${b}$.`,
  ],
);
num(
  1,
  [
    [70, 0.9],
    [45, 0.9],
    [32, 0.99],
    [80, 0.99],
  ],
  (a, k) => [
    r`Work out $${a} \times ${k}$.`,
    R(a * k),
    r`$${k}$ is $1 - ${R(1 - k)}$. So take $${a}$ once and subtract $${a} \times ${R(1 - k)}$.¶$${a} - ${R(a * (1 - k))} = ${R(a * k)}$.`,
  ],
);
num(
  2,
  [
    [3.7, 6.3, 0.8],
    [18, 32, 0.06],
    [5.6, 4.4, 0.35],
    [140, 60, 0.07],
  ],
  (a, b, k) => [
    r`Work out $${a} \times ${k} + ${b} \times ${k}$.`,
    R((a + b) * k),
    r`Both parts are multiplied by $${k}$, so add first: $(${a} + ${b}) \times ${k}$.¶$${a} + ${b} = ${R(a + b)}$, and then multiply by $${k}$.`,
  ],
);
