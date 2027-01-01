// Level 8, chapters 9 and 11: sequences, functions and graphs.
import { MONEY, R, co, fr, sg } from '../../exam-bank/lib.mjs';
import { graph, line } from '../figures.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const br = (n) => (n < 0 ? `(${n})` : `${n}`);
const sticks = (sides) => ({
  kind: 'pattern',
  pattern: { form: 'sticks', sides, counts: [1, 2, 3] },
});

lesson('9:9-1-0b');
num(
  1,
  [
    [3, 2, 1, 4],
    [2, 3, -1, 4],
    [5, 2, -3, 4],
    [1, 4, 2, 4],
  ],
  (a, m, c) => {
    const f = (x) => m * x + c;
    return [
      `The first term of a sequence is $${a}$. The rule from term to term is "multiply by $${m}$, then ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$".¶Work out the third term.`,
      f(f(a)),
      r`Use the rule on the first term to get the second. Then use it again on the second term.¶Second term: $${a} \times ${m} ${sg(c)} = ${f(a)}$.¶Third term: $${f(a)} \times ${m} ${sg(c)} = ${f(f(a))}$.`,
    ];
  },
);
num(
  2,
  [
    [40, 2, 4],
    [60, 2, 6],
    [100, 5, 10],
    [54, 3, 3],
  ],
  (a, d, c) => {
    const f = (x) => x / d + c;
    return [
      `The first term of a sequence is $${a}$. The rule from term to term is "divide by $${d}$, then add $${c}$".¶Work out the third term.`,
      R(f(f(a))),
      r`Follow the two steps in order each time: first divide, then add.¶Second term: $${a} \div ${d} + ${c} = ${f(a)}$.¶Third term: $${f(a)} \div ${d} + ${c} = ${R(f(f(a)))}$.`,
    ];
  },
);
num(
  2,
  [
    [3, 5, 41],
    [2, -7, 23],
    [4, 1, 45],
    [5, -2, 48],
  ],
  (m, c, t) => [
    `The rule of a sequence from term to term is "multiply by $${m}$, then ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$". The second term is $${t}$.¶Work out the first term.`,
    (t - c) / m,
    r`Go backwards: undo the steps in the opposite order.¶The last step was to ${c < 0 ? `subtract $${-c}$, so add it` : `add $${c}$, so subtract it`}: $${t} ${sg(-c)} = ${t - c}$.¶Then divide by $${m}$.`,
  ],
);
mc(
  1,
  [
    [2, 5, 11, 23, [2, 1], [3, -1], [1, 3], [2, 2]],
    [4, 7, 13, 25, [2, -1], [1, 3], [3, -5], [2, 1]],
    [1, 5, 17, 53, [3, 2], [5, 0], [2, 3], [4, 1]],
    [6, 10, 18, 34, [2, -2], [1, 4], [3, -8], [2, 2]],
  ],
  (a, b, c, d, ...rules) => {
    const say = ([m, k]) =>
      `Multiply by $${m}$, then ${k < 0 ? 'subtract' : 'add'} $${Math.abs(k)}$`;
    const [m, k] = rules[0];
    return [
      `A sequence begins $${a}, \\; ${b}, \\; ${c}, \\; ${d}$¶Which rule from term to term does it have?`,
      rules.map(say),
      r`A rule must work for every step, not only for the first one. Test each rule on the second and the third term too.¶$${a} \times ${m} ${sg(k)} = ${b}$, $${b} \times ${m} ${sg(k)} = ${c}$ and $${c} \times ${m} ${sg(k)} = ${d}$.`,
    ];
  },
);

lesson('9:9-2-0a');
num(
  2,
  [
    [3, 12],
    [4, 18],
    [6, 9],
    [4, 25],
  ],
  (sides, at) => {
    const step = sides - 1;
    return [
      `The patterns are made from matchsticks. The next patterns grow in the same way.¶How many matchsticks are in Pattern $${at}$?`,
      step * at + 1,
      r`The first shape needs $${sides}$ matchsticks. Each new shape shares one side, so it adds only $${step}$.¶So Pattern $n$ has $${step} \times n + 1$ matchsticks: $${step} \times ${at} + 1 = ${step * at + 1}$.`,
      { units: ['matchsticks'] },
      { f: sticks(sides), c: { measure: 'pattern_term', at } },
    ];
  },
);
mc(
  1,
  [
    [5, 8, 11, 14, 3, 2],
    [7, 11, 15, 19, 4, 3],
    [6, 8, 10, 12, 2, 4],
    [6, 11, 16, 21, 5, 1],
  ],
  (a, b, c, d, m, k) => [
    `A sequence begins $${a}, \\; ${b}, \\; ${c}, \\; ${d}$¶Which position-to-term rule does it have?`,
    [
      [m, k],
      [1, m],
      [m, a],
      [a, m],
    ].map(([x, y]) =>
      x === 1
        ? `Add $${y}$ to the position number`
        : `Multiply the position number by $${x}$, then add $${y}$`,
    ),
    r`The terms go up in steps of $${m}$, so the rule has $${m} \times$ position number.¶Check with position $1$: $${m} \times 1 = ${m}$, but the first term is $${a}$. So add $${k}$.`,
  ],
);
num(
  2,
  [
    [4, 3, 43],
    [5, 2, 62],
    [3, 7, 40],
    [6, 1, 55],
  ],
  (m, k, t) => [
    `Pattern $1$ has $${m + k}$ tiles, Pattern $2$ has $${2 * m + k}$ tiles and Pattern $3$ has $${3 * m + k}$ tiles. The patterns go on in the same way.¶Which pattern has $${t}$ tiles? Give its number.`,
    (t - k) / m,
    r`Each pattern has $${m}$ tiles more than the one before, and the rule is $${m} \times$ pattern number $+ ${k}$.¶So $${m} \times n + ${k} = ${t}$. Subtract $${k}$, then divide by $${m}$.`,
  ],
);

lesson('9:9-3-0b');
ex(
  2,
  [
    [4, 3],
    [6, -5],
    [3, 8],
    [7, -2],
  ],
  (m, c) => [
    `Work out an expression for the $n$th term of this sequence.¶$${[1, 2, 3, 4].map((n) => m * n + c).join(', \\; ')}$`,
    [`${m}n${c < 0 ? '' : '+'}${c}`],
    r`The terms go up by $${m}$ each time, so begin with $${m}n$.¶For $n = 1$, $${m}n$ is $${m}$, but the first term is $${m + c}$. So ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$.`,
    { form: 'formula' },
  ],
);
ex(
  2,
  [
    [5, -20],
    [4, -15],
    [8, -30],
    [3, -11],
  ],
  (m, c) => [
    `A sequence begins $${[1, 2, 3, 4].map((n) => m * n + c).join(', \\; ')}$¶Work out an expression for the $n$th term.`,
    [`${m}n${c}`],
    r`Find the difference between two terms next to each other. Take care with the negative ones: from $${m + c}$ to $${2 * m + c}$ is $+${m}$.¶So begin with $${m}n$. For $n = 1$ that is $${m}$, and the first term is $${m + c}$, so subtract $${-c}$.`,
    { form: 'formula' },
  ],
);
mc(
  1,
  [
    [
      [9, 2],
      [2, 9],
      [11, 2],
      [9, 11],
    ],
    [
      [6, 5],
      [5, 6],
      [11, 5],
      [6, 11],
    ],
    [
      [4, 9],
      [9, 4],
      [13, 9],
      [4, 13],
    ],
    [
      [8, 3],
      [3, 8],
      [11, 3],
      [8, 11],
    ],
  ],
  (...o) => {
    const [m, c] = o[0];
    return [
      `The first term of a sequence is $${m + c}$, and each term is $${m}$ more than the one before. What is its $n$th term?`,
      o.map(([a, b]) => `$${a}n + ${b}$`),
      r`The number that is added each time stands in front of $n$.¶Then find what is missing at $n = 1$: $${m} \times 1 = ${m}$, and the first term is $${m + c}$.`,
    ];
  },
);

lesson('9:9-3-0c');
num(
  1,
  [
    [4, 3, 59],
    [6, -1, 77],
    [3, 8, 68],
    [7, 2, 86],
  ],
  (m, c, t) => [
    `The $n$th term of a sequence is $${m}n ${sg(c)}$. One of its terms is $${t}$.¶What is the position of this term?`,
    (t - c) / m,
    r`Make an equation: $${m}n ${sg(c)} = ${t}$.¶${c < 0 ? 'Add' : 'Subtract'} $${Math.abs(c)}$: $${m}n = ${t - c}$. Then divide by $${m}$. The position must be a whole number.`,
  ],
);
mc(
  1,
  [
    [5, 2, 70],
    [4, 1, 50],
    [6, 5, 90],
    [3, 2, 100],
  ],
  (m, c, t) => [
    `The $n$th term of a sequence is $${m}n + ${c}$. Is $${t}$ a term of this sequence?`,
    [
      `No, because $${t - c}$ does not divide exactly by $${m}$`,
      `Yes, because $${t}$ is greater than $${m + c}$`,
      `Yes, because $${t - c}$ divides exactly by $${m}$`,
      `No, because $${t}$ is too large`,
    ],
    r`Suppose that it is a term: $${m}n + ${c} = ${t}$, so $${m}n = ${t - c}$.¶$n$ is a position, so it must be a whole number. But $${t - c} \div ${m} = ${Number(((t - c) / m).toFixed(2))}${Number.isInteger(((t - c) / m) * 100) ? '' : r`\ldots`}$.`,
  ],
);
num(
  2,
  [
    [7, 5, 100],
    [6, 1, 80],
    [9, 4, 150],
    [8, 3, 200],
  ],
  (m, c, t) => [
    `The $n$th term of a sequence is $${m}n + ${c}$.¶What is the first term that is greater than $${t}$?`,
    m * (Math.floor((t - c) / m) + 1) + c,
    r`Find where the sequence reaches $${t}$: $${m}n + ${c} = ${t}$ gives $n = ${t - c} \div ${m}$, which is a little more than $${Math.floor((t - c) / m)}$.¶So take $n = ${Math.floor((t - c) / m) + 1}$: $${m} \times ${Math.floor((t - c) / m) + 1} + ${c} = ${m * (Math.floor((t - c) / m) + 1) + c}$.`,
  ],
);
mc(1, [
  [
    'All the terms of the sequence with $n$th term $2n + 1$ are odd. Which number can be one of them?',
    ['$75$', '$74$', '$0$', '$-3$'],
    r`The terms are $3$, $5$, $7$ and so on, because $n$ begins at $1$.¶So a term is odd and at least $3$.`,
  ],
  [
    'The $n$th term of a sequence is $10n$. Which number is not a term?',
    ['$205$', '$200$', '$10$', '$1000$'],
    r`The terms are $10$, $20$, $30$ and so on: the multiples of $10$.¶Look for the number that does not end in $0$.`,
  ],
  [
    'The $n$th term of a sequence is $5n - 3$. What is the last digit of every term?',
    ['$2$ or $7$', '$0$ or $5$', '$3$ or $8$', 'It can be any digit'],
    r`$5n$ always ends in $5$ or $0$.¶Subtract $3$ from each: $5 - 3 = 2$ and $10 - 3 = 7$.`,
  ],
  [
    'The $n$th term of a sequence is $4n + 2$. Why is $41$ not a term?',
    [
      'All the terms are even',
      'All the terms are odd',
      '$41$ is a prime number',
      '$41$ is greater than the last term',
    ],
    r`$4n$ is always even, and adding $2$ keeps it even.¶$41$ is odd. The sequence has no last term.`,
  ],
]);

const steps = (...s) => ({
  kind: 'machine',
  machine: { form: 'steps', input: 'x', steps: s, output: 'y' },
});
lesson('9:9-4-0b');
ex(
  1,
  [
    ['+', 9],
    ['-', 14],
    ['+', 23],
    ['-', 6],
  ],
  (op, k) => [
    `A function is $y = x ${op} ${k}$. Write the equation of the inverse function. Type only what $x$ is equal to.`,
    [`y${op === '+' ? '-' : '+'}${k}`],
    r`The inverse function goes back from the output to the input, so it does the opposite step.¶The opposite of ${op === '+' ? 'adding' : 'subtracting'} $${k}$ is ${op === '+' ? 'subtracting' : 'adding'} it.`,
    { form: 'formula' },
  ],
);
num(
  1,
  [
    [4, 7, 39],
    [6, -5, 49],
    [3, 5, 38],
    [7, -9, 33],
  ],
  (m, c, y) => [
    `Work out the input $x$ when the output $y$ is $${y}$.`,
    (y - c) / m,
    r`Go back through the machine from right to left, and do the opposite of each step.¶$${y} ${sg(-c)} = ${y - c}$, then $${y - c} \div ${m} = ${(y - c) / m}$.`,
    undefined,
    {
      f: steps(`× ${m}`, `${c < 0 ? '−' : '+'} ${Math.abs(c)}`),
      c: { by_eye: `${m}*${(y - c) / m} + ${c} = ${y}` },
    },
  ],
);
ex(
  2,
  [
    [5, 2],
    [3, -8],
    [7, 4],
    [2, -9],
  ],
  (m, c) => [
    `A function is $y = ${m}x ${sg(c)}$. Write the equation of the inverse function. Type only what $x$ is equal to.`,
    [`(y${c < 0 ? '+' : '-'}${Math.abs(c)})/${m}`],
    r`The function multiplies by $${m}$, then ${c < 0 ? 'subtracts' : 'adds'} $${Math.abs(c)}$. The inverse does the opposite steps in the opposite order.¶First ${c < 0 ? 'add' : 'subtract'} $${Math.abs(c)}$, then divide the whole result by $${m}$.`,
    { form: 'formula' },
  ],
);
mc(
  1,
  [
    [
      r`y = 6x`,
      r`x = \dfrac{y}{6}`,
      'x = 6y',
      'x = y - 6',
      r`x = \dfrac{6}{y}`,
      'multiplies by $6$',
      'divides by $6$',
    ],
    [
      r`y = \dfrac{x}{5}`,
      'x = 5y',
      r`x = \dfrac{y}{5}`,
      'x = y + 5',
      'x = y - 5',
      'divides by $5$',
      'multiplies by $5$',
    ],
    [
      r`y = 4(x - 3)`,
      r`x = \dfrac{y}{4} + 3`,
      r`x = \dfrac{y}{4} - 3`,
      r`x = \dfrac{y + 3}{4}`,
      'x = 4(y + 3)',
      'subtracts $3$, then multiplies by $4$',
      'divides by $4$, then adds $3$',
    ],
    [
      r`y = \dfrac{x}{2} + 7`,
      'x = 2(y - 7)',
      'x = 2y - 7',
      r`x = \dfrac{y}{2} - 7`,
      'x = 2(y + 7)',
      'divides by $2$, then adds $7$',
      'subtracts $7$, then multiplies by $2$',
    ],
  ],
  (f, a, b, c, d, does, undo) => [
    `What is the inverse of the function $${f}$?`,
    [a, b, c, d].map((x) => `$${x}$`),
    `Say what the function does to $x$, step by step: it ${does}.¶The inverse undoes this from the end to the start: it ${undo}.`,
  ],
);

lesson('9:9-4-0c');
ex(
  2,
  [
    [3, 2, [1, 4, 6]],
    [5, -3, [2, 3, 7]],
    [2, 9, [0, 5, 8]],
    [4, -1, [1, 3, 10]],
  ],
  (m, c, xs) => [
    'The table shows inputs and outputs of a linear function.¶Write the equation of the function. Type only what $y$ is equal to.',
    [`${m}x${c < 0 ? '' : '+'}${c}`],
    r`See how much $y$ changes when $x$ changes: from $x = ${xs[0]}$ to $x = ${xs[1]}$ is $${xs[1] - xs[0]}$, and $y$ changes by $${m * (xs[1] - xs[0])}$. So $y$ changes by $${m}$ for each $1$.¶That gives $${m}x$. Then find what is missing: $${m} \times ${xs[0]} = ${m * xs[0]}$, and $y$ is $${m * xs[0] + c}$.`,
    { form: 'formula' },
    {
      f: {
        kind: 'table',
        rows: [
          ['x', ...xs.map(String)],
          ['y', ...xs.map((x) => `${m * x + c}`.replace('-', '−'))],
        ],
      },
      c: { by_eye: `${m}*${xs[2]} + ${c} = ${m * xs[2] + c}` },
    },
  ],
);
mc(
  1,
  [
    [
      2,
      7,
      [
        [3, 1],
        [2, 1],
        [5, -3],
        [1, 7],
      ],
      5,
      16,
    ],
    [
      3,
      10,
      [
        [4, -2],
        [3, 2],
        [2, 4],
        [5, -5],
      ],
      6,
      22,
    ],
    [
      1,
      8,
      [
        [5, 3],
        [8, 0],
        [3, 5],
        [6, 2],
      ],
      4,
      23,
    ],
    [
      4,
      6,
      [
        [2, -2],
        [1, 2],
        [3, -6],
        [4, -10],
      ],
      9,
      16,
    ],
  ],
  (x1, y1, fs, x2, y2) => [
    `A function gives $y = ${y1}$ when $x = ${x1}$, and $y = ${y2}$ when $x = ${x2}$. Which function is it?`,
    fs.map(([m, c]) => `$y = ${co(m, 'x')}${c ? ` ${sg(c)}` : ''}$`),
    r`Test each function with both pairs of values. A wrong one can fit the first pair by chance.¶For $x = ${x2}$: $${fs[0][0]} \times ${x2} ${sg(fs[0][1])} = ${y2}$.`,
  ],
);
num(
  2,
  [
    [2, 16, 3],
    [3, 12, 5],
    [4, 20, 1],
    [5, 35, 2],
  ],
  (dx, dy, k) => [
    `In a linear function, $y$ goes up by $${dy}$ when $x$ goes up by $${dx}$. When $x = 0$, $y = ${k}$.¶Work out the value of $y$ when $x = 10$.`,
    (dy / dx) * 10 + k,
    r`First find the change of $y$ for each $1$: $${dy} \div ${dx} = ${dy / dx}$.¶The function starts at $${k}$, so $y = ${dy / dx}x + ${k}$.¶Put $x = 10$.`,
  ],
);

lesson('11:11-1-0a');
ex(
  1,
  [
    ['ladder', 30, 15, 'day', 'n'],
    ['boat', 120, 75, 'hour', 'h'],
    ['tent', 90, 60, 'night', 'n'],
    ['hall', 200, 50, 'hour', 't'],
  ],
  (w, f, k, u, x) => [
    `Hiring a ${w} costs a fixed $${f}$ pounds and $${k}$ pounds for each ${u}. The cost for $${x}$ ${u}s is $y$ pounds.¶Write a function for $y$. Type only what $y$ is equal to.`,
    [`${k}${x}+${f}`],
    r`The part that grows is $${k}$ pounds for each ${u}, so it is $${k}$ times $${x}$.¶The fixed part is paid once, so add $${f}$.`,
    { form: 'formula' },
  ],
);
ex(
  1,
  [
    ['tank', 'litres of water', 90, 6, 'hour', 'h'],
    ['phone', 'percent of its battery', 100, 8, 'hour', 't'],
    ['candle', 'cm of wax', 24, 3, 'hour', 'h'],
    ['car', 'litres of fuel', 52, 4, 'hour', 't'],
  ],
  (w, what, a, k, u, x) => [
    `A ${w} begins with $${a}$ ${what}. It loses $${k}$ each ${u}. After $${x}$ ${u}s it has $y$ left.¶Write a function for $y$. Type only what $y$ is equal to.`,
    [`${a}-${k}${x}`],
    r`In $${x}$ ${u}s it loses $${k}$ times $${x}$.¶Take that away from the start, $${a}$.`,
    { form: 'formula' },
  ],
);
mc(
  1,
  [
    [
      'y = 25x + 40',
      'A plumber asks for $40$ pounds to come and $25$ pounds for each hour',
      'A plumber asks for $25$ pounds to come and $40$ pounds for each hour',
      'A plumber asks for $65$ pounds for each hour',
      'A plumber has $40$ pounds and spends $25$ pounds each hour',
      '$40$ does not depend on $x$, so it is paid once. $25$ is multiplied by $x$, so it is paid for each hour.',
    ],
    [
      'y = 60 - 5x',
      'A bath holds $60$ litres and loses $5$ litres each minute',
      'A bath holds $5$ litres and gains $60$ litres each minute',
      'A bath holds $60$ litres and gains $5$ litres each minute',
      'A bath holds $55$ litres and loses $1$ litre each minute',
      '$60$ is the value at the start. The minus sign means that $y$ goes down, by $5$ for each minute.',
    ],
    [
      'y = 12x',
      'Each ticket costs $12$ pounds and nothing else is paid',
      'A ticket costs $1$ pound and there is a fee of $12$ pounds',
      'There are $12$ tickets and each costs $1$ pound',
      'Each ticket costs $x$ pounds and there is a fee of $12$ pounds',
      'No number is added, so there is no fixed part. $12$ is paid for each one.',
    ],
    [
      'y = 3x + 8',
      'A plant is $8$ cm high and grows $3$ cm each week',
      'A plant is $3$ cm high and grows $8$ cm each week',
      'A plant is $11$ cm high and does not grow',
      'A plant is $8$ cm high and shrinks by $3$ cm each week',
      'For $x = 0$ the value is $8$, so that is the height at the start. It goes up by $3$ each time.',
    ],
  ],
  (f, a, b, c, d, why) => [
    `Which story fits the function $${f}$?`,
    [a, b, c, d],
    `Look at the number that stands alone and at the number in front of $x$.¶${why}`,
  ],
);
num(
  2,
  [
    [4, 6, 7],
    [5, 5, 7],
    [6, -4, 5],
    [3, 12, 12],
  ],
  (m, c, w) => [
    `Hoda's grandmother is ${m} times as old as Hoda${c < 0 ? `, minus $${-c}$ years` : `, plus $${c}$ years`}. Write a function for the grandmother's age, and use it.¶How old is her grandmother when Hoda is $${w + 5}$?`,
    m * (w + 5) + c,
    r`With Hoda's age $w$, the function is $g = ${m}w ${sg(c)}$.¶Put $w = ${w + 5}$: $${m} \times ${w + 5} ${sg(c)} = ${m * (w + 5) + c}$.`,
    { units: ['years', 'years old'] },
  ],
);
mc(
  1,
  [
    [8, 4, 5],
    [15, 10, 3],
    [6, 20, 4],
    [30, 25, 2],
  ],
  (k, f, n) => [
    `Each cinema ticket costs $${k * 10}$ pounds, and there is one booking fee of $${f}$ pounds. Which function gives the cost, $c$ pounds, of $t$ tickets?`,
    [
      `$c = ${k * 10}t + ${f}$`,
      `$c = ${f}t + ${k * 10}$`,
      `$c = ${k * 10 + f}t$`,
      `$c = ${k * 10}(t + ${f})$`,
    ],
    r`The price of a ticket is paid $t$ times, and the fee only once.¶Test it with ${n} tickets: $${k * 10} \times ${n} + ${f} = ${k * 10 * n + f}$.`,
  ],
);

lesson('11:11-2-0b');
mc(
  1,
  [
    [4, -2],
    [-3, 5],
    [1, 6],
    [-5, -1],
  ],
  (a, b) => [
    `Two points are $(${a}, ${b})$ and $(${a}, ${b + 3})$. What is the equation of the line through them?`,
    [`$x = ${a}$`, `$y = ${a}$`, `$y = ${b}$`, `$x = ${b}$`],
    r`Look at what the two points have in common: the first coordinate is $${a}$ for both.¶So every point of the line has $x = ${a}$, and the line is vertical.`,
  ],
);
ex(
  1,
  [
    [3, -4],
    [-2, 5],
    [6, 1],
    [-1, -6],
  ],
  (a, b) => [
    `A horizontal line and a vertical line cross at the point $(${a}, ${b})$.¶Write the equation of the horizontal line.`,
    [`y=${b}`],
    r`On a horizontal line the height never changes, so the equation begins with $y$.¶The height of the point is its second coordinate.`,
    { form: 'formula' },
  ],
);

lesson('11:11-2-0c');
num(
  1,
  [
    [20, 160],
    [15, 90],
    [25, 200],
    [10, 45],
  ],
  (x, y) => {
    const [xs, ys] = [x / 5, y / (y % 50 === 0 ? 4 : y === 160 ? 4 : 9)];
    return [
      'The graph changes an amount in tokens into an amount in pounds. It is a straight line.¶How many pounds are $3$ tokens worth?',
      (y / x) * 3,
      r`Read a clear point on the line: $${x}$ tokens are worth $${y}$ pounds.¶So $1$ token is worth $${y} \div ${x} = ${y / x}$ pounds. Multiply by $3$.`,
      { units: MONEY },
      {
        f: graph(
          [0, x, xs, 'Tokens'],
          [0, y, ys, 'Pounds'],
          [
            [
              [0, 0],
              [x, y],
            ],
          ],
        ),
        c: { by_eye: `${y}/${x}*3 = ${(y / x) * 3}` },
      },
    ];
  },
);

lesson('11:11-3-0a');
num(
  1,
  [
    [2, -1],
    [-3, 2],
    [0.5, 1],
    [-1, 3],
  ],
  (m, c) => [
    'Work out the gradient of the line.',
    m,
    r`The gradient says how far the line goes up when you go $1$ to the right. Going down counts as negative.¶Take two clear points and divide: the change up, by the change to the right. The line goes ${m < 0 ? 'down' : 'up'} $${Math.abs(m) === 0.5 ? 1 : Math.abs(m)}$ for every $${Math.abs(m) === 0.5 ? 2 : 1}$ to the right.`,
    undefined,
    { f: line(m, c), c: { measure: 'gradient', of: 0 } },
  ],
);
num(
  2,
  [
    [1, 3, 4, 15],
    [2, 9, 5, 3],
    [-1, 2, 3, 14],
    [0, 8, 4, -4],
  ],
  (a, b, c, d) => [
    `A straight line goes through $(${a}, ${b})$ and $(${c}, ${d})$.¶Work out its gradient.`,
    (d - b) / (c - a),
    r`Divide the change in $y$ by the change in $x$, and go from the first point to the second in both.¶$y$ changes by $${d} - ${br(b)} = ${d - b}$, and $x$ by $${c} - ${br(a)} = ${c - a}$.¶$${d - b} \div ${c - a} = ${(d - b) / (c - a)}$.`,
  ],
);
mc(1, [
  [
    'Which line is the steepest?',
    ['$y = 5x$', '$y = 2x + 9$', '$y = x + 20$', '$y = 3x - 1$'],
    r`The gradient is the number in front of $x$.¶The number that is added moves the line up or down, and does not make it steeper.`,
  ],
  [
    'Which line goes down from left to right?',
    ['$y = 4 - 2x$', '$y = 2x - 4$', '$y = 4x + 2$', '$y = x - 6$'],
    r`A line goes down when its gradient is negative.¶Look at the sign in front of the $x$ part, not at the number that is added.`,
  ],
  [
    'A line goes through $(0, 0)$ and $(1, -6)$. What is its gradient?',
    ['$-6$', '$6$', r`$-\frac{1}{6}$`, '$1$'],
    r`From the first point to the second you go $1$ to the right.¶The height changes from $0$ to $-6$, so the line goes down.`,
  ],
  [
    'What is the gradient of a horizontal line?',
    ['$0$', '$1$', 'It has none', '$-1$'],
    r`Go $1$ to the right on a horizontal line, and see how the height changes.¶It does not change at all.`,
  ],
]);

const walk = (pts, xm, xs, ym, ys, xl = 'Time (minutes)', yl = 'Distance (km)') =>
  graph([0, xm, xs, xl], [0, ym, ys, yl], [pts]);
lesson('11:11-4-0a');
num(
  1,
  [
    [10, 25, 2],
    [20, 30, 3],
    [15, 35, 4],
    [5, 20, 1],
  ],
  (a, b, d) => [
    'The graph shows a walk from home to a shop and back.¶For how many minutes is the distance from home not changing?',
    b - a,
    r`The distance does not change where the graph is flat.¶The flat part begins at $${a}$ minutes and ends at $${b}$ minutes. Subtract.`,
    { units: ['minutes', 'min'] },
    {
      f: walk(
        [
          [0, 0],
          [a, d],
          [b, d],
          [b + 15, 0],
        ],
        50,
        5,
        4,
        1,
      ),
      c: { measure: 'flat_length', of: 0 },
    },
  ],
);
num(
  2,
  [
    [10, 20, 30, 2, 5],
    [15, 25, 40, 3, 4],
    [10, 30, 45, 1, 5],
    [20, 30, 50, 2, 6],
  ],
  (a, b, c, d, e) => [
    'The graph shows a bike ride from home. There is one stop on the way.¶How far is the ride after the stop, in km?',
    e - d,
    r`The stop is the flat part, from $${a}$ to $${b}$ minutes, at $${d}$ km from home.¶The ride ends at $${e}$ km. The part after the stop is the difference.`,
    { units: ['km'] },
    {
      f: walk(
        [
          [0, 0],
          [a, d],
          [b, d],
          [c, e],
        ],
        50,
        5,
        6,
        1,
      ),
      c: { by_eye: `${e} - ${d} = ${e - d}` },
    },
  ],
);
mc(1, [
  [
    'On a graph of distance from home against time, one part goes down to zero. What does it show?',
    ['Going back home', 'Going down a hill', 'Going faster and faster', 'Standing still'],
    r`The height of the graph is the distance from home, not the height of the road.¶When the distance becomes smaller, the person comes nearer to home.`,
  ],
  [
    'A graph shows the water in a bath. First it goes up, then it is flat, then it goes down. What is the flat part?',
    ['The tap is off and no water leaves', 'The bath is empty', 'Water runs in', 'Water runs out'],
    r`The height of the graph is the amount of water.¶Flat means that the amount does not change. At the flat part it is not zero.`,
  ],
  [
    'On a distance-time graph, the second part is steeper than the first. What does it show?',
    [
      'The second part was faster',
      'The second part was slower',
      'The second part was longer',
      'The road went up',
    ],
    r`Steep means that the distance changes a lot in a short time.¶That is a greater speed.`,
  ],
  [
    'A graph shows a phone battery. It falls slowly for $3$ hours, then quickly for $1$ hour, then it rises. When was the phone charged?',
    ['In the last part', 'In the first part', 'In the second part', 'Never'],
    r`The height is the charge in the battery.¶It gets more charge only where the graph goes up.`,
  ],
]);
num(
  2,
  [
    [20, 4, 30, 10],
    [30, 6, 50, 15],
    [15, 3, 25, 20],
    [10, 2, 40, 5],
  ],
  (a, d, b, c) => [
    `Ziad walks to school. He takes $${a}$ minutes to go to a shop, stays there for $${c}$ minutes, and then walks for $${b}$ minutes more. He leaves home at $07{:}00$.¶How many minutes after $07{:}00$ does the last part of his distance-time graph begin?`,
    a + c,
    r`His graph has three parts: a rising one, a flat one and a rising one.¶The last one begins when the first two are over: $${a} + ${c} = ${a + c}$.`,
    { units: ['minutes', 'min'] },
  ],
);
mc(1, [
  [
    'A graph of height against time has three parts: up, flat, down. Which story fits?',
    [
      'A lift goes up, waits, and comes down',
      'A lift waits, goes up, and waits again',
      'A lift goes down, waits, and goes up',
      'A lift goes up twice without a stop',
    ],
    r`Read the graph from left to right, one part at a time.¶Up means that the height grows, flat means that nothing changes, and down means that it gets smaller.`,
  ],
  [
    'A tank is filled quickly, then slowly, and then it stays full. What does its graph look like?',
    [
      'Steep up, less steep up, flat',
      'Less steep up, steep up, flat',
      'Steep up, flat, steep down',
      'Flat, steep up, less steep up',
    ],
    r`The height of the graph is the amount of water.¶Quick filling is a steep part, slow filling a less steep part. When nothing changes, the graph is flat.`,
  ],
  [
    'How many parts does the distance-time graph of this trip have? Drive for an hour, stop for lunch, drive on faster, stop at the sea.',
    ['$4$', '$2$', '$3$', '$5$'],
    r`A new part begins each time the speed changes.¶Count them: driving, lunch, faster driving, the stop at the end.`,
  ],
  [
    'Two straight parts of a distance-time graph have the same steepness. What is the same?',
    ['The speed', 'The distance', 'The time', 'The place'],
    r`The steepness says how much the distance changes in each unit of time.¶That is the speed. One part can still be longer than the other.`,
  ],
]);

lesson('11:11-4-0b');
num(
  1,
  [
    [3, 180],
    [2, 150],
    [4, 200],
    [2.5, 200],
  ],
  (t, d) => [
    'The distance-time graph shows a drive at a steady speed.¶Work out the speed in km/h.',
    d / t,
    r`Speed is distance divided by time. Read a clear point at the end of the line: $${d}$ km after $${t}$ hours.¶$${d} \div ${t} = ${d / t}$.`,
    { units: ['km/h'] },
    {
      f: graph(
        [0, 4, 0.5, 'Time (hours)'],
        [0, 200, 20, 'Distance (km)'],
        [
          [
            [0, 0],
            [t, d],
          ],
        ],
      ),
      c: { by_eye: `${d}/${t} = ${d / t}` },
    },
  ],
);
num(
  2,
  [
    [20, 4],
    [30, 9],
    [15, 3],
    [10, 2.5],
  ],
  (m, d) => [
    `On a distance-time graph, a cyclist goes $${d}$ km in $${m}$ minutes at a steady speed.¶Work out the speed in km/h.`,
    (d * 60) / m,
    r`The speed is asked for one hour, so find how far the cyclist goes in $60$ minutes.¶$60 \div ${m} = ${60 / m}$, so the distance is $${d} \times ${60 / m} = ${(d * 60) / m}$.`,
    { units: ['km/h'] },
  ],
);
mc(1, [
  [
    'Two runners start together. On the distance-time graph, the line of Adel is above the line of Bassem. What is true?',
    ['Adel is faster', 'Bassem is faster', 'They have the same speed', 'Adel started later'],
    r`Pick one time and compare the two heights.¶The higher line shows a longer distance at the same time.`,
  ],
  [
    'What is the speed while a distance-time graph is flat?',
    ['$0$ km/h', '$1$ km/h', 'It is steady but not zero', 'You cannot know'],
    r`On a flat part the time goes on, but the distance stays the same.¶No distance is covered, so the speed is zero.`,
  ],
  [
    'A line on a distance-time graph goes from $(0, 0)$ to $(5, 40)$, with seconds across and metres up. What is the speed?',
    ['$8$ m/s', '$200$ m/s', '$45$ m/s', '$0.125$ m/s'],
    r`Divide the distance by the time: metres by seconds.¶$40 \div 5$.`,
  ],
  [
    'Two lines on a distance-time graph cross. What happens at that moment?',
    [
      'The two people are at the same distance',
      'The two people have the same speed',
      'Both people stop',
      'Both people are at home',
    ],
    r`At the crossing, both lines have the same time and the same height.¶The height is the distance. The speeds are different, because one line is steeper.`,
  ],
]);

const cost = (f, k, n, step) =>
  graph(
    [0, n, 1, 'Days'],
    [0, f + k * n, step, 'Cost (pounds)'],
    [
      [
        [0, f],
        [n, f + k * n],
      ],
    ],
  );
lesson('11:11-4-0c');
num(
  1,
  [
    [20, 10, 6, 10],
    [50, 25, 6, 25],
    [30, 15, 6, 15],
    [100, 50, 4, 50],
  ],
  (f, k, n, s) => [
    'The graph shows the cost of hiring a drill.¶What is the cost for each day, without the fixed charge?',
    k,
    r`The graph begins at $${f}$ pounds: that is the fixed charge. The cost for each day is the steepness of the line.¶See how much it rises from one day to the next: from $${f}$ to $${f + k}$.`,
    { units: MONEY },
    { f: cost(f, k, n, s), c: { by_eye: `${f + k} - ${f} = ${k}` } },
  ],
);
mc(
  1,
  [
    [40, 15],
    [25, 30],
    [60, 20],
    [10, 45],
  ],
  (f, k) => [
    `The cost of a repair is $y = ${k}x + ${f}$, where $x$ is the number of hours and $y$ is in pounds. What does $${f}$ tell you?`,
    [
      'The charge before any work begins',
      'The cost of each hour',
      'The cost of the first hour',
      'The greatest cost',
    ],
    r`Put $x = 0$: then $y = ${f}$.¶So this amount is paid even for no hours at all. The cost of each hour is the number in front of $x$.`,
  ],
);

lesson('11:11-4-0d');
mc(1, [
  [
    'Water runs at a steady rate into a glass with straight sides. What does the graph of its depth against time look like?',
    [
      'A straight line that goes up',
      'A curve that gets steeper',
      'A curve that gets less steep',
      'A flat line',
    ],
    r`The glass is equally wide everywhere, so each second adds the same height.¶Equal steps up for equal steps across make a straight line.`,
  ],
  [
    'Water runs at a steady rate into a vase that is narrow at the bottom and wide at the top. What does the graph of its depth look like?',
    [
      'A curve that gets less steep',
      'A curve that gets steeper',
      'A straight line that goes up',
      'A flat line',
    ],
    r`At the bottom the vase is narrow, so the water rises quickly. Higher up it is wide, and the same water makes less height.¶So the graph is steep first, and then less steep.`,
  ],
  [
    'Water runs at a steady rate into a bottle that is wide at the bottom and narrow at the top. What does the graph of its depth look like?',
    [
      'A curve that gets steeper',
      'A curve that gets less steep',
      'A straight line that goes up',
      'A flat line',
    ],
    r`At the bottom the bottle is wide, so the water rises slowly. In the narrow part the same water makes more height.¶So the graph becomes steeper.`,
  ],
  [
    'Hot tea cools down in a room: quickly at first, then more and more slowly. What does the graph of its temperature look like?',
    [
      'It goes down and becomes less steep',
      'It goes down and becomes steeper',
      'It is a straight line that goes down',
      'It goes up and becomes less steep',
    ],
    r`Cooling means that the graph goes down.¶Quickly means steep. Later the change is slow, so the graph is nearly flat.`,
  ],
]);
mc(1, [
  [
    'A graph of speed against time is a flat line above zero. What is the car doing?',
    ['It drives at a steady speed', 'It stands still', 'It gets faster', 'It goes back'],
    r`Look at the axis first: the height is the speed, not the distance.¶The speed stays the same, and it is not zero.`,
  ],
  [
    'A graph of distance against time is a curve that gets steeper. What is the runner doing?',
    ['Getting faster', 'Getting slower', 'Running at a steady speed', 'Standing still'],
    r`The steepness of a distance-time graph is the speed.¶It grows all the time, so the speed grows.`,
  ],
  [
    'The graph of the number of people in a shop goes up, then down to zero. When does the shop close?',
    ['At the end', 'At the start', 'At the highest point', 'It never closes'],
    r`The height is the number of people in the shop.¶When nobody is left, the graph touches zero.`,
  ],
  [
    'A child goes up a slide slowly and comes down fast. Which graph of height against time fits?',
    [
      'A less steep line up, then a steep line down',
      'A steep line up, then a less steep line down',
      'Two lines with the same steepness',
      'A line up, then a flat line',
    ],
    r`Slow means less steep, fast means steep.¶Up comes first, and it takes more time than the way down.`,
  ],
]);
