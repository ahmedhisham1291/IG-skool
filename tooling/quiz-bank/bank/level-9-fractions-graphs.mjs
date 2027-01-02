// Level 9, chapters 8 to 11: fractions, sequences, functions, graphs and proportion.
import { MONEY, R, co, fr, frac, gcd, sg } from '../../exam-bank/lib.mjs';
import { graph } from '../figures.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const br = (n) => (n < 0 ? `(${n})` : `${n}`);
const mix = (w, n, d) => (w ? r`${w}${fr(n, d)}` : fr(n, d));
const plainKey = (n, d) => {
  const { k } = frac(n, d);
  return { allow_fraction: true, ...(k.tolerance ? { tolerance: k.tolerance } : {}) };
};

lesson('108:8-1-0a');
mc(
  1,
  [
    [[7, 40], [5, 24], [4, 15], [2, 9], r`40 = 2^3 \times 5`],
    [[11, 50], [7, 30], [8, 21], [5, 18], r`50 = 2 \times 5^2`],
    [[9, 16], [7, 12], [5, 11], [1, 6], r`16 = 2^4`],
    [[13, 80], [11, 60], [3, 14], [10, 27], r`80 = 2^4 \times 5`],
  ],
  (...v) => [
    'All four fractions are in their simplest form. Which one is equal to a terminating decimal?',
    v.slice(0, 4).map(([n, d]) => `$${fr(n, d)}$`),
    r`Look at the prime factors of each denominator. The decimal ends only when they are all $2$ or $5$.¶$${v[4]}$. The other denominators have another prime factor, such as $3$, $7$ or $11$.`,
  ],
);
mc(1, [
  [
    r`Reem says: "The denominator of $\frac{9}{30}$ has a factor $3$, so it is a recurring decimal." What did she forget?`,
    [
      'To simplify the fraction first',
      'To divide $30$ by $9$',
      r`That $30$ has a factor $2$`,
      'Nothing, she is right',
    ],
    r`The test works only for a fraction in its simplest form.¶$\frac{9}{30} = \frac{3}{10}$, and $10 = 2 \times 5$, so the decimal ends: $0.3$.`,
  ],
  [
    r`$\frac{n}{12}$ is a terminating decimal, and $n$ is a whole number. What must be true?`,
    [
      '$n$ is a multiple of $3$',
      '$n$ is a multiple of $2$',
      '$n$ is a multiple of $5$',
      '$n$ is a prime number',
    ],
    r`$12 = 2^2 \times 3$. The factor $3$ makes the decimal recur, unless it is cancelled.¶So the numerator must also have a factor $3$.`,
  ],
  [
    r`Which of these fractions is a recurring decimal?`,
    [r`$\frac{10}{35}$`, r`$\frac{14}{35}$`, r`$\frac{7}{35}$`, r`$\frac{21}{35}$`],
    r`Simplify each one first. $35 = 5 \times 7$, so the $7$ must cancel for the decimal to end.¶$14$, $7$ and $21$ are multiples of $7$, but $10$ is not.`,
  ],
  [
    r`The denominator of a fraction in its simplest form is $2^3 \times 5^2$. What can you say about its decimal?`,
    ['It terminates', 'It recurs', 'It is greater than $1$', 'You must know the numerator'],
    r`The only prime factors are $2$ and $5$.¶Such a denominator can be made into a power of $10$, so the decimal ends, whatever stands on top.`,
  ],
]);

lesson('108:8-1-0b');
num(
  1,
  [
    [2, 9],
    [5, 9],
    [8, 9],
    [3, 9],
  ],
  (n) => [
    `Write $0.\\dot{${n}}$ as a fraction.`,
    n / 9,
    r`Call the decimal $x$. Then $10x = ${n}.\dot{${n}}$.¶Subtract $x$: the parts after the point cancel, so $9x = ${n}$. Divide by $9$.`,
    {
      allow_fraction: true,
      form: 'fraction',
      written_as: ['fraction'],
      tolerance: { abs: 0.00001 },
    },
  ],
);
num(
  2,
  [
    ['27', 3, 11],
    ['45', 5, 11],
    ['12', 4, 33],
    ['81', 9, 11],
  ],
  (d, n, m) => [
    `Write $0.\\dot{${d[0]}}\\dot{${d[1]}}$ as a fraction in its simplest form.`,
    n / m,
    r`Two digits repeat, so multiply by $100$: $100x = ${d}.\dot{${d[0]}}\dot{${d[1]}}$.¶Subtract $x$: $99x = ${d}$, so $x = ${fr(Number(d), 99)}$.¶Simplify: divide the top and the bottom by $${Number(d) / n}$.`,
    {
      allow_fraction: true,
      form: 'fraction',
      written_as: ['simplest_fraction'],
      tolerance: { abs: 0.00001 },
    },
  ],
);
mc(1, [
  [
    r`To write $0.\dot{3}\dot{6}$ as a fraction, you call it $x$. Which step is next?`,
    ['Work out $100x - x$', 'Work out $10x - x$', 'Work out $1000x - x$', 'Work out $100x + x$'],
    r`The part that repeats has two digits, so the decimal must move by two places.¶Then the parts after the point are equal and cancel.`,
  ],
  [
    r`$x = 0.\dot{7}$. What is $10x - x$?`,
    ['$7$', '$0.7$', '$70$', '$7.7$'],
    r`$10x = 7.777\ldots$ and $x = 0.777\ldots$¶The parts after the point are equal, so only the whole number is left.`,
  ],
  [
    r`Which fraction is equal to $0.\dot{0}\dot{5}$?`,
    [r`$\frac{5}{99}$`, r`$\frac{5}{9}$`, r`$\frac{1}{20}$`, r`$\frac{5}{90}$`],
    r`The digits that repeat are $0$ and $5$, so two digits. Use $100x - x = 99x$.¶$100x = 5.\dot{0}\dot{5}$, so $99x = 5$.`,
  ],
  [
    r`$\frac{1}{9} = 0.\dot{1}$. What is $\frac{6}{9}$ as a decimal?`,
    [r`$0.\dot{6}$`, '$0.6$', r`$0.\dot{1}\dot{6}$`, r`$0.1\dot{6}$`],
    r`$\frac{6}{9}$ is six times $\frac{1}{9}$.¶Multiply each digit of $0.111\ldots$ by $6$.`,
  ],
]);
num(
  1,
  [
    ['1.\\dot{3}', 4, 3],
    ['2.\\dot{6}', 8, 3],
    ['1.\\dot{7}', 16, 9],
    ['3.\\dot{2}', 29, 9],
  ],
  (d, n, m) => [
    `Write $${d}$ as a fraction or a mixed number.`,
    n / m,
    r`Keep the whole number, and change only the recurring part: one repeating digit means ninths.¶Then put the two parts together, and simplify if you can.`,
    {
      allow_fraction: true,
      form: 'fraction',
      written_as: ['fraction', 'mixed_number'],
      tolerance: { abs: 0.00001 },
    },
  ],
);

lesson('108:8-2-0a');
const order = (a, b, c, d, e, f, op) => {
  // a/b + c/d × e/f, or the same with a minus
  const s = op === '+' ? 1 : -1;
  return [a * d * f + s * c * e * b, b * d * f];
};
num(
  2,
  [
    [1, 2, 2, 3, 3, 4, '+'],
    [5, 6, 1, 2, 2, 3, '-'],
    [3, 5, 1, 4, 2, 5, '+'],
    [7, 8, 3, 4, 1, 2, '-'],
  ],
  (a, b, c, d, e, f, op) => {
    const [n, m] = order(a, b, c, d, e, f, op);
    return [
      r`Work out $${fr(a, b)} ${op} ${fr(c, d)} \times ${fr(e, f)}$. Give your answer as a fraction or a decimal.`,
      n / m,
      r`There is no bracket, so multiply first: $${fr(c, d)} \times ${fr(e, f)} = ${frac(c * e, d * f).text}$.¶Then ${op === '+' ? 'add' : 'subtract'}, with a common denominator.`,
      plainKey(n, m),
    ];
  },
);
num(
  2,
  [
    [1, 2, 1, 4],
    [5, 6, 1, 3],
    [1, 5, 2, 5],
    [3, 4, 1, 2],
  ],
  (a, b, c, d) => {
    const plus = a / b < c / d || b === 2;
    const n = plus ? a * d + c * b : a * d - c * b;
    const m = b * d;
    return [
      r`Work out $\left(${fr(a, b)} ${plus ? '+' : '-'} ${fr(c, d)}\right)^2$. Give your answer as a fraction or a decimal.`,
      (n / m) ** 2,
      r`Work out the bracket first: $${fr(a, b)} ${plus ? '+' : '-'} ${fr(c, d)} = ${frac(n, m).text}$.¶Then square it: square the top and the bottom.`,
      plainKey(n * n, m * m),
    ];
  },
);

lesson('108:8-3-0a');
num(
  1,
  [
    [4, 9, 3, 8],
    [5, 12, 6, 25],
    [7, 10, 5, 14],
    [8, 15, 9, 16],
  ],
  (a, b, c, d) => {
    const f = frac(a * c, b * d, 'simplest_fraction');
    return [
      r`Work out $${fr(a, b)} \times ${fr(c, d)}$. Give your answer as a fraction in its simplest form.`,
      f.a,
      r`Cancel before you multiply: look for a number on top and one below with a common factor.¶$${a}$ and $${d}$ share $${gcd(a, d)}$, and $${c}$ and $${b}$ share $${gcd(c, b)}$. Divide them out, then multiply what is left.`,
      f.k,
    ];
  },
);
mc(
  1,
  [
    [
      r`\frac{15}{16} \times \frac{8}{9}`,
      r`\frac{5}{2} \times \frac{1}{3}`,
      r`\frac{3}{2} \times \frac{1}{3}`,
      r`\frac{5}{4} \times \frac{2}{9}`,
      r`\frac{5}{2} \times \frac{8}{3}`,
      '$15$ and $9$ share $3$. $8$ and $16$ share $8$.',
    ],
    [
      r`\frac{6}{35} \times \frac{14}{9}`,
      r`\frac{2}{5} \times \frac{2}{3}`,
      r`\frac{6}{5} \times \frac{2}{3}`,
      r`\frac{2}{5} \times \frac{14}{3}`,
      r`\frac{2}{7} \times \frac{2}{3}`,
      '$6$ and $9$ share $3$. $14$ and $35$ share $7$.',
    ],
    [
      r`\frac{10}{21} \times \frac{7}{20}`,
      r`\frac{1}{3} \times \frac{1}{2}`,
      r`\frac{1}{7} \times \frac{1}{2}`,
      r`\frac{1}{3} \times \frac{7}{2}`,
      r`\frac{2}{3} \times \frac{1}{2}`,
      '$10$ and $20$ share $10$. $7$ and $21$ share $7$.',
    ],
    [
      r`\frac{12}{25} \times \frac{5}{18}`,
      r`\frac{2}{5} \times \frac{1}{3}`,
      r`\frac{2}{25} \times \frac{1}{3}`,
      r`\frac{6}{5} \times \frac{1}{3}`,
      r`\frac{2}{5} \times \frac{5}{3}`,
      '$12$ and $18$ share $6$. $5$ and $25$ share $5$.',
    ],
  ],
  (e, a, b, c, d, why) => [
    `Which calculation is equal to $${e}$, with every common factor cancelled?`,
    [a, b, c, d].map((x) => `$${x}$`),
    r`A factor can be cancelled between any top and any bottom of a multiplication.¶${why}`,
  ],
);
num(
  2,
  [
    [2, 1, 4, 1, 1, 3],
    [1, 1, 5, 2, 1, 2],
    [3, 3, 4, 1, 3, 5],
    [2, 2, 5, 1, 7, 8],
  ],
  (w, n, d, u, p, q) => {
    const [a, b] = [w * d + n, u * q + p];
    return [
      r`Work out $${mix(w, n, d)} \times ${mix(u, p, q)}$. Give your answer as a whole number, a mixed number or a decimal.`,
      (a * b) / (d * q),
      r`Write both as improper fractions: $${fr(a, d)} \times ${fr(b, q)}$.¶Cancel the common factors of a top and a bottom. Then multiply.`,
      plainKey(a * b, d * q),
    ];
  },
);

lesson('108:8-4-0a');
num(
  1,
  [
    [3, 8, 9, 16],
    [5, 6, 10, 21],
    [4, 15, 8, 9],
    [7, 12, 14, 15],
  ],
  (a, b, c, d) => {
    const f = frac(a * d, b * c, 'simplest_fraction');
    return [
      r`Work out $${fr(a, b)} \div ${fr(c, d)}$. Give your answer as a fraction in its simplest form.`,
      f.a,
      r`Turn the second fraction upside down and multiply: $${fr(a, b)} \times ${fr(d, c)}$.¶Now cancel: $${a}$ and $${c}$ share $${gcd(a, c)}$, and $${d}$ and $${b}$ share $${gcd(b, d)}$. Then multiply what is left.`,
      f.k,
    ];
  },
);
num(
  2,
  [
    [4, 1, 2, 1, 1, 8],
    [3, 1, 3, 2, 1, 2],
    [2, 2, 5, 1, 1, 15],
    [5, 1, 4, 1, 3, 4],
  ],
  (w, n, d, u, p, q) => {
    const [a, b] = [w * d + n, u * q + p];
    return [
      r`Work out $${mix(w, n, d)} \div ${mix(u, p, q)}$. Give your answer as a whole number, a fraction or a mixed number.`,
      (a * q) / (d * b),
      r`Write both as improper fractions, and turn the second one upside down: $${fr(a, d)} \times ${fr(q, b)}$.¶Cancel the common factors, then multiply.`,
      plainKey(a * q, d * b),
    ];
  },
);
mc(1, [
  [
    r`Hassan works out $\frac{4}{9} \div \frac{2}{3}$ and cancels the $3$ with the $9$ at once. What is wrong?`,
    [
      'He must turn the second fraction upside down first',
      'You can never cancel in a division',
      'He must cancel the $4$ and the $2$ first',
      'Nothing is wrong',
    ],
    r`Cancelling works only in a multiplication, between a top and a bottom.¶First write $\frac{4}{9} \times \frac{3}{2}$. Now the $3$ is on top, and it cancels with the $9$.`,
  ],
  [
    r`Which calculation is equal to $\frac{5}{12} \div \frac{10}{9}$?`,
    [
      r`$\frac{5}{12} \times \frac{9}{10}$`,
      r`$\frac{12}{5} \times \frac{10}{9}$`,
      r`$\frac{5}{12} \times \frac{10}{9}$`,
      r`$\frac{12}{5} \times \frac{9}{10}$`,
    ],
    r`The first fraction stays as it is.¶Only the fraction after the division sign is turned upside down.`,
  ],
  [
    r`Without working it out: is $\frac{5}{8} \div \frac{2}{3}$ greater than $\frac{5}{8}$?`,
    [
      r`Yes, because $\frac{2}{3}$ is less than $1$`,
      r`No, because dividing makes smaller`,
      r`No, because $\frac{2}{3}$ is greater than $\frac{5}{8}$`,
      'Yes, because both are fractions',
    ],
    r`Dividing by a number between $0$ and $1$ makes a positive number greater.¶Compare the second fraction with $1$, not with the first one.`,
  ],
  [
    r`What is the reciprocal of $2\frac{1}{4}$?`,
    [r`$\frac{4}{9}$`, r`$2\frac{4}{1}$`, r`$\frac{9}{4}$`, r`$\frac{1}{4}$`],
    r`Write the mixed number as one fraction first: $\frac{9}{4}$.¶Then turn it upside down. Their product must be $1$.`,
  ],
]);
num(
  2,
  [
    [3, 4, 1, 16],
    [5, 6, 5, 24],
    [9, 10, 3, 20],
    [7, 8, 7, 40],
  ],
  (a, b, c, d) => [
    `A bottle holds $${fr(a, b)}$ of a litre. A small glass holds $${fr(c, d)}$ of a litre.¶How many glasses can be filled from the bottle?`,
    (a * d) / (b * c),
    r`Ask how many times the small amount fits into the big one: $${fr(a, b)} \div ${fr(c, d)}$.¶That is $${fr(a, b)} \times ${fr(d, c)}$. Cancel, then multiply.`,
    { units: ['glasses'] },
  ],
);

lesson('108:8-5-0b');
mc(
  1,
  [
    [r`0.75 \times 48`, r`\frac{3}{4}`, r`\frac{7}{5}`, r`\frac{75}{10}`, r`\frac{4}{3}`],
    [r`0.125 \times 64`, r`\frac{1}{8}`, r`\frac{1}{125}`, r`\frac{12}{5}`, r`\frac{1}{4}`],
    [r`0.6 \times 35`, r`\frac{3}{5}`, r`\frac{1}{6}`, r`\frac{6}{100}`, r`\frac{5}{3}`],
    [r`0.375 \times 24`, r`\frac{3}{8}`, r`\frac{1}{3}`, r`\frac{37}{5}`, r`\frac{8}{3}`],
  ],
  (e, ...m) => [
    `You want to work out $${e}$ without a calculator. Which fraction can you put in the place of the decimal?`,
    m.map((x) => `$${x}$`),
    r`Write the decimal over $10$, $100$ or $1000$, and simplify.¶The fraction must have the same value. Then divide the whole number by the denominator, which is easy here.`,
  ],
);
num(
  1,
  [
    [0.25, 84, 1, 4],
    [0.75, 36, 3, 4],
    [0.125, 56, 1, 8],
    [0.4, 45, 2, 5],
  ],
  (x, n, a, b) => [
    r`Work out $${x} \times ${n}$.`,
    R(x * n),
    r`Change the decimal to a fraction: $${x} = ${fr(a, b)}$.¶$${n} \div ${b} = ${n / b}$, and then multiply by $${a}$.`,
  ],
);
num(
  2,
  [
    [1, 2, 0.3],
    [3, 4, 0.15],
    [1, 5, 0.65],
    [2, 5, 0.27],
  ],
  (a, b, x) => [
    r`Work out $${fr(a, b)} + ${x}$.`,
    R(a / b + x),
    r`Write both in the same form. Here the fraction is an easy decimal: $${fr(a, b)} = ${a / b}$.¶Then add: $${a / b} + ${x}$.`,
    { allow_fraction: true },
  ],
);
mc(1, [
  [
    r`In which calculation is it better to use fractions than decimals?`,
    [
      r`$\frac{1}{3} + 0.5$`,
      r`$\frac{1}{2} + 0.7$`,
      r`$\frac{1}{4} + 0.35$`,
      r`$\frac{3}{10} + 0.2$`,
    ],
    r`Change the fraction to a decimal in your head. Does the decimal end?¶$\frac{1}{3} = 0.333\ldots$ does not, so decimals are not exact there.`,
  ],
  [
    r`What is the exact answer to $\frac{2}{3} \times 0.9$?`,
    ['$0.6$', '$0.59$', '$0.594$', '$0.66$'],
    r`$\frac{2}{3}$ is a recurring decimal, so change the $0.9$ to a fraction: $\frac{9}{10}$.¶$\frac{2}{3} \times \frac{9}{10}$ cancels to $\frac{3}{5}$.`,
  ],
  [
    r`Which is the easiest way to work out $3.5 \times \frac{4}{7}$?`,
    [
      r`$\frac{7}{2} \times \frac{4}{7}$`,
      r`$3.5 \times 0.571$`,
      r`$3.5 \times 4.7$`,
      r`$\frac{35}{100} \times \frac{4}{7}$`,
    ],
    r`$\frac{4}{7}$ does not give a decimal that ends.¶But $3.5$ is an easy fraction, and then the $7$ cancels.`,
  ],
  [
    r`Which pair has the same value?`,
    [
      r`$0.45$ and $\frac{9}{20}$`,
      r`$0.45$ and $\frac{4}{5}$`,
      r`$0.8$ and $\frac{1}{8}$`,
      r`$0.35$ and $\frac{3}{5}$`,
    ],
    r`Write each decimal over $100$ and simplify.¶$\frac{45}{100}$: divide the top and the bottom by $5$.`,
  ],
]);
num(
  2,
  [
    [2.5, 1, 1, 5],
    [1.5, 2, 2, 3],
    [4.5, 1, 1, 3],
    [0.6, 3, 1, 3],
  ],
  (x, w, n, d) => [
    r`Work out $${x} \times ${mix(w, n, d)}$.`,
    R((x * (w * d + n)) / d),
    r`Write both as fractions, so that factors can cancel.¶$${x} = ${frac(x * 10, 10).text}$ and $${mix(w, n, d)} = ${fr(w * d + n, d)}$.¶Cancel, and then multiply.`,
    { allow_fraction: true },
  ],
);

lesson('109:9-1-0a');
mc(
  1,
  [
    [
      [5, 9, 13, 17],
      [5, 9, 14, 20],
      [3, 6, 12, 24],
      [1, 4, 9, 16],
    ],
    [
      [20, 17, 14, 11],
      [20, 18, 15, 11],
      [64, 32, 16, 8],
      [2, 3, 5, 8],
    ],
    [
      [0.5, 1.2, 1.9, 2.6],
      [0.5, 1, 2, 4],
      [1, 8, 27, 64],
      [3, 4, 6, 9],
    ],
    [
      [-7, -2, 3, 8],
      [-7, -6, -4, -1],
      [1, 3, 9, 27],
      [10, 9, 7, 4],
    ],
  ],
  (...s) => [
    'Which sequence is linear?',
    s.map((t) => `$${t.join(', \\; ')}$`),
    r`Find the differences between terms next to each other. In a linear sequence they are all equal.¶Here only one sequence has the same difference each time: $${R(s[0][1] - s[0][0])}$.`,
  ],
);
mc(
  1,
  [
    [
      '"Multiply by $2$"',
      'Non-linear',
      'The difference grows, because each term is doubled: $3$, $6$, $12$, $24$.',
    ],
    [
      '"Subtract $6$"',
      'Linear',
      'Each term is $6$ less than the one before, always the same step.',
    ],
    ['"Square, then add $1$"', 'Non-linear', 'The steps grow quickly: $1$, $2$, $5$, $26$.'],
    ['"Add $0.25$"', 'Linear', 'Each step is $0.25$. The step need not be a whole number.'],
  ],
  (rule, a, why) => [
    `The rule of a sequence from term to term is ${rule}. What kind of sequence is it?`,
    [
      a,
      a === 'Linear' ? 'Non-linear' : 'Linear',
      'Neither linear nor non-linear',
      'It depends only on the first term',
    ],
    r`A sequence is linear when it goes up or down by the same amount each time.¶${why}`,
  ],
);
num(
  2,
  [
    [4, 2, 3, 5],
    [10, 1, 2, 6],
    [1, 3, 2, 5],
    [7, 4, 3, 4],
  ],
  (a, s, g, n) => {
    const t = [a];
    for (let i = 0; i < n + 1; i += 1) t.push(t[i] + s + i * g);
    return [
      `A sequence begins $${t.slice(0, 4).join(', \\; ')}$¶The differences go up by the same amount each time. Work out the next term.`,
      t[4],
      r`Write down the differences: $${[0, 1, 2].map((i) => s + i * g).join('$, $')}$. They go up by $${g}$.¶So the next difference is $${s + 3 * g}$. Add it to the last term.`,
    ];
  },
);

lesson('109:9-1-0b');
num(
  1,
  [
    [2, 3],
    [5, -19],
    [1, 4],
    [4, -12],
  ],
  (a, c) => {
    const f = (x) => x * x + c;
    return [
      `The first term of a sequence is $${a}$. The rule from term to term is "square, then ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$".¶Work out the third term.`,
      f(f(a)),
      r`Use the rule twice, one step at a time.¶Second term: $${a}^2 ${sg(c)} = ${f(a)}$.¶Third term: $${br(f(a))}^2 ${sg(c)} = ${f(f(a))}$.`,
    ];
  },
);
num(
  2,
  [
    [6, 30],
    [4, 9],
    [7, 44],
    [5, 27],
  ],
  (x, t) => [
    `The rule of a sequence from term to term is "square, then ${t - x * x < 0 ? 'subtract' : 'add'} $${Math.abs(t - x * x)}$". The second term is $${t}$, and all the terms are positive.¶Work out the first term.`,
    x,
    r`Go backwards: undo the last step first.¶$${t} ${sg(x * x - t)} = ${x * x}$.¶Then undo the square: take the positive square root.`,
  ],
);

lesson('109:9-2-0a');
ex(
  2,
  [
    [20, 3],
    [15, 4],
    [32, 5],
    [9, 2],
  ],
  (c, m) => [
    `Work out an expression for the $n$th term of this sequence.¶$${[1, 2, 3, 4].map((n) => c - m * n).join(', \\; ')}$`,
    [`${c}-${m}n`],
    r`The terms go down by $${m}$ each time, so the expression has $-${m}n$.¶For $n = 1$ that is $-${m}$, and the first term is $${c - m}$. So add $${c}$.`,
    { form: 'formula' },
  ],
);
num(
  1,
  [
    [50, 4, 9],
    [18, 5, 6],
    [100, 7, 12],
    [6, 1.5, 8],
  ],
  (c, m, n) => [
    `The $n$th term of a sequence is $${c} - ${m}n$. Work out term number $${n}$.`,
    c - m * n,
    r`Put $${n}$ in the place of $n$, and multiply before you subtract.¶$${m} \times ${n} = ${m * n}$, and $${c} - ${m * n} = ${c - m * n}$.`,
  ],
);
num(
  2,
  [
    [40, 3],
    [55, 6],
    [71, 8],
    [29, 4],
  ],
  (c, m) => [
    `The $n$th term of a sequence is $${c} - ${m}n$.¶What is the position of the first negative term?`,
    Math.floor(c / m) + 1,
    r`A term is negative when $${m}n$ is greater than $${c}$.¶$${c} \div ${m}$ is a little more than $${Math.floor(c / m)}$, so $n$ must be at least $${Math.floor(c / m) + 1}$.¶Check: $${c} - ${m} \times ${Math.floor(c / m) + 1} = ${c - m * (Math.floor(c / m) + 1)}$.`,
  ],
);

lesson('109:9-2-0b');
const quad = (a, b, c) => [1, 2, 3, 4, 5].map((n) => a * n * n + b * n + c);
num(
  1,
  [
    [1, 2, 3],
    [2, 0, 1],
    [3, -1, 4],
    [1, 5, -2],
  ],
  (a, b, c) => {
    const t = quad(a, b, c);
    const d = [0, 1, 2].map((i) => t[i + 1] - t[i]);
    return [
      `A sequence begins $${t.slice(0, 4).join(', \\; ')}$¶What is its second difference?`,
      2 * a,
      r`First find the differences of the terms: $${d.join('$, $')}$.¶Then find the differences of these numbers. They are all equal.`,
    ];
  },
);
mc(
  1,
  [
    [[1, 1, 3], 'quadratic'],
    [[0, 7, 2], 'linear'],
    [[2, -1, 5], 'quadratic'],
    [[0, -3, 30], 'linear'],
  ],
  ([a, b, c], kind) => {
    const t = quad(a, b, c);
    return [
      `What kind of sequence is $${t.join(', \\; ')}$?`,
      kind === 'quadratic'
        ? [
            'Quadratic, because the second differences are equal',
            'Linear, because the first differences are equal',
            'Neither, because the first differences are not equal',
            'Linear, because the second differences are equal',
          ]
        : [
            'Linear, because the first differences are equal',
            'Quadratic, because the second differences are all $2$',
            'Neither, because there are no squares',
            'Quadratic, because the terms change',
          ],
      r`Work out the first differences: $${[0, 1, 2, 3].map((i) => t[i + 1] - t[i]).join('$, $')}$.¶When they are equal, the sequence is linear. When they are not, look at the second differences.`,
    ];
  },
);
num(
  2,
  [
    [1, 3, 1],
    [2, 1, 0],
    [1, -2, 8],
    [3, 2, -1],
  ],
  (a, b, c) => {
    const t = quad(a, b, c);
    const d = [0, 1, 2, 3].map((i) => t[i + 1] - t[i]);
    return [
      `The second differences of this sequence are equal.¶$${t.slice(0, 4).join(', \\; ')}$¶Work out the next term.`,
      t[4],
      r`The first differences are $${d.slice(0, 3).join('$, $')}$, and they go up by $${2 * a}$ each time.¶So the next one is $${d[2]} + ${2 * a} = ${d[3]}$. Add it to the last term, $${t[3]}$.`,
    ];
  },
);
mc(1, [
  [
    'The second differences of a sequence are all $0$. What do you know?',
    [
      'The sequence is linear',
      'The sequence is quadratic',
      'All the terms are $0$',
      'All the terms are equal',
    ],
    r`Second differences of $0$ mean that the first differences do not change.¶A sequence with equal first differences goes up or down in equal steps.`,
  ],
  [
    r`What are the second differences of the sequence with $n$th term $n^2$?`,
    ['$2$', '$1$', '$3$', '$n$'],
    r`Write the terms: $1$, $4$, $9$, $16$.¶The first differences are $3$, $5$, $7$. See by how much they grow.`,
  ],
  [
    r`Which sequence has the same second difference as $n^2$?`,
    [r`$n^2 + 10$`, r`$2n^2$`, r`$10n$`, r`$n^3$`],
    r`Adding $10$ moves every term up by the same amount, so the differences do not change.¶Doubling the terms doubles all the differences.`,
  ],
  [
    'The first three differences of a sequence are $4$, $7$ and $10$. What is the next difference, when the second difference stays the same?',
    ['$13$', '$14$', '$17$', '$11$'],
    r`The differences themselves go up in equal steps.¶$7 - 4 = 3$ and $10 - 7 = 3$, so add $3$ again.`,
  ],
]);

lesson('109:9-2-0c');
num(
  1,
  [
    [3, 1],
    [2, -4],
    [4, 10],
    [5, 0],
  ],
  (n, c) => [
    `The $n$th term of a sequence is $n^3${c ? ` ${sg(c)}` : ''}$. Work out term number $${n}$.`,
    n ** 3 + c,
    r`Put $${n}$ in the place of $n$. The cube is $${n} \times ${n} \times ${n} = ${n ** 3}$, not $${n} \times 3$.${c ? `¶Then ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$.` : ''}`,
  ],
);

lesson('109:9-3-0a');
num(
  2,
  [
    [5, 7, 32],
    [3, -2, 7],
    [6, 4, 40],
    [4, -9, 7],
  ],
  (x, c, y) => [
    `A function is $y = x^2 ${sg(c)}$. The input $x$ is positive, and the output is $${y}$.¶Work out the input.`,
    x,
    r`Undo the steps from the end: first ${c < 0 ? 'add' : 'subtract'} $${Math.abs(c)}$.¶$${y} ${sg(-c)} = ${y - c}$.¶Then undo the square: take the positive square root of $${y - c}$.`,
  ],
);

const machine = (...s) => ({
  kind: 'machine',
  machine: { form: 'steps', input: 'x', steps: s, output: 'y' },
});
lesson('109:9-3-0b');
ex(
  1,
  [
    ['square', 4, '+'],
    ['cube', 7, '-'],
    ['square', 9, '-'],
    ['cube', 2, '+'],
  ],
  (p, c, op) => [
    `A function machine ${p}s the input $x$ and then ${op === '+' ? 'adds' : 'subtracts'} $${c}$.¶Write the function as an equation. Type only what $y$ is equal to.`,
    [`x^${p === 'square' ? 2 : 3}${op}${c}`],
    r`Write the steps in order. To ${p} $x$ gives it the power $${p === 'square' ? 2 : 3}$.¶The second step works on this result, so ${op === '+' ? 'add' : 'subtract'} $${c}$ after it.`,
    { form: 'formula' },
    {
      f: machine(p, `${op === '+' ? '+' : '−'} ${c}`),
      c: { by_eye: `x^${p === 'square' ? 2 : 3} ${op} ${c}` },
    },
  ],
);
mc(
  1,
  [
    [
      'multiplies by $3$, then squares',
      'y = (3x)^2',
      'y = 3x^2',
      r`y = 9x`,
      'y = 3(x + 2)',
      'The square works on the whole of $3x$, so a bracket is needed.',
    ],
    [
      'squares, then multiplies by $3$',
      'y = 3x^2',
      'y = (3x)^2',
      r`y = 6x`,
      'y = (x + 3)^2',
      'Only $x$ is squared. The $3$ comes after that, so no bracket is needed.',
    ],
    [
      'adds $5$, then cubes',
      'y = (x + 5)^3',
      'y = x^3 + 5',
      'y = 3(x + 5)',
      'y = x + 125',
      'The cube works on the whole of $x + 5$, so a bracket is needed.',
    ],
    [
      'cubes, then adds $5$',
      'y = x^3 + 5',
      'y = (x + 5)^3',
      'y = 3x + 5',
      'y = 5x^3',
      'Only $x$ is cubed. The $5$ is added after that.',
    ],
  ],
  (w, a, b, c, d, why) => [
    `A function machine ${w}. Which equation shows it?`,
    [a, b, c, d].map((x) => `$${x}$`),
    `Follow the steps in their order, and ask what each step works on.¶${why}`,
  ],
);
num(
  1,
  [
    [2, 4, 3],
    [5, -2, 2],
    [3, 1, 4],
    [10, -6, 1],
  ],
  (a, x, k) => [
    `A function is $y = ${a}x^2 + ${k}$. Work out $y$ when $x = ${x}$.`,
    a * x * x + k,
    r`Square the input first, then multiply, then add.¶$${br(x)}^2 = ${x * x}$, and $${a} \times ${x * x} = ${a * x * x}$. Then add $${k}$.`,
  ],
);
ex(
  2,
  [
    [2, 1, [1, 3, 4]],
    [1, 5, [0, 3, 6]],
    [3, 0, [2, 4, 5]],
    [1, -4, [2, 3, 7]],
  ],
  (a, c, xs) => [
    `The equation of a function has the form $y = ${a === 1 && c ? 'x^2 + c' : c ? 'ax^2 + c' : 'ax^2'}$.¶Use the table to find the function. Type only what $y$ is equal to.`,
    [`${a === 1 ? '' : a}x^2${c ? (c < 0 ? '' : '+') + c : ''}`],
    r`Write the squares of the inputs beside the outputs: $${xs.map((x) => x * x).join('$, $')}$ and $${xs.map((x) => a * x * x + c).join('$, $')}$.¶See what must be done to each square to get the output. The same steps must work for all three.`,
    { form: 'formula' },
    {
      f: {
        kind: 'table',
        rows: [
          ['x', ...xs.map(String)],
          ['y', ...xs.map((x) => `${a * x * x + c}`)],
        ],
      },
      c: { by_eye: `${a}*${xs[2]}^2 + ${c} = ${a * xs[2] ** 2 + c}` },
    },
  ],
);
mc(1, [
  [
    r`Which two inputs give the same output for $y = x^2$?`,
    ['$-3$ and $3$', '$0$ and $1$', '$2$ and $4$', '$-1$ and $-2$'],
    r`Squaring a negative number gives a positive one.¶So a number and its negative have the same square.`,
  ],
  [
    r`For which function can $y$ be negative?`,
    ['$y = x^3$', '$y = x^2$', '$y = x^2 + 4$', '$y = (x + 1)^2$'],
    r`A square is never negative, whatever the input is.¶A negative number multiplied three times stays negative.`,
  ],
  [
    r`What is the inverse of $y = x^3$?`,
    [r`$x = \sqrt[3]{y}$`, r`$x = \dfrac{y}{3}$`, '$x = 3y$', r`$x = \sqrt{y}$`],
    r`The function multiplies $x$ three times: $x \times x \times x$.¶The inverse must find the number whose cube is $y$.`,
  ],
  [
    r`$y = (2x)^2$. Which function is the same?`,
    ['$y = 4x^2$', '$y = 2x^2$', '$y = 4x$', '$y = 2x + 2$'],
    r`Write out the square: $2x \times 2x$.¶Multiply the numbers and the letters apart.`,
  ],
]);

lesson('110:10-1-0a');
num(
  1,
  [
    [50, 20, 290, 3],
    [30, 45, 255, 4],
    [25, 60, 310, 2],
    [40, 15, 245, 5],
  ],
  (a, b, t, x) => [
    `A family buys $x$ adult tickets at $${a}$ pounds and $y$ child tickets at $${b}$ pounds. They pay $${t}$ pounds, so $${a}x + ${b}y = ${t}$.¶They buy $${x}$ adult tickets. How many child tickets do they buy?`,
    (t - a * x) / b,
    r`Put $x = ${x}$ into the equation: $${a} \times ${x} = ${a * x}$.¶So $${b}y = ${t} - ${a * x} = ${t - a * x}$. Then divide by $${b}$.`,
    { units: ['tickets'] },
  ],
);
ex(
  2,
  [
    ['tables', 't', 4, 'sofas', 's', 3, 52],
    ['cars', 'c', 5, 'buses', 'b', 40, 250],
    ['boxes', 'b', 12, 'bags', 'g', 8, 120],
    ['bikes', 'b', 2, 'cars', 'c', 4, 70],
  ],
  (u, x, a, v, y, b, t) => [
    `There are places for $${a}$ on each of the ${u} and for $${b}$ on each of the ${v}. With $${x}$ ${u} and $${y}$ ${v} there are $${t}$ places in total.¶Write an equation for this.`,
    [`${a}${x}+${b}${y}=${t}`],
    r`The ${u} give $${a}$ places each, so $${a}$ times $${x}$. The ${v} give $${b}$ times $${y}$.¶Add the two, and set the sum equal to the total.`,
    { form: 'formula' },
  ],
);

lesson('110:10-2-0a');
num(
  1,
  [
    [3, 4, 24],
    [5, 2, 30],
    [2, 7, 28],
    [6, 5, 60],
  ],
  (a, b, c) => [
    `A line has the equation $${a}x + ${b}y = ${c}$.¶What is the $x$-coordinate of the point where it crosses the $x$-axis?`,
    c / a,
    r`On the $x$-axis the height is zero, so put $y = 0$.¶Then $${a}x = ${c}$. Divide by $${a}$.`,
  ],
);
mc(
  1,
  [
    [4, 3, 24],
    [2, 5, 20],
    [3, 7, 21],
    [5, 4, 40],
  ],
  (a, b, c) => [
    `You want to draw the line $${a}x + ${b}y = ${c}$. Which two points do you join?`,
    [
      [
        [c / a, 0],
        [0, c / b],
      ],
      [
        [0, c / a],
        [c / b, 0],
      ],
      [
        [a, 0],
        [0, b],
      ],
      [
        [c, 0],
        [0, c],
      ],
    ].map(([p, q]) => `$(${p.join(', ')})$ and $(${q.join(', ')})$`),
    r`Find where the line crosses each axis.¶With $y = 0$: $${a}x = ${c}$, so $x = ${c / a}$. With $x = 0$: $${b}y = ${c}$, so $y = ${c / b}$.`,
  ],
);

lesson('110:10-2-0b');
num(
  1,
  [
    [1, 3, -4],
    [1, -5, 3],
    [2, 1, -3],
    [-1, 10, -2],
  ],
  (a, c, x) => [
    `A curve has the equation $y = ${co(a, 'x')}^2 ${sg(c)}$. The point $(${x}, k)$ is on the curve.¶Work out the value of $k$.`,
    a * x * x + c,
    r`Put $x = ${x}$ into the equation, and square before anything else.¶$${br(x)}^2 = ${x * x}$${a === 1 ? '' : r`, and $${a} \times ${x * x} = ${a * x * x}$`}. Then ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$.`,
  ],
);
mc(1, [
  [
    r`What does the graph of $y = x^2$ look like?`,
    [
      'A curve with its lowest point at $(0, 0)$',
      'A straight line through $(0, 0)$',
      'A curve with its highest point at $(0, 0)$',
      'A circle round $(0, 0)$',
    ],
    r`Make a small table: for $x = -2, -1, 0, 1, 2$ the values are $4, 1, 0, 1, 4$.¶They fall to zero and rise again, on both sides in the same way.`,
  ],
  [
    r`How do you get the graph of $y = x^2 + 3$ from the graph of $y = x^2$?`,
    [
      'Move it up by $3$',
      'Move it down by $3$',
      'Move it right by $3$',
      'Make it three times as steep',
    ],
    r`Compare the values for the same $x$.¶Every $y$ is $3$ greater than before.`,
  ],
  [
    r`Why must the points of $y = x^2$ be joined with a smooth curve, not with straight lines?`,
    [
      'The steepness changes all the time',
      'The points are too far apart',
      'A curve is easier to draw',
      'The points are on a circle',
    ],
    r`Take a value between two points, such as $x = 1.5$: $y = 2.25$.¶The straight line from $(1, 1)$ to $(2, 4)$ would give $2.5$ there.`,
  ],
  [
    r`Which point is on the curve $y = x^2 - 4$?`,
    ['$(-3, 5)$', '$(-3, -13)$', '$(3, 2)$', '$(0, 4)$'],
    r`Put the first number in the place of $x$, and see whether you get the second.¶$(-3)^2 = 9$, and $9 - 4 = 5$.`,
  ],
]);

lesson('110:10-3-0a');
ex(
  2,
  [
    [2, 1, 7],
    [6, 3, 12],
    [-4, 2, 10],
    [-9, 3, 15],
  ],
  (a, b, c) => [
    `The equation of a line is $${co(a, 'x')} + ${co(b, 'y')} = ${c}$. Write it in the form $y = mx + c$.`,
    [`y=${-a / b === 1 ? '' : -a / b}x+${c / b}`],
    r`Get the $y$ part alone: ${a < 0 ? 'add' : 'subtract'} $${Math.abs(a)}x$ on both sides, so $${co(b, 'y')} = ${co(-a, 'x')} + ${c}$.${b === 1 ? '' : `¶Then divide every term by $${b}$.`}`,
    { form: 'formula' },
  ],
);

lesson('110:10-4-0a');
num(
  1,
  [
    [1, 2, -1, 8, 3],
    [2, -1, -1, 5, 2],
    [1, 0, -2, 9, 3],
    [3, -5, 1, 1, 3],
  ],
  (m, c, n, d, x) => {
    return [
      'Two lines are drawn on the grid.¶What is the $x$-coordinate of the point where they cross?',
      x,
      r`Find the point that is on both lines. Then go straight to the $x$-axis and read the number there.¶The first coordinate is $x$, the second is $y$. Here the point is $(${x}, ${m * x + c})$.`,
      undefined,
      {
        f: {
          ...graph([0, 6, 1], [-5, 10, 1], []),
          lines: [
            { m, c },
            { m: n, c: d },
          ],
        },
        c: { by_eye: `${m}*${x} + ${c} = ${n}*${x} + ${d}` },
        reads: true,
      },
    ];
  },
);
num(
  2,
  [
    [24, 5, 8],
    [60, 10, 20],
    [30, 2, 8],
    [45, 3, 12],
  ],
  (f, a, b) => [
    `Shop A hires a bike for $${f}$ pounds and $${a}$ pounds for each hour. Shop B takes $${b}$ pounds for each hour and nothing else.¶After how many hours do both cost the same?`,
    f / (b - a),
    r`The two lines cross where both costs are equal: $${f} + ${a}x = ${b}x$.¶Subtract $${a}x$: $${f} = ${b - a}x$. Then divide by $${b - a}$.`,
    { units: ['hours', 'h'] },
  ],
);
mc(1, [
  [
    'Two cost lines cross at $(6, 90)$, with hours across and pounds up. What does this point tell you?',
    [
      'For $6$ hours both cost $90$ pounds',
      'For $90$ hours both cost $6$ pounds',
      'The first costs $6$ pounds more',
      'Both are free after $6$ hours',
    ],
    r`A point has two numbers: how far across, and how high.¶Both lines go through it, so at this time both have the same cost.`,
  ],
  [
    'Line A is below line B before they cross and above it after that. The lines show costs. When is A cheaper?',
    ['Before the crossing', 'After the crossing', 'Always', 'Only at the crossing'],
    r`The height of a line is the cost.¶The lower line is the cheaper one. Look where A is lower.`,
  ],
  [
    r`How many points do the lines $y = 2x + 1$ and $y = 2x - 5$ have in common?`,
    ['None', 'One', 'Two', 'All of them'],
    r`Compare the gradients: both are $2$.¶Lines with the same gradient are parallel, and these two start at different heights.`,
  ],
  [
    r`Which point is on both lines, $y = x + 3$ and $y = 3x - 1$?`,
    ['$(2, 5)$', '$(1, 4)$', '$(5, 2)$', '$(0, 3)$'],
    r`Put the coordinates into both equations. A point of only one line is not enough.¶$2 + 3 = 5$ and $3 \times 2 - 1 = 5$.`,
  ],
]);
num(
  2,
  [
    [45, 10, 5],
    [120, 30, 10],
    [90, 15, 3],
    [120, 20, 4],
  ],
  (a, l, g) => [
    `Tank A holds $${a}$ litres and loses $${l}$ litres each minute. Tank B is empty and gains $${g}$ litres each minute. Both begin now.¶After how many minutes do they hold the same amount?`,
    a / (l + g),
    r`After $x$ minutes A holds $${a} - ${l}x$ and B holds $${g}x$. The two lines cross where these are equal.¶$${a} - ${l}x = ${g}x$, so $${a} = ${l + g}x$. Divide.`,
    { units: ['minutes', 'min'] },
  ],
);

const speed = (pts, xm, xs, ym, ys) =>
  graph([0, xm, xs, 'Time (seconds)'], [0, ym, ys, 'Speed (m/s)'], [pts]);
lesson('110:10-4-0b');
num(
  1,
  [
    [4, 12, 10, 16],
    [5, 15, 12, 20],
    [2, 9, 6, 12],
    [6, 10, 14, 16],
  ],
  (a, b, v, e) => [
    'The speed-time graph shows a bike ride.¶For how many seconds does the speed stay the same?',
    b - a,
    r`The height is the speed. It stays the same where the graph is flat and not at zero.¶The flat part goes from $${a}$ to $${b}$ seconds. Subtract.`,
    { units: ['s', 'seconds'] },
    {
      f: speed(
        [
          [0, 0],
          [a, v],
          [b, v],
          [e, 0],
        ],
        20,
        1,
        14,
        2,
      ),
      c: { measure: 'flat_length', of: 0 },
    },
  ],
);
num(
  2,
  [
    [6, 9],
    [10, 8],
    [5, 12],
    [8, 7],
  ],
  (t, v) => [
    `A runner has a steady speed of $${v}$ m/s for $${t}$ seconds. On a speed-time graph this is a flat line.¶Work out the area under the line. It is the distance in metres.`,
    t * v,
    r`The area under a flat line is a rectangle: the time is its width and the speed is its height.¶$${t} \times ${v} = ${t * v}$. This is the same as speed times time.`,
    { units: ['m', 'metres', 'meters'] },
  ],
);
mc(1, [
  [
    'What does a flat part above zero on a speed-time graph show?',
    ['A steady speed', 'A stop', 'A growing speed', 'The way back'],
    r`Read the vertical axis: it is the speed, not the distance.¶Flat means that the speed does not change. It is a stop only at the height zero.`,
  ],
  [
    'A part of a speed-time graph goes down to zero. What does the car do?',
    [
      'It slows down and stops',
      'It drives back',
      'It drives down a hill',
      'It drives at a steady speed',
    ],
    r`The height is the speed, so the speed gets smaller.¶At zero the car stands still. Nothing is said about the direction.`,
  ],
  [
    'Two graphs look the same: a straight line that goes up from $(0, 0)$. One is a distance-time graph, the other a speed-time graph. What is different?',
    [
      'The first shows a steady speed, the second a growing speed',
      'The first shows a growing speed, the second a steady speed',
      'Nothing, they show the same',
      'The first shows a stop',
    ],
    r`In the first, equal times give equal distances.¶In the second, the speed itself is greater each second.`,
  ],
  [
    'On a speed-time graph, line P is steeper than line Q, and both go up from zero. What is true?',
    ['P gets faster more quickly', 'P goes back', 'P is slower', 'P starts later'],
    r`The steepness shows how much the speed changes each second.¶Steeper means that the speed grows more in the same time.`,
  ],
]);
num(
  2,
  [
    [4, 12],
    [6, 18],
    [5, 20],
    [8, 10],
  ],
  (t, v) => [
    'The speed-time graph shows a car that starts from rest.¶Work out the distance in metres. It is the area under the graph.',
    (t * v) / 2,
    r`The area under the line is a triangle with a base of $${t}$ seconds and a height of $${v}$ m/s.¶$\frac{1}{2} \times ${t} \times ${v} = ${(t * v) / 2}$.`,
    { units: ['m', 'metres', 'meters'] },
    {
      f: speed(
        [
          [0, 0],
          [t, v],
        ],
        10,
        1,
        20,
        2,
      ),
      c: { by_eye: `${t}*${v}/2 = ${(t * v) / 2}` },
    },
  ],
);

lesson('111:11-1-0a');
num(
  2,
  [
    [4, 3, 28, 'sugar', 'butter'],
    [5, 2, 30, 'sand', 'cement'],
    [7, 4, 42, 'juice', 'water'],
    [3, 8, 36, 'red paint', 'white paint'],
  ],
  (a, b, d, x, y) => [
    `A mix uses ${x} and ${y} in the ratio $${a} : ${b}$. There are $${d}$ ${x.includes('paint') || x === 'juice' ? 'litres' : 'kg'} of ${x}.¶How many ${x.includes('paint') || x === 'juice' ? 'litres' : 'kg'} of ${y} are there?`,
    (d / a) * b,
    r`The ${x} is $${a}$ parts, so one part is $${d} \div ${a} = ${d / a}$.¶The ${y} is $${b}$ parts. Multiply.`,
    { units: [x.includes('paint') || x === 'juice' ? 'litres' : 'kg'] },
  ],
);

lesson('111:11-2-0a');
num(
  1,
  [
    [4, 60, 7],
    [6, 150, 10],
    [5, 35, 12],
    [8, 200, 3],
  ],
  (n, p, m) => [
    `$${n}$ notebooks cost $${p}$ pounds. How many pounds do $${m}$ of them cost?`,
    (p / n) * m,
    r`The cost grows in the same way as the number: this is direct proportion. Find the cost of one first.¶$${p} \div ${n} = ${p / n}$ for one, and then multiply by $${m}$.`,
    { units: MONEY },
  ],
);
mc(1, [
  [
    'Which two quantities are in direct proportion?',
    [
      'The number of equal coins and their total mass',
      'The speed of a car and the time of a trip',
      'The age of a child and its height',
      'The number of workers and the time for a job',
    ],
    r`In direct proportion, twice as much of one gives twice as much of the other.¶Test each pair with "twice as many".`,
  ],
  [
    '$y$ is directly proportional to $x$. What happens to $y$ when $x$ is multiplied by $3$?',
    ['It is multiplied by $3$', 'It is divided by $3$', 'It goes up by $3$', 'It stays the same'],
    r`The ratio between the two never changes.¶So whatever you multiply one by, you must multiply the other by too.`,
  ],
  [
    'What does the graph of two quantities in direct proportion look like?',
    [
      'A straight line through $(0, 0)$',
      'A straight line that starts above $(0, 0)$',
      'A curve that goes down',
      'A flat line',
    ],
    r`For nothing of the first there is nothing of the second, so the graph starts at zero.¶Equal steps in one give equal steps in the other.`,
  ],
  [
    'A taxi costs $10$ pounds to start and $4$ pounds for each kilometre. Is the cost in direct proportion to the distance?',
    [
      'No, because of the fixed $10$ pounds',
      'Yes, because it grows by $4$ each time',
      'Yes, because the graph is a straight line',
      'No, because $10$ is greater than $4$',
    ],
    r`Compare $5$ km and $10$ km: $30$ pounds and $50$ pounds.¶The distance doubled, but the cost did not.`,
  ],
]);
num(
  2,
  [
    [250, 4, 10],
    [300, 6, 15],
    [180, 3, 8],
    [420, 7, 9],
  ],
  (g, n, m) => [
    `A recipe for $${n}$ people needs $${g}$ g of rice. How many grams of rice are needed for $${m}$ people?`,
    (g / n) * m,
    r`Find the amount for one person: $${g} \div ${n} = ${g / n}$.¶Then multiply by $${m}$. Check: more people need more rice.`,
    { units: ['g', 'grams'], unit_asked: true },
  ],
);
num(
  2,
  [
    [12, 90, 30],
    [15, 240, 64],
    [8, 100, 75],
    [25, 400, 112],
  ],
  (l, d, k) => [
    `A car uses $${l}$ litres of fuel for $${d}$ km. How many litres does it use for $${k}$ km?`,
    R((l / d) * k),
    r`The fuel is in direct proportion to the distance.¶For $1$ km the car uses $${l} \div ${d}$ litres, so for $${k}$ km it uses $${l} \times ${k} \div ${d}$.`,
    { units: ['litres', 'l'] },
  ],
);

lesson('111:11-2-0b');
mc(1, [
  [
    '$6$ taps fill a pool in $10$ hours. How long do $12$ of these taps need?',
    ['$5$ hours', '$20$ hours', '$10$ hours', '$16$ hours'],
    r`Twice as many taps bring twice as much water each hour.¶So they need half of the time: this is inverse proportion.`,
  ],
  [
    'Which two quantities are in inverse proportion?',
    [
      'The speed of a train and the time for the same trip',
      'The number of pens and their cost',
      'The side of a square and its perimeter',
      'The hours of work and the pay',
    ],
    r`In inverse proportion, twice as much of one gives half as much of the other.¶Test each pair with "twice as much".`,
  ],
  [
    '$x$ and $y$ are in inverse proportion. $x$ is divided by $4$. What happens to $y$?',
    ['It is multiplied by $4$', 'It is divided by $4$', 'It goes down by $4$', 'It stays the same'],
    r`The product $x \times y$ never changes.¶When one factor becomes four times smaller, the other must become four times greater.`,
  ],
  [
    'Food lasts $8$ horses for $15$ days. Which calculation gives the days for $10$ horses?',
    [r`$8 \times 15 \div 10$`, r`$10 \times 15 \div 8$`, r`$8 \times 10 \div 15$`, r`$15 \div 10$`],
    r`First find how long the food lasts one horse: eight times as long, $8 \times 15$ days.¶Then share these days among $10$ horses.`,
  ],
]);
