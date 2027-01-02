// Level 8, chapter 1: integers.
import { factors } from '../../exam-bank/lib.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a * b) / gcd(a, b);
const powers = (n) => {
  const c = new Map();
  factors(n).forEach((p) => c.set(p, (c.get(p) ?? 0) + 1));
  return [...c].map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`));
};
const product = (n) => powers(n).join(r` \times `);
const br = (n) => (n < 0 ? `(${n})` : `${n}`);

lesson('1:1-1-0b');
num(
  1,
  [
    [7, 6],
    [12, 4],
    [15, 5],
    [9, 8],
  ],
  (n, k) => [
    `What is multiple number ${k} of $${n}$? The first multiple is $${n}$ itself.`,
    n * k,
    r`The multiples of $${n}$ are $${n} \times 1$, $${n} \times 2$, $${n} \times 3$ and so on.¶Multiple number ${k} is $${n} \times ${k} = ${n * k}$.`,
  ],
);
num(
  1,
  [
    [8, 50],
    [7, 60],
    [12, 100],
    [9, 70],
  ],
  (n, top) => [
    `What is the largest multiple of $${n}$ that is less than $${top}$?`,
    Math.floor((top - 1) / n) * n,
    r`Count up in steps of $${n}$ until you pass $${top}$.¶$${n} \times ${Math.floor((top - 1) / n)} = ${Math.floor((top - 1) / n) * n}$, and the next multiple, $${(Math.floor((top - 1) / n) + 1) * n}$, is not less than $${top}$.`,
  ],
);
mc(
  1,
  [
    [6, 84, 76, 92, 64],
    [8, 96, 84, 92, 108],
    [7, 91, 87, 93, 82],
    [9, 126, 119, 124, 136],
  ],
  (n, a, b, c, d) => [
    `Which number is a multiple of $${n}$?`,
    [a, b, c, d].map((x) => `$${x}$`),
    r`A multiple of $${n}$ divides by $${n}$ with nothing left over.¶$${a} \div ${n} = ${a / n}$ exactly. The others leave a remainder.`,
  ],
);
num(
  2,
  [
    [4, 6, 40],
    [6, 8, 100],
    [5, 4, 50],
    [3, 7, 110],
  ],
  (a, b, top) => [
    `How many numbers from $1$ to $${top}$ are multiples of both $${a}$ and $${b}$?`,
    Math.floor(top / lcm(a, b)),
    r`A number that is a multiple of both is a multiple of their lowest common multiple, $${lcm(a, b)}$.¶The multiples of $${lcm(a, b)}$ up to $${top}$ are ${Array.from({ length: Math.floor(top / lcm(a, b)) }, (_, i) => `$${lcm(a, b) * (i + 1)}$`).join(', ')}.`,
    { units: ['numbers'] },
  ],
);
mc(1, [
  [
    'Which statement is true?',
    [
      '$45$ is a multiple of $9$',
      '$9$ is a multiple of $45$',
      '$45$ is a factor of $9$',
      '$45$ is a multiple of $7$',
    ],
    r`A multiple comes from multiplying, so it is at least as big as the number itself.¶$9 \times 5 = 45$, so $45$ is a multiple of $9$, and $9$ is a factor of $45$.`,
  ],
  [
    'Which statement is true?',
    [
      'Every multiple of $6$ is also a multiple of $3$',
      'Every multiple of $3$ is also a multiple of $6$',
      'Every multiple of $5$ ends in $5$',
      'Every multiple of $7$ is odd',
    ],
    r`Test each sentence with a few multiples.¶$6 = 3 \times 2$, so every multiple of $6$ is a multiple of $3$. But $9$ is a multiple of $3$ and not of $6$, $10$ is a multiple of $5$, and $14$ is a multiple of $7$.`,
  ],
  [
    'Two multiples of $8$ are added. What can you say about the total?',
    [
      'It is always a multiple of $8$',
      'It is never a multiple of $8$',
      'It is always a multiple of $16$',
      'It is always an odd number',
    ],
    r`Try some: $8 + 16 = 24$ and $8 + 32 = 40$.¶Both parts are made of groups of $8$, so the total is also made of groups of $8$. It need not be a multiple of $16$: $24$ is not.`,
  ],
  [
    'Which of these is a multiple of $2$, of $3$ and of $5$?',
    ['$90$', '$45$', '$50$', '$36$'],
    r`A multiple of all three is a multiple of $2 \times 3 \times 5 = 30$.¶$30 \times 3 = 90$. The others miss one: $45$ is odd, $50$ does not divide by $3$, and $36$ does not divide by $5$.`,
  ],
]);

lesson('1:1-1-0c');
mc(
  1,
  [
    [61, 51, 57, 63],
    [83, 81, 87, 91],
    [97, 93, 99, 95],
    [71, 69, 77, 75],
  ],
  (p, a, b, c) => [
    'Which number is prime?',
    [p, a, b, c].map((x) => `$${x}$`),
    r`A prime number has exactly two factors, $1$ and itself. Test each one with $2$, $3$, $5$ and $7$.¶$${a} = ${product(a)}$, $${b} = ${product(b)}$ and $${c} = ${product(c)}$. None of the four small primes divides $${p}$.`,
  ],
);
num(1, [24, 32, 48, 62], (n) => {
  const isPrime = (x) => factors(x).length === 1;
  let p = n + 1;
  while (!isPrime(p)) p += 1;
  return [
    `What is the smallest prime number greater than $${n}$?`,
    p,
    r`Test the numbers after $${n}$ one at a time. An even number above $2$ is never prime.¶$${p}$ is the first one that no smaller prime divides.`,
  ];
});
num(
  2,
  [
    [20, 30],
    [30, 40],
    [40, 50],
    [60, 80],
  ],
  (a, b) => {
    const ps = Array.from({ length: b - a }, (_, i) => a + i).filter(
      (x) => factors(x).length === 1,
    );
    return [
      `How many prime numbers are there between $${a}$ and $${b}$?`,
      ps.length,
      r`Leave out the even numbers and the numbers that end in $5$. Then test the rest with $3$ and $7$.¶The primes are ${ps.map((x) => `$${x}$`).join(', ')}.`,
      { units: ['primes', 'prime numbers', 'numbers'] },
    ];
  },
);
ex(
  2,
  [
    [3, 7],
    [5, 11],
    [3, 13],
    [7, 11],
  ],
  (p, q) => [
    `The product of two prime numbers is $${p * q}$. What are the two numbers? Write the smaller one first, with a comma between them.`,
    `${p}, ${q}`,
    r`Divide $${p * q}$ by the primes in order: $2$, $3$, $5$, $7$ and so on.¶The first one that divides exactly is $${p}$: $${p * q} \div ${p} = ${q}$, and $${q}$ is prime too.`,
  ],
);
mc(1, [
  [
    'Why is $1$ not a prime number?',
    ['It has only one factor', 'It is an odd number', 'It is too small', 'It has no factors'],
    r`Count the factors. A prime number has exactly two different factors.¶The only factor of $1$ is $1$, so it has one factor and is not prime.`,
  ],
  [
    'Which statement about prime numbers is true?',
    [
      '$2$ is the only even prime number',
      'All prime numbers are odd',
      'All odd numbers are prime',
      '$9$ is a prime number',
    ],
    r`Look for an example that breaks each sentence.¶$2$ is prime and even, so not all primes are odd. $9 = 3 \times 3$ is odd but not prime. Every other even number divides by $2$, so $2$ is the only even prime.`,
  ],
  [
    'Omar says: "$91$ is prime because it is not in the $2$, $3$ or $5$ times table." What did he miss?',
    [
      r`$91 = 7 \times 13$`,
      r`$91 = 9 \times 11$`,
      'Nothing, $91$ is prime',
      '$91$ is an even number',
    ],
    r`He must test every prime up to the square root of $91$, which is a little more than $9$. So $7$ is still missing.¶$91 \div 7 = 13$ exactly, so $91$ has more than two factors.`,
  ],
  [
    'Two different prime numbers are multiplied. How many factors does the answer have?',
    ['$4$', '$2$', '$3$', '$6$'],
    r`Try an example: $3 \times 5 = 15$.¶The factors of $15$ are $1$, $3$, $5$ and $15$. It is the same for any two different primes: $1$, each prime, and the product.`,
  ],
]);

lesson('1:1-1-0d');
ex(2, [84, 90, 126, 132, 140], (n) => [
  `Write $${n}$ as a product of its prime factors. Use powers where you can, and write $\\times$ between the numbers.`,
  [powers(n).join('*')],
  r`Draw a factor tree: split $${n}$ into two factors, and go on until every end is prime.¶The ends are ${factors(
    n,
  )
    .map((x) => `$${x}$`)
    .join(', ')}. Equal primes make a power: $${n} = ${product(n)}$.`,
  { form: 'power' },
]);
num(
  2,
  [
    [3, 2, 1],
    [2, 1, 2],
    [4, 1, 1],
    [1, 3, 1],
  ],
  (a, b, c) => {
    const n = 2 ** a * 3 ** b * 5 ** c;
    return [
      r`A number is written as $${product(n)}$.¶What is the number?`,
      n,
      r`Work out each power first, then multiply.¶$${[
        [2, a],
        [3, b],
        [5, c],
      ]
        .map(([p, e]) => p ** e)
        .join(r` \times `)} = ${n}$.`,
    ];
  },
);

lesson('1:1-1-0e');
num(
  1,
  [
    [24, 36],
    [40, 60],
    [28, 70],
    [45, 75],
  ],
  (a, b) => [
    `Work out the highest common factor of $${a}$ and $${b}$.`,
    gcd(a, b),
    r`Write both numbers as products of primes, and take the primes they share.¶$${a} = ${product(a)}$ and $${b} = ${product(b)}$.¶The shared part is $${product(gcd(a, b))}$, which is $${gcd(a, b)}$.`,
  ],
);
mc(
  1,
  [
    [18, 48, 6],
    [32, 56, 8],
    [27, 63, 9],
    [30, 105, 15],
  ],
  (a, b, h) => [
    `Hana divides $${a}$ and $${b}$ by their highest common factor. Which two numbers does she get?`,
    [
      [a / h, b / h],
      [a / 3 ** Number(h % 3 === 0) / (h % 3 === 0 ? 1 : 2), b / (h % 3 === 0 ? 3 : 2)],
      [h, a / h],
      [a - h, b - h],
    ].map(([x, y]) => `$${x}$ and $${y}$`),
    r`First find the biggest number that divides both.¶The highest common factor of $${a}$ and $${b}$ is $${h}$.¶$${a} \div ${h} = ${a / h}$ and $${b} \div ${h} = ${b / h}$. These two share no factor but $1$.`,
  ],
);
num(
  2,
  [
    [48, 60, 'pens', 'pencils'],
    [54, 72, 'dates', 'figs'],
    [42, 70, 'red beads', 'blue beads'],
    [80, 64, 'stickers', 'cards'],
  ],
  (a, b, x, y) => [
    `Salma has $${a}$ ${x} and $${b}$ ${y}. She makes bags that are all the same and uses everything. What is the greatest number of bags she can make?`,
    gcd(a, b),
    r`The number of bags must divide both $${a}$ and $${b}$, and it must be as big as possible. So find the highest common factor.¶$${a} = ${product(a)}$ and $${b} = ${product(b)}$, and they share $${product(gcd(a, b))}$.¶That gives $${gcd(a, b)}$ bags.`,
    { units: ['bags'] },
  ],
);

lesson('1:1-1-0f');
num(
  1,
  [
    [8, 12],
    [10, 15],
    [9, 12],
    [14, 21],
  ],
  (a, b) => [
    `Work out the lowest common multiple of $${a}$ and $${b}$.`,
    lcm(a, b),
    r`List the multiples of the bigger number until one is also a multiple of the smaller.¶Or use primes: $${a} = ${product(a)}$ and $${b} = ${product(b)}$. Take the highest power of each prime: $${product(lcm(a, b))} = ${lcm(a, b)}$.`,
  ],
);
num(
  2,
  [
    [6, 72, 18],
    [4, 60, 20],
    [5, 75, 15],
    [6, 90, 18],
  ],
  (h, l, a) => [
    `Two numbers have a highest common factor of $${h}$ and a lowest common multiple of $${l}$. One of the numbers is $${a}$. What is the other number?`,
    (h * l) / a,
    r`For two numbers, the HCF times the LCM equals the product of the numbers.¶$${h} \times ${l} = ${h * l}$, and $${h * l} \div ${a} = ${(h * l) / a}$.¶Check: the HCF of $${a}$ and $${(h * l) / a}$ is $${h}$.`,
  ],
);
num(
  2,
  [
    [8, 10, 3],
    [6, 9, 4],
    [12, 15, 3],
    [10, 25, 3],
  ],
  (a, b, k) => [
    `A red light flashes every $${a}$ seconds and a green light every $${b}$ seconds. They flash together now. How many seconds later do they flash together for the ${k === 3 ? 'third' : 'fourth'} time after now?`,
    lcm(a, b) * k,
    r`They flash together at every common multiple of $${a}$ and $${b}$. The lowest one is $${lcm(a, b)}$.¶After now, the times are $${lcm(a, b)}$, $${lcm(a, b) * 2}$, $${lcm(a, b) * 3}$ and so on, so multiply: $${lcm(a, b)} \times ${k} = ${lcm(a, b) * k}$.`,
    { units: ['s', 'seconds'], unit_asked: true, comparatives: ['later'] },
  ],
);

lesson('1:1-2-0a');
mc(
  1,
  [
    [-4, -7, 3],
    [-6, -5, 2],
    [-8, -3, 4],
    [-9, -2, 5],
  ],
  (a, b, c) => [
    `Which calculation has a negative answer?`,
    [
      r`$${a} \times ${br(b)} \times ${br(-c)}$`,
      r`$${a} \times ${br(b)}$`,
      r`$${br(a)}^2$`,
      r`$${c} \times ${-a}$`,
    ],
    r`Count the negative numbers that are multiplied. An even count gives a positive answer, an odd count a negative one.¶$${a} \times ${br(b)} \times ${br(-c)}$ has three negatives: $${a * b} \times ${br(-c)} = ${a * b * -c}$.`,
  ],
);

lesson('1:1-2-0b');
num(
  1,
  [
    [-56, 8],
    [72, -9],
    [-65, -5],
    [-84, 7],
  ],
  (a, b) => [
    r`Work out $${a} \div ${br(b)}$.`,
    a / b,
    r`Divide the numbers without their signs, then decide the sign. Equal signs give a positive answer, different signs a negative one.¶$${Math.abs(a)} \div ${Math.abs(b)} = ${Math.abs(a / b)}$, so the answer is $${a / b}$.`,
  ],
);
num(
  1,
  [
    [-6, 9],
    [5, -12],
    [-8, -7],
    [-4, 15],
  ],
  (b, q) => [
    r`$n \div ${br(b)} = ${q}$¶Work out the value of $n$.`,
    b * q,
    r`Multiplying undoes dividing, so multiply $${q}$ by $${b}$.¶$${br(q)} \times ${br(b)} = ${b * q}$.`,
  ],
);
num(
  2,
  [
    [-48, 6, -2],
    [90, -9, 5],
    [-64, -8, -4],
    [-100, 10, -5],
  ],
  (a, b, c) => [
    r`Work out $${a} \div ${br(b)} \div ${br(c)}$.`,
    a / b / c,
    r`Divide from left to right, and decide the sign at each step.¶$${a} \div ${br(b)} = ${a / b}$.¶$${a / b} \div ${br(c)} = ${a / b / c}$.`,
  ],
);

lesson('1:1-2-0c');
num(
  2,
  [
    [4, -7, 3],
    [-5, 2, -6],
    [8, -12, 5],
    [-9, 3, -4],
  ],
  (a, b, c) => [
    r`Work out $(${a} + ${br(b)}) \times ${br(c)}$.`,
    (a + b) * c,
    r`Work out the bracket first, then multiply.¶$${a} + ${br(b)} = ${a + b}$.¶$${a + b} \times ${br(c)} = ${(a + b) * c}$.`,
  ],
);

lesson('1:1-3-0a');
ex(1, [64, 121, 169, 225], (n) => [
  `Solve $x^2 = ${n}$. Write both answers, the positive one first, with a comma between them.`,
  [`${Math.sqrt(n)}, -${Math.sqrt(n)}`],
  r`Find the number that gives $${n}$ when it is squared. Then remember its negative: a negative times a negative is positive.¶$${Math.sqrt(n)}^2 = ${n}$ and $(-${Math.sqrt(n)})^2 = ${n}$.`,
]);

lesson('1:1-3-0b');
num(1, [-6, -5, -10, -2], (n) => [
  `Work out $(${n})^3$.`,
  n ** 3,
  r`A cube is the number multiplied three times: $${br(n)} \times ${br(n)} \times ${br(n)}$.¶$${br(n)} \times ${br(n)} = ${n * n}$, and $${n * n} \times ${br(n)} = ${n ** 3}$.`,
]);
num(
  1,
  [
    [3, 27],
    [-4, -64],
    [-6, -216],
    [5, 125],
  ],
  (x, c) => [
    r`Solve $x^3 ${c < 0 ? '+' : '-'} ${Math.abs(c)} = 0$.`,
    x,
    r`Get $x^3$ alone first: $x^3 = ${c}$.¶Then take the cube root. A cube has only one root, with the same sign as the number.¶$${br(x)}^3 = ${c}$, so $x = ${x}$.`,
  ],
);

lesson('1:1-3-0c');
mc(1, [
  [
    'Which of these is a natural number?',
    ['$17$', '$-17$', '$1.7$', r`$\frac{1}{7}$`],
    r`Natural numbers are the counting numbers and zero: $0$, $1$, $2$, $3$ and so on.¶A negative number, a decimal such as $1.7$ and a fraction such as $\frac{1}{7}$ are not natural numbers.`,
  ],
  [
    'Which of these is not an integer?',
    [r`$\frac{9}{4}$`, r`$\frac{8}{4}$`, '$-20$', '$0$'],
    r`An integer is a whole number: positive, negative or zero. Work out the fractions first.¶$\frac{8}{4} = 2$ is whole, but $\frac{9}{4} = 2.25$ is not.`,
  ],
  [
    'Which of these is a rational number but not an integer?',
    ['$-0.5$', '$-5$', '$50$', r`$\sqrt{25}$`],
    r`A rational number can be written as a fraction of two integers.¶$-0.5 = -\frac{1}{2}$ is rational and not whole. The others are whole: $\sqrt{25} = 5$.`,
  ],
  [
    'Which of these is an integer and also a natural number?',
    ['$250$', '$-250$', '$2.5$', '$0.25$'],
    r`A natural number is a counting number or zero, so it must be whole and not negative.¶$-250$ is an integer but not a natural number. $2.5$ and $0.25$ are not whole.`,
  ],
]);
mc(1, [
  [
    'Which statement is true?',
    [
      'Every natural number is an integer',
      'Every integer is a natural number',
      'Every rational number is an integer',
      'No integer is rational',
    ],
    r`Look for one example that breaks a sentence.¶$-3$ is an integer and not a natural number. $\frac{1}{2}$ is rational and not an integer. Every integer $n$ is $\frac{n}{1}$, so it is rational. The natural numbers are all whole, so they are integers.`,
  ],
  [
    '$-999$ belongs to which groups?',
    [
      'Integers and rational numbers',
      'Natural numbers and integers',
      'Rational numbers only',
      'Natural numbers only',
    ],
    r`Check each group in turn.¶It is whole, so it is an integer. It is $\frac{-999}{1}$, so it is rational. It is negative, so it is not a natural number.`,
  ],
  [
    'Which number is in none of these groups: natural numbers, integers?',
    ['$3.25$', '$3$', '$-3$', '$325$'],
    r`Natural numbers and integers are all whole.¶$3.25$ has a part after the point, so it is in neither group. It is still rational: $\frac{13}{4}$.`,
  ],
  [
    'Why is $4.7$ a rational number?',
    [
      r`It can be written as $\frac{47}{10}$`,
      'It is a counting number',
      'It is a whole number',
      'It is greater than zero',
    ],
    r`A number is rational when it is a fraction of two integers.¶$4.7$ is $47$ tenths, so it is $\frac{47}{10}$. Being positive is not the reason: negative numbers can be rational too.`,
  ],
]);
num(
  2,
  [
    [['-7', '0', '12', '3.5', r`\frac{6}{2}`], 4, 'integers'],
    [['-1', '5', r`\frac{10}{5}`, '0.8', '40'], 3, 'natural numbers'],
    [['-2.5', '-2', r`\frac{1}{3}`, r`\sqrt{16}`, '9'], 3, 'integers'],
    [['-11', '11', '1.1', r`\frac{11}{11}`, r`\sqrt{100}`], 3, 'natural numbers'],
  ],
  (list, n, group) => [
    `Here are five numbers.¶${list.map((x) => `$${x}$`).join(', ')}¶How many of them are ${group}?`,
    n,
    group === 'integers'
      ? r`Work out the fractions and roots first. Then count the whole numbers: positive, negative or zero.¶A number with a part after the point is not an integer.`
      : r`Work out the fractions and roots first. Then count the natural numbers: $0$, $1$, $2$, $3$ and so on.¶A negative number, or one with a part after the point, is not a natural number.`,
  ],
);
ex(
  1,
  [
    [0.3, '3/10'],
    [0.07, '7/100'],
    [1.9, '19/10'],
    [-0.9, '-9/10'],
  ],
  (d, f) => [
    `Show that $${d}$ is rational: write it as a fraction of two integers.`,
    [f],
    r`Read the place of the last digit: tenths or hundredths. That place is the denominator.¶Put the digits without the point on top.`,
    { form: 'fraction' },
  ],
);

lesson('1:1-4-0b');
ex(
  1,
  [
    [5, 3, 4],
    [9, 2, 6],
    [11, 5, 1],
    [4, 7, 2],
  ],
  (b, m, n) => [
    r`Write $${b}^{${m}} \times ${n === 1 ? b : `${b}^{${n}}`}$ as a single power.`,
    [`${b}^${m + n}`],
    r`The base is the same, so add the indices.${n === 1 ? ` A number with no index has the index $1$.` : ''}¶$${m} + ${n} = ${m + n}$, and the base stays $${b}$.`,
    { form: 'power' },
  ],
);
num(
  1,
  [
    [6, 2, 7],
    [8, 4, 9],
    [3, 5, 11],
    [12, 1, 6],
  ],
  (b, m, t) => [
    r`$${m === 1 ? b : `${b}^{${m}}`} \times ${b}^{n} = ${b}^{${t}}$¶Work out the value of $n$.`,
    t - m,
    r`When powers of the same number are multiplied, the indices are added.¶So $${m} + n = ${t}$, and $n = ${t} - ${m}$.`,
  ],
);
ex(
  2,
  [
    [2, 3, 4],
    [7, 2, 5],
    [10, 6, 2],
    [3, 4, 3],
  ],
  (b, m, n) => [
    `Write $(${b}^{${m}})^{${n}}$ as a single power.`,
    [`${b}^${m * n}`],
    r`The power means $${b}^{${m}}$ multiplied by itself, $${n}$ times.¶Adding $${m}$ again and again, $${n}$ times, is $${m} \times ${n} = ${m * n}$.`,
    { form: 'power' },
  ],
);

lesson('1:1-4-0c');
ex(
  1,
  [
    [8, 7, 3],
    [5, 9, 1],
    [12, 6, 4],
    [2, 15, 9],
  ],
  (b, m, n) => [
    r`Write $${b}^{${m}} \div ${n === 1 ? b : `${b}^{${n}}`}$ as a single power.`,
    [`${b}^${m - n}`],
    r`The base is the same, so subtract the indices.${n === 1 ? ' A number with no index has the index $1$.' : ''}¶$${m} - ${n} = ${m - n}$, and the base stays $${b}$.`,
    { form: 'power' },
  ],
);
num(
  1,
  [
    [6, 9, 4],
    [7, 12, 5],
    [11, 8, 2],
    [4, 10, 7],
  ],
  (b, m, a) => [
    r`$${b}^{${m}} \div ${b}^{n} = ${b}^{${a}}$¶Work out the value of $n$.`,
    m - a,
    r`When powers of the same number are divided, the indices are subtracted.¶So $${m} - n = ${a}$, and $n = ${m} - ${a}$.`,
  ],
);
num(
  2,
  [
    [6, 5, 9],
    [9, 4, 11],
    [3, 8, 10],
    [10, 7, 12],
  ],
  (b, m, t) => [
    r`Work out the value of $\dfrac{${b}^{${m}} \times ${b}^{${t - m + 2}}}{${b}^{${t}}}$.`,
    b ** 2,
    r`Add the indices on top, then subtract the index below.¶$${m} + ${t - m + 2} = ${t + 2}$ and $${t + 2} - ${t} = 2$.¶$${b}^2 = ${b * b}$.`,
  ],
);
mc(1, [
  [
    r`Karim writes $6^8 \div 6^2 = 6^4$. What is his mistake?`,
    [
      'He divided the indices, but he must subtract them',
      'He subtracted the indices, but he must divide them',
      'He must change the base to $1$',
      'He made no mistake',
    ],
    r`Write out the powers: eight sixes on top and two below. Two of them cancel.¶Six sixes are left, so the answer is $6^6$. The indices are subtracted.`,
  ],
  [
    r`Mona writes $10^7 \div 10^3 = 1^4$. What is her mistake?`,
    [
      'She divided the bases, but the base stays $10$',
      'She must add the indices',
      'The index must be $21$',
      'She made no mistake',
    ],
    r`Cancel three tens from seven tens.¶Four tens are left: $10^4$. Only the index changes; the base stays the same.`,
  ],
  [
    r`Which calculation is not equal to $5^3$?`,
    [r`$5^9 \div 5^3$`, r`$5^7 \div 5^4$`, r`$5^4 \div 5$`, r`$5^{10} \div 5^7$`],
    r`Subtract the indices in each one.¶$9 - 3 = 6$, but $7 - 4$, $4 - 1$ and $10 - 7$ are all $3$.`,
  ],
  [
    r`What is $9^5 \div 9^5$?`,
    ['$1$', '$0$', '$9$', r`$9^{10}$`],
    r`Any number, other than zero, divided by itself is the same.¶The indices say so too: $9^{5 - 5} = 9^0$, and a number to the power zero is $1$.`,
  ],
]);
