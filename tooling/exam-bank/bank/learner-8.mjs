// Exam questions for the chapters of Level 8.
import { DEG, MONEY, R, co, factors, fr, frac, gcd, q, sg, sq } from '../lib.mjs';
const pf = (n) => {
  const c = {};
  factors(n).forEach((p) => (c[p] = (c[p] ?? 0) + 1));
  return c;
};
const show = (c) =>
  Object.entries(c)
    .map(([p, e]) => (e > 1 ? `${p}^${e}` : p))
    .join(' \\times ');

// 1 Integers
q(
  '1:1-1-0e',
  2,
  [
    [180, 252],
    [168, 280],
    [210, 315],
    [144, 216],
  ],
  ([a, b]) => ({
    s: `Two ropes are $${a}$ cm and $${b}$ cm long. Both are cut into pieces of the same length, with nothing left over.\n\nWork out the greatest possible length of a piece.`,
    a: gcd(a, b),
    k: { units: ['cm'] },
    sol: `The length must divide both numbers, so find the highest common factor.\n\n$${a} = ${show(pf(a))}$ and $${b} = ${show(pf(b))}$.\n\nMultiply the primes they share, each with the smaller power: $${gcd(a, b)}$ cm. A smaller common factor also cuts both ropes, but the pieces are not the longest.`,
  }),
);
q(
  '1:1-1-0f',
  2,
  [
    [12, 18],
    [16, 24],
    [15, 20],
    [18, 24],
  ],
  ([a, b]) => ({
    s: `One bus leaves a station every $${a}$ minutes and another every $${b}$ minutes. They leave together at noon.\n\nAfter how many minutes do they next leave together?`,
    a: (a * b) / gcd(a, b),
    k: { units: ['minutes', 'min', 'mins'], unit_asked: true },
    sol: `They leave together after a common multiple of both times, so find the lowest one.\n\n$${a} = ${show(pf(a))}$ and $${b} = ${show(pf(b))}$. Take the higher power of each prime: $${(a * b) / gcd(a, b)}$ minutes. Multiplying $${a} \\times ${b}$ gives a common multiple, but not the first.`,
  }),
);
q(
  '1:1-2-0c',
  2,
  [
    [60, 90, 8, 2.5],
    [40, 70, 6, 1.5],
    [30, 95, 10, 0.5],
    [20, 60, 4, 3.5],
  ],
  ([a, b, c, d]) => ({
    s: `Work out $${a} - ${b} + ${c}^2 \\times ${d}$.`,
    a: R(a - b + c * c * d),
    k: { form: 'number' },
    sol: `Work in the right order: the power, then the multiplication, then add and subtract from left to right.\n\n$${c}^2 = ${c * c}$ and $${c * c} \\times ${d} = ${R(c * c * d)}$.\n\n$${a} - ${b} = ${a - b}$, so the answer is $${a - b} + ${R(c * c * d)} = ${R(a - b + c * c * d)}$.`,
  }),
);
q(
  '1:1-2-0b',
  1,
  [
    [-7, 6, -9],
    [8, -4, -11],
    [-12, 3, -5],
    [9, -8, -6],
  ],
  ([a, b, c]) => ({
    s: 'Which calculation has a positive answer?',
    m: [
      `$${-Math.abs(a)} \\times ${c}$`,
      `$${-Math.abs(a)} \\times ${Math.abs(b)}$`,
      `$${Math.abs(b) * 4} \\div (-4)$`,
      `$${c} - ${Math.abs(b)}$`,
    ],
    sol: 'Look at the signs. Two negative numbers multiplied or divided give a positive answer. One negative and one positive give a negative answer. Taking a positive number from a negative one gives a number that is even more negative.',
  }),
);
q('1:1-3-0b', 1, [[-27], [-64], [-1000], [-216]], ([n]) => ({
  s: `Work out $\\sqrt[3]{${n}}$.`,
  a: Math.round(Math.cbrt(n)),
  k: { form: 'number' },
  sol: `Find the number that gives $${n}$ when it is multiplied by itself three times.\n\n$(${Math.round(Math.cbrt(n))}) \\times (${Math.round(Math.cbrt(n))}) \\times (${Math.round(Math.cbrt(n))}) = ${n}$, so the cube root is $${Math.round(Math.cbrt(n))}$. A negative number has a negative cube root.`,
}));
q('1:1-3-0a', 1, [[144], [225], [289], [256]], ([n]) => ({
  s: `Nour squares a number and gets $${n}$. There are two numbers she could have started with.\n\nWhat is the smaller one?`,
  a: -Math.sqrt(n),
  sol: `Both a positive number and its negative give the same square.\n\n$${Math.sqrt(n)}^2 = ${n}$ and $(-${Math.sqrt(n)})^2 = ${n}$. The smaller number is $-${Math.sqrt(n)}$.`,
}));
q(
  '1:1-4-0c',
  1,
  [
    [7, 20, 18],
    [12, 9, 7],
    [6, 15, 12],
    [11, 14, 12],
  ],
  ([b, m, n]) => ({
    s: `Work out the value of $${b}^{${m}} \\div ${b}^{${n}}$.`,
    a: b ** (m - n),
    k: { form: 'number' },
    sol: `The bases are the same, so subtract the indices: $${m} - ${n} = ${m - n}$.\n\n$${b}^{${m - n}} = ${b ** (m - n)}$. The base does not cancel to $1$.`,
  }),
);
q(
  '1:1-1-0d',
  2,
  [
    [5, 8],
    [4, 9],
    [6, 5],
    [5, 12],
  ],
  ([a, b]) => {
    const m = 15 * b;
    const c = pf(m);
    c[2] = (c[2] ?? 0) + a;
    c[3] = (c[3] ?? 0) + a;
    return {
      s: `$6^${a} \\times ${m}$ is written as a product of prime factors.\n\nWhat is the power of $2$ in the product?`,
      a: c[2],
      sol: `Write each part with prime factors, then add the indices of $2$.\n\n$6^${a} = 2^${a} \\times 3^${a}$ and $${m} = ${show(pf(m))}$.\n\nThe index of $2$ is $${c[2]}$.`,
    };
  },
);

// 2 Expressions, formulae and equations
q(
  '2:2-1-0a',
  2,
  [
    [6, 3],
    [5, 3],
    [2, 6],
    [7, 2],
  ],
  ([d, t]) => ({
    s: `Mariam has $p$ stickers. Omar has $${d}$ fewer than Mariam. Laila has $${t}$ times as many as Omar.\n\nWrite an expression for the total number of stickers. Give your answer in its simplest form.`,
    e: [`${t + 2}p-${d * (t + 1)}`],
    k: { form: 'simplest' },
    sol: `Write each person's number, then add.\n\nOmar has $p - ${d}$ and Laila has $${t}(p - ${d}) = ${t}p - ${t * d}$.\n\nThe total is $p + p - ${d} + ${t}p - ${t * d} = ${t + 2}p - ${d * (t + 1)}$. Remember to multiply the $${d}$ by $${t}$ too.`,
  }),
);
q('2:2-1-0a', 2, [[3], [5], [7], [4]], ([w]) => ({
  s: `A rectangle is $(x + ${w})$ cm wide. Its length is twice its width.\n\nWrite an expression for its perimeter in cm. Give your answer in its simplest form.`,
  e: [`6x+${6 * w}`, `6(x+${w})`],
  k: { form: 'simplest', units: ['cm'], unit_asked: true },
  sol: `The length is $2(x + ${w}) = 2x + ${2 * w}$.\n\nAdd two widths and two lengths: $2(x + ${w}) + 2(2x + ${2 * w}) = 6x + ${6 * w}$. Adding one width and one length gives only half of the perimeter.`,
}));
q(
  '2:2-2-0a',
  1,
  [
    [2, -9],
    [5, -6],
    [3, -9],
    [4, -7],
  ],
  ([a, x]) => ({
    s: `Work out the value of $${a}x^2$ when $x = ${x}$.`,
    a: a * x * x,
    sol: `Square $x$ first, then multiply by $${a}$.\n\n$(${x})^2 = ${x * x}$ and $${a} \\times ${x * x} = ${a * x * x}$. The square of a negative number is positive.`,
  }),
);
q(
  '2:2-2-0c',
  2,
  [
    [8, 4, 9],
    [4, 3, 5],
    [9, 5, 2],
    [6, 4, 7],
  ],
  ([a, b, c]) => ({
    s: `$y = \\dfrac{x + ${a}}{${b}p + ${c}}$\n\nRearrange the formula to make $x$ the subject. Type only what $x$ is equal to.`,
    e: [`y(${b}p+${c})-${a}`, `${b}py+${c}y-${a}`],
    k: { form: 'formula' },
    sol: `Undo the division first: multiply both sides by the whole denominator.\n\n$y(${b}p + ${c}) = x + ${a}$\n\nThen subtract $${a}$: $x = y(${b}p + ${c}) - ${a}$. The bracket is needed, because all of the denominator is multiplied.`,
  }),
);
q(
  '2:2-3-0a',
  1,
  [
    [7, 3, -4],
    [4, 3, -5],
    [3, 4, -2],
    [6, 2, -7],
  ],
  ([a, b, c]) => ({
    s: `Expand $${a}t(t^2 ${sg(b, 't')} ${sg(c)})$.`,
    e: [`${a}t^3+${a * b}t^2${a * c}t`],
    k: { form: 'expanded' },
    sol: `Multiply every term in the bracket by $${a}t$.\n\n$${a}t \\times t^2 = ${a}t^3$, $${a}t \\times ${b}t = ${a * b}t^2$ and $${a}t \\times (${c}) = ${a * c}t$.\n\nTogether: $${a}t^3 + ${a * b}t^2 - ${-a * c}t$.`,
  }),
);
q(
  '2:2-4-0a',
  2,
  [
    [20, 12, 28],
    [8, 20, 12],
    [15, 10, 25],
    [14, 21, 35],
  ],
  ([a, b, c]) => {
    const g = gcd(gcd(a, b), c);
    return {
      s: `Factorise $${a}x^2 + ${b}x - ${c}xy$ fully.`,
      e: [`${g}x(${a / g}x+${b / g}-${c / g}y)`],
      k: { form: 'factorised' },
      sol: `Find the highest common factor of all three terms: the numbers share $${g}$ and every term has an $x$, so it is $${g}x$.\n\nDivide each term by $${g}x$: $${g}x(${a / g}x + ${b / g} - ${c / g}y)$. Check it by expanding.`,
    };
  },
);
q(
  '2:2-5-0b',
  3,
  [
    [5, 4, 2, 7],
    [3, 5, 4, 2],
    [4, 3, 2, 8],
    [6, 2, 3, 5],
  ],
  ([a, b, c, x]) => {
    const rhs = a * (b * x + 1) + c * x;
    return {
      s: `Solve $${a}(${b}x + 1) = ${rhs} - ${co(c, 'x')}$.`,
      a: x,
      k: { form: 'number' },
      sol: `Expand the bracket, then collect the $x$ terms on one side.\n\n$${a * b}x + ${a} = ${rhs} - ${c}x$\n\n$${a * b + c}x = ${rhs - a}$\n\n$x = ${x}$. Add $${c}x$ to both sides; subtracting it is the usual mistake.`,
    };
  },
);
q(
  '2:2-6-0a',
  1,
  [
    [9, 5],
    [6, 2],
    [3, 4],
    [7, 3],
  ],
  ([n, d]) => ({
    s: `Which inequality is equivalent to $x \\le ${n}$?`,
    m: [
      `$x + ${d} \\le ${n + d}$`,
      `$x - ${d} \\le ${n + d}$`,
      `$2x < ${2 * n}$`,
      `$x - ${d} \\ge ${n - d}$`,
    ],
    sol: `Do the same to both sides, and keep the sign.\n\nAdding $${d}$ to both sides of $x \\le ${n}$ gives $x + ${d} \\le ${n + d}$. The sign $<$ leaves out $${n}$ itself, and $\\ge$ points the other way.`,
  }),
);

// 3 Place value and rounding
q('3:3-1-0a', 1, [[5.9], [45.3], [0.86], [312]], ([n]) => ({
  s: `Work out $${n} \\times 0.1$.`,
  a: R(n / 10),
  k: { form: 'number' },
  sol: `Multiplying by $0.1$ is the same as dividing by $10$.\n\n$${n} \\div 10 = ${R(n / 10)}$. The answer is smaller than $${n}$.`,
}));
q('3:3-1-0b', 1, [[7.2], [45.3], [0.86], [3.12]], ([n]) => ({
  s: `Work out $${n} \\div 0.01$.`,
  a: R(n * 100),
  k: { form: 'number' },
  sol: `Dividing by $0.01$ is the same as multiplying by $100$, because there are $100$ hundredths in $1$.\n\n$${n} \\times 100 = ${R(n * 100)}$.`,
}));
q(
  '3:3-1-0a',
  1,
  [
    [640, 0.01],
    [58, 0.1],
    [903, 0.01],
    [27, 0.1],
  ],
  ([n, d]) => ({
    s: `Which calculation has the same answer as $${n} \\times ${d}$?`,
    m: [
      `$${n} \\div ${1 / d}$`,
      `$${n} \\times ${1 / d}$`,
      `$${n} \\div ${d}$`,
      `$${n} \\div ${d === 0.1 ? 100 : 10}$`,
    ],
    sol: `Write $${d}$ as a fraction: $${fr(1, 1 / d)}$. Multiplying by $${fr(1, 1 / d)}$ is the same as dividing by $${1 / d}$.`,
  }),
);
q(
  '3:3-1-0b',
  2,
  [
    [4.8, 0.1, 0.01],
    [0.56, 0.01, 0.1],
    [73, 0.1, 0.01],
    [6.4, 0.01, 0.1],
  ],
  ([n, a, b]) => ({
    s: `Work out $${n} \\div ${a} \\times ${b}$.`,
    a: R((n / a) * b),
    k: { form: 'number' },
    sol: `Work from left to right.\n\nDividing by $${a}$ is multiplying by $${1 / a}$: $${n} \\times ${1 / a} = ${R(n / a)}$.\n\nMultiplying by $${b}$ is dividing by $${1 / b}$: $${R(n / a)} \\div ${1 / b} = ${R((n / a) * b)}$.`,
  }),
);
q(
  '3:3-1-0a',
  2,
  [
    [0.36, 0.036],
    [5.2, 0.052],
    [81, 0.81],
    [0.7, 0.07],
  ],
  ([a, b]) => ({
    s: `$${a} \\times n = ${b}$\n\nWork out the value of $n$.`,
    a: R(b / a),
    k: { form: 'number', allow_fraction: true, written_as: ['decimal', 'fraction'] },
    sol: `Compare the place of the digits. They have moved $${Math.round(Math.log10(a / b))}$ place${a / b > 11 ? 's' : ''} to the right, so $${a}$ was divided by $${R(a / b)}$.\n\nDividing by $${R(a / b)}$ is multiplying by $${R(b / a)}$.`,
  }),
);
q(
  '3:3-1-0b',
  2,
  [
    [3.5, 0.1],
    [0.42, 0.01],
    [18, 0.1],
    [2.9, 0.01],
  ],
  ([l, w]) => ({
    s: `A ribbon is $${l}$ m long. It is cut into pieces that are each $${w}$ m long.\n\nHow many pieces are there?`,
    a: R(l / w),
    k: { units: ['pieces'] },
    sol: `Divide the length of the ribbon by the length of a piece: $${l} \\div ${w}$.\n\nDividing by $${w}$ is multiplying by $${1 / w}$, so there are $${R(l / w)}$ pieces.`,
  }),
);
q(
  '3:3-2-0a',
  1,
  [
    [734286, '734 000'],
    [382649, '383 000'],
    [593842, '594 000'],
    [418650, '419 000'],
  ],
  ([n, t]) => ({
    s: `Which of these is $${n}$ correct to $3$ significant figures?`,
    m: [
      `$${t.replace(' ', '\\,')}$`,
      `$${Math.round(n / 100) / 10}$`,
      `$${String(Math.round(n / 1e4) * 1e4).replace(/(\d{3})$/, '\\,$1')}$`,
      `$${String(Math.round(n / 100) * 100).replace(/(\d{3})$/, '\\,$1')}$`,
    ],
    sol: `The first three significant figures end in the thousands. Look at the next digit, the hundreds, to decide whether to round up.\n\nThen fill the empty places with zeros, so that the number keeps its size.`,
  }),
);
q('3:3-2-0a', 1, [[0.04263], [0.070654], [0.0082461], [0.059137]], ([n]) => ({
  s: `Write $${n}$ correct to $3$ significant figures.`,
  a: Number(n.toPrecision(3)),
  k: { form: 'number' },
  sol: `Zeros at the front are not significant. Start counting at the first digit that is not zero.\n\nKeep three figures and look at the next one: $${n} \\approx ${Number(n.toPrecision(3))}$.`,
}));
q(
  '3:3-2-0a',
  2,
  [
    [3.9962, 3, '4.00'],
    [0.29981, 3, '0.300'],
    [7.0349, 3, '7.03'],
    [19.973, 3, '20.0'],
  ],
  ([n, s, t]) => ({
    s: `Write $${n}$ correct to $${s}$ significant figures. Keep every zero that is needed.`,
    a: n,
    k: { sig_figs: s },
    sol: `Keep $${s}$ figures from the first one that is not zero, and look at the next digit.\n\n$${n} \\approx ${t}$. A zero at the end of a decimal shows that the figure was rounded, so it stays.`,
  }),
);
q(
  '3:3-2-0a',
  2,
  [
    [19.8, 0.52],
    [41.3, 0.196],
    [78.6, 0.41],
    [6.07, 0.297],
  ],
  ([a, b]) => {
    const [x, y] = [Number(a.toPrecision(1)), Number(b.toPrecision(1))];
    return {
      s: `Work out an estimate of $${a} \\times ${b}$. Round each number to $1$ significant figure first.`,
      a: R(x * y),
      k: { form: 'number' },
      sol: `Round each number to one significant figure: $${a} \\approx ${x}$ and $${b} \\approx ${y}$.\n\nThen multiply: $${x} \\times ${y} = ${R(x * y)}$. Do not round $${b}$ to $0$ or $1$: that is too rough.`,
    };
  },
);
q('3:3-2-0a', 1, [[6.41], [5.24], [8.65], [2.43]], ([n]) => ({
  s: `A number is $${n}$ when it is rounded to $2$ decimal places.\n\nWhich of these could be the number?`,
  m: [`$${R(n + 0.0049)}$`, `$${R(n + 0.0052)}$`, `$${R(n - 0.0051)}$`, `$${R(n - 0.0059)}$`],
  sol: `The number lies from $${R(n - 0.005)}$ up to, but not including, $${R(n + 0.005)}$.\n\nCheck each one against these two limits. Only one lies between them.`,
}));
q(
  '3:3-2-0a',
  2,
  [
    [48260, 11],
    [73950, 19],
    [29480, 6],
    [58300, 21],
  ],
  ([p, n]) => ({
    s: `${p.toString().replace(/(\d{3})$/, ' $1')} pounds is shared equally among $${n}$ people.\n\nWork out how much each person gets, in pounds. Give your answer correct to $2$ significant figures.`,
    a: p / n,
    k: { sig_figs: 2, units: MONEY, unit_asked: true },
    calc: true,
    sol: `Divide first, and round only at the end.\n\n$${p} \\div ${n} = ${(p / n).toFixed(2)}\\ldots$, which is $${Number((p / n).toPrecision(2))}$ pounds correct to $2$ significant figures. The zeros keep the size of the number.`,
  }),
);
q(
  '3:3-1-0b',
  2,
  [
    [0.4, 3],
    [0.7, 2],
    [1.6, 3],
    [0.09, 2],
  ],
  ([a, n]) => ({
    s: `A number is multiplied by $0.1$ again and again. After $${n}$ times the result is $${a}$.\n\nWhat was the number at the start?`,
    a: R(a * 10 ** n),
    k: { form: 'number' },
    sol: `Work backwards. The opposite of multiplying by $0.1$ is dividing by $0.1$, which is multiplying by $10$.\n\nDo it $${n}$ times: $${a} \\times ${10 ** n} = ${R(a * 10 ** n)}$.`,
  }),
);
q(
  '3:3-1-0a',
  2,
  [
    [8, 0.01, 0.1],
    [15, 0.1, 0.01],
    [240, 0.01, 0.1],
    [62, 0.1, 0.01],
  ],
  ([n, a, b]) => ({
    s: `Work out $${n} \\times ${a} + ${n} \\times ${b}$.`,
    a: R(n * a + n * b),
    k: { form: 'number' },
    sol: `Do the two multiplications first, then add.\n\n$${n} \\times ${a} = ${R(n * a)}$ and $${n} \\times ${b} = ${R(n * b)}$.\n\n$${R(n * a)} + ${R(n * b)} = ${R(n * a + n * b)}$. Line up the decimal points when you add.`,
  }),
);
q(
  '3:3-2-0a',
  2,
  [
    [418053, 0.0276813],
    [614380, 0.0076512],
    [952604, 0.0415093],
    [285117, 0.0620488],
  ],
  ([a, b]) => ({
    s: `Round $${a}$ to $2$ significant figures and $${b}$ to $1$ significant figure. Then multiply your two answers.`,
    a: R(Number(a.toPrecision(2)) * Number(b.toPrecision(1))),
    k: { form: 'number' },
    sol: `$${a} \\approx ${Number(a.toPrecision(2))}$ and $${b} \\approx ${Number(b.toPrecision(1))}$.\n\nMultiply the rounded numbers: $${R(Number(a.toPrecision(2)) * Number(b.toPrecision(1)))}$. Zeros at the front of a decimal are not significant.`,
  }),
);
q(
  '3:3-2-0a',
  2,
  [
    [5.96, 0.31, 2],
    [8.13, 0.42, 2],
    [3.88, 0.19, 2],
    [61.2, 0.58, 1],
  ],
  ([a, b]) => {
    const [x, y] = [Number(a.toPrecision(1)), Number(b.toPrecision(1))];
    return {
      s: `Work out an estimate of $${a} \\div ${b}$. Round each number to $1$ significant figure first.`,
      a: R(x / y),
      k: {
        form: 'number',
        allow_fraction: true,
        written_as: ['decimal', 'mixed_number', 'simplest_fraction'],
        ...(String(R(x / y)).length > 6 ? { tolerance: { abs: 0.01 } } : {}),
      },
      sol: `Round each number to one significant figure: $${a} \\approx ${x}$ and $${b} \\approx ${y}$.\n\n$${x} \\div ${y}$ is the same as $${x * 10} \\div ${R(y * 10)}$, which is $${R(x / y)}$. The answer is larger than $${x}$, because you divide by a number less than $1$.`,
    };
  },
);

q(
  '3:3-2-0a',
  2,
  [
    [7.846, 2],
    [12.0573, 3],
    [0.6281, 1],
    [5.4962, 2],
  ],
  ([n, d]) => ({
    s: `Omar rounds $${n}$ to $${d}$ decimal place${d > 1 ? 's' : ''}. Hana rounds it to $1$ significant figure.\n\nWork out the difference between their answers.`,
    a: R(Math.abs(Number(n.toFixed(d)) - Number(n.toPrecision(1)))),
    k: { form: 'number' },
    sol: `Omar counts the places after the decimal point: $${Number(n.toFixed(d))}$.\n\nHana keeps one figure from the first digit that is not zero: $${Number(n.toPrecision(1))}$.\n\nThe difference is $${R(Math.abs(Number(n.toFixed(d)) - Number(n.toPrecision(1))))}$.`,
  }),
);
q(
  '3:3-1-0b',
  2,
  [
    [6, 0.01, 0.1],
    [2.5, 0.1, 0.01],
    [0.8, 0.01, 0.1],
    [14, 0.1, 0.01],
  ],
  ([n, a, b]) => ({
    s: `Work out the difference between $${n} \\div ${a}$ and $${n} \\div ${b}$.`,
    a: R(Math.abs(n / a - n / b)),
    k: { form: 'number' },
    sol: `Dividing by $0.1$ is multiplying by $10$, and dividing by $0.01$ is multiplying by $100$.\n\n$${n} \\times 100 = ${R(n * 100)}$ and $${n} \\times 10 = ${R(n * 10)}$.\n\nThe difference is $${R(n * 100)} - ${R(n * 10)} = ${R(n * 90)}$.`,
  }),
);

// 4 Decimals
q(
  '4:4-3-0a',
  2,
  [
    [0.96, 0.12],
    [0.96, 0.16],
    [0.91, 0.13],
    [0.75, 0.15],
  ],
  ([a, b]) => ({
    s: `Work out $${a} \\div ${b}$.`,
    a: R(a / b),
    k: { form: 'number' },
    sol: `Multiply both numbers by $100$, so that you divide by a whole number.\n\n$${a} \\div ${b} = ${R(a * 100)} \\div ${R(b * 100)} = ${R(a / b)}$. Both numbers are multiplied by the same amount, so the answer does not change.`,
  }),
);
q(
  '4:4-4-0a',
  1,
  [
    [0.9, 0.3, 2, 0.5],
    [0.9, 0.4, 3, 0.2],
    [0.8, 0.5, 4, 0.1],
    [0.7, 0.3, 2, 0.3],
  ],
  ([a, b, c, d]) => ({
    s: `One pair of brackets makes this true:\n\n$${a} - ${b} \\times ${c} + ${d} = ${R(a - b * (c + d))}$\n\nWhich calculation has the brackets in the right place?`,
    m: [
      `$${a} - ${b} \\times (${c} + ${d})$`,
      `$(${a} - ${b}) \\times ${c} + ${d}$`,
      `$${a} - (${b} \\times ${c}) + ${d}$`,
      `$(${a} - ${b} \\times ${c}) + ${d}$`,
    ],
    sol: `Work out each calculation, brackets first.\n\n$${c} + ${d} = ${R(c + d)}$, then $${b} \\times ${R(c + d)} = ${R(b * (c + d))}$, and $${a} - ${R(b * (c + d))} = ${R(a - b * (c + d))}$. Brackets round a multiplication change nothing.`,
  }),
);
q(
  '4:4-2-0b',
  1,
  [
    [346, 217],
    [314, 256],
    [187, 463],
    [526, 134],
  ],
  ([a, b]) => ({
    s: `$${a} \\times ${b} = ${a * b}$\n\nUse this to work out $${a / 10} \\times ${b / 100}$.`,
    a: R((a * b) / 1000),
    k: { form: 'number' },
    sol: `Compare each number with the one you know. $${a / 10}$ is $10$ times smaller and $${b / 100}$ is $100$ times smaller, so the product is $1000$ times smaller.\n\n$${a * b} \\div 1000 = ${R((a * b) / 1000)}$.`,
  }),
);
q(
  '4:4-2-0a',
  2,
  [
    [0.4, 1.7, 0.5],
    [0.6, 2.3, 0.5],
    [0.8, 1.4, 0.25],
    [0.3, 4.2, 0.5],
  ],
  ([a, b, c]) => ({
    s: `Work out $${a} \\times ${b} \\times ${c}$.`,
    a: R(a * b * c),
    k: { form: 'number' },
    sol: `Multiply in the easiest order: $${a} \\times ${c} = ${R(a * c)}$.\n\nThen $${R(a * c)} \\times ${b} = ${R(a * b * c)}$. Count the decimal places to check the size.`,
  }),
);
q(
  '4:4-1-0a',
  1,
  [
    [0.45, 0.405, 0.5, 0.054],
    [0.62, 0.602, 0.7, 0.267],
    [0.31, 0.301, 0.4, 0.13],
    [0.83, 0.803, 0.9, 0.38],
  ],
  ([a, b, c, d]) => ({
    s: `Which list is in order, starting with the smallest?`,
    m: [
      `$${d}, ${b}, ${a}, ${c}$`,
      `$${c}, ${a}, ${b}, ${d}$`,
      `$${c}, ${a}, ${d}, ${b}$`,
      `$${d}, ${a}, ${b}, ${c}$`,
    ],
    sol: `Give all the numbers three decimal places: $${a.toFixed(3)}$, $${b.toFixed(3)}$, $${c.toFixed(3)}$ and $${d.toFixed(3)}$.\n\nNow compare them like whole numbers. A longer decimal is not always a bigger one.`,
  }),
);

// 5 Angles and constructions
q(
  '5:5-1-0b',
  1,
  [
    [58, 'corresponding', 'b', 'f'],
    [64, 'alternate', 'd', 'f'],
    [71, 'corresponding', 'c', 'g'],
    [52, 'alternate', 'c', 'e'],
  ],
  ([g, w, x, y]) => {
    const t = ['a', 'b', 'd', 'c', 'e', 'f', 'h', 'g'],
      spots = ['above_left', 'above_right', 'below_left', 'below_right'];
    const others = ['e', 'f', 'g', 'h'].filter((l) => l !== y);
    return {
      s: `The lines with arrows are parallel.\n\nWhich angle ${w === 'corresponding' ? 'is corresponding to' : 'is alternate to'} angle $${x}$?`,
      m: [y, ...others].map((l) => `$${l}$`),
      f: {
        kind: 'lines',
        figure: {
          form: 'parallel',
          angle: g,
          labels: t.map((l, i) => ({ line: i < 4 ? 1 : 2, spot: spots[i % 4], text: l })),
        },
      },
      c: { pair: w, of: [x, y] },
      sol:
        w === 'corresponding'
          ? 'Corresponding angles are in the same position at each crossing: both above or both below the parallel line, and on the same side of the line across.'
          : 'Alternate angles are between the parallel lines, on opposite sides of the line across them. They make a Z shape.',
    };
  },
);
q(
  '5:5-2-0a',
  1,
  [
    [61, 42],
    [48, 57],
    [73, 39],
    [55, 66],
  ],
  ([a, b]) => ({
    s: '$ABD$ is a straight line.\n\nWork out the size of angle $x$.',
    a: a + b,
    k: { units: DEG },
    f: {
      kind: 'shape',
      scale: 'sketch',
      parts: [
        {
          shape: 'triangle',
          given: { base: 6, left_angle: a, right_angle: 180 - a - b },
          names: ['A', 'B', 'C'],
        },
      ],
      points: [{ name: 'D', on: 'AB', ratio: 1.5 }],
      lines: [{ from: 'B', to: 'D' }],
      angles: [{ at: 'BAC' }, { at: 'ACB' }, { at: 'DBC', text: 'x' }],
      names_shown: true,
    },
    c: { measure: 'angle', of: 'DBC' },
    sol: `An exterior angle of a triangle is equal to the sum of the two interior angles at the other corners.\n\n$x = ${a} + ${b} = ${a + b}$. You can check: the third angle is $${180 - a - b}^\\circ$, and it makes $180^\\circ$ with $x$.`,
  }),
);

// 6 Collecting data
q(
  '6:6-1-0b',
  1,
  [
    [
      'the number of books a person owns',
      ['the colour of a car', 'the country where a person was born', 'the name of a school'],
    ],
    [
      'the mass of a parcel',
      ['the type of a phone', 'the eye colour of a person', 'the month of a birthday'],
    ],
    [
      'the number of goals in a match',
      ['the team a person supports', 'the brand of a shoe', 'a favourite food'],
    ],
    [
      'the time taken to run a race',
      ['the make of a bicycle', 'the flavour of a juice', 'the language of a book'],
    ],
  ],
  ([r, w]) => ({
    s: 'Quantitative data are numbers that are counted or measured. Qualitative data are words that describe.\n\nWhich of these is quantitative?',
    m: [r, ...w].map((x) => x[0].toUpperCase() + x.slice(1)),
    sol: 'Ask whether the data are numbers that you count or measure, or words that describe.\n\nCounting and measuring give quantitative data. Names, colours and types are qualitative.',
  }),
);
q(
  '6:6-2-0b',
  1,
  [
    ['80 students', 'the names of all the students in a hat'],
    ['50 members of a club', 'the names of all the members in a box'],
    ['30 workers', 'the numbers of all the workers in a bag'],
    ['40 families', 'the names of all the families in a bowl'],
  ],
  ([n, h]) => ({
    s: `Sherif wants a random sample of ${n}. Which way of choosing is random?`,
    m: [
      `Put ${h} and take some out without looking`,
      'Choose the first ones who arrive in the morning',
      'Choose the youngest ones',
      'Ask for volunteers',
    ],
    sol: 'In a random sample everyone has the same chance of being chosen.\n\nThe first to arrive, the youngest and volunteers are special groups, so the others have no chance.',
  }),
);
q(
  '6:6-2-0e',
  1,
  [
    [560, 7],
    [900, 6],
    [650, 8],
    [1200, 10],
  ],
  ([n, k]) => ({
    s: `A factory has $${n}$ workers. Rana asks $${k}$ of them how happy they are at work. All $${k}$ are unhappy. She says: "All the workers are unhappy."\n\nWhy may she be wrong?`,
    m: [
      'Her sample is much too small',
      'She should have asked only happy workers',
      'Happiness can never be asked about',
      'She should have asked the same workers twice',
    ],
    sol: `Compare the size of the sample with the size of the group. Only $${k}$ of $${n}$ workers were asked.\n\nA very small sample may not show what the whole group thinks.`,
  }),
);
q(
  '6:6-1-0c',
  1,
  [['the food in a canteen'], ['a new sports hall'], ['the school library'], ['a swimming club']],
  ([w]) => ({
    s: `Hana wants to find out what people think of ${w}. She will talk to each person instead of giving them a questionnaire.\n\nWhat is one advantage of this?`,
    m: [
      'She can explain a question that is not understood',
      'She can ask a very large number of people quickly',
      'Nobody has to give an answer',
      'She does not need to choose a sample',
    ],
    sol: 'Think about what is different in an interview: two people talk to each other.\n\nSo a question can be explained. But interviews take a long time, and a questionnaire reaches many people faster.',
  }),
);

// 7 Fractions
q(
  '7:7-3-0a',
  2,
  [
    [9, 6, 4, 2, 11],
    [6, 2, 4, 4, 9],
    [7, 3, 2, 5, 8],
    [9, 1, 5, 3, 5],
  ],
  ([a, b, c, d, n]) => {
    const x = frac(a * n + b - (c * n + (d < b ? d + n - (n - 1) : d)), n, 'mixed_number');
    const top = d < b ? d + 1 : d;
    return {
      s: `Work out $${a}${fr(b, n)} - ${c}${fr(top, n)}$. Give your answer as a mixed number in its simplest form.`,
      a: x.a,
      k: x.k,
      sol: `Write both numbers as improper fractions, then subtract.\n\n$${fr(a * n + b, n)} - ${fr(c * n + top, n)} = ${fr((a - c) * n + b - top, n)}$\n\nAs a mixed number this is $${x.text}$.`,
    };
  },
);
q(
  '7:7-3-0a',
  3,
  [
    [6, 3, 10, 2, 3, 4],
    [6, 5, 8, 2, 1, 4],
    [7, 1, 6, 4, 2, 3],
    [8, 3, 10, 5, 4, 5],
  ],
  ([a, b, n, c, d, m]) => {
    const L = (n * m) / gcd(n, m),
      num = (a * n + b) * (L / n) - (c * m + d) * (L / m),
      x = frac(num, L, 'mixed_number');
    return {
      s: `Work out $${a}${fr(b, n)} - ${c}${fr(d, m)}$. Give your answer as a mixed number in its simplest form.`,
      a: x.a,
      k: x.k,
      sol: `Use the common denominator $${L}$ and improper fractions.\n\n$${fr((a * n + b) * (L / n), L)} - ${fr((c * m + d) * (L / m), L)} = ${fr(num, L)}$\n\nIn its simplest form this is $${x.text}$. Subtracting the whole numbers and the fractions apart goes wrong when the second fraction is larger.`,
    };
  },
);
q(
  '7:7-4-0a',
  1,
  [
    [4, 1, 5, 7],
    [3, 2, 3, 8],
    [5, 1, 2, 9],
    [6, 1, 4, 11],
  ],
  ([k, w, n, d]) => {
    const x = frac(k * (w * d + n), d);
    return {
      s: `Work out $${k} \\times ${w}${fr(n, d)}$. Give your answer as a fraction or a mixed number.`,
      a: x.a,
      k: { ...x.k, tolerance: { abs: 0.00001 } },
      sol: `Write the mixed number as an improper fraction, then multiply only the numerator.\n\n$${k} \\times ${fr(w * d + n, d)} = ${fr(k * (w * d + n), d)}$. The denominator does not change.`,
    };
  },
);
q(
  '7:7-2-0a',
  1,
  [
    [7, 9, 4, 5],
    [5, 7, 3, 4],
    [7, 12, 2, 3],
    [4, 9, 1, 2],
  ],
  ([a, b, c, d]) => ({
    s: `Which fraction lies between $${fr(a, b)}$ and $${fr(c, d)}$?`,
    m: [
      `$${fr(a + c, b + d)}$`,
      `$${fr(a - 1, b)}$`,
      `$${fr(c + d, 2 * d)}$`,
      `$${fr(a - 1, b + 1)}$`,
    ],
    sol: `Change the fractions to decimals to compare them.\n\n$${fr(a, b)} = ${(a / b).toFixed(3)}\\ldots$ and $${fr(c, d)} = ${R(c / d).toFixed(3)}\\ldots$. Then change each option to a decimal and look for the one between them.`,
  }),
);
q(
  '7:7-1-0b',
  1,
  [
    [25, [6, 7, 14]],
    [5, [6, 7, 9]],
    [20, [3, 6, 11]],
    [16, [7, 9, 12]],
  ],
  ([d, w]) => ({
    s: 'Which fraction is equivalent to a terminating decimal?',
    m: [d, ...w].map((x) => `$${fr(1, x)}$`),
    sol: `Look at the prime factors of the denominator. In its simplest form, a fraction gives a terminating decimal only when they are $2$s and $5$s.\n\n$${d} = ${show(pf(d))}$, so $${fr(1, d)} = ${1 / d}$. The others have another prime factor.`,
  }),
);
q(
  '7:7-5-0a',
  2,
  [
    [12, 3, 4],
    [15, 5, 6],
    [14, 2, 7],
    [18, 3, 5],
  ],
  ([w, n, d]) => ({
    s: `A jug holds $${w}$ litres. A cup holds $${fr(n, d)}$ of a litre.\n\nHow many cups can be filled from the jug?`,
    a: (w * d) / n,
    k: { units: ['cups'] },
    sol: `Divide the amount in the jug by the amount in a cup. To divide by a fraction, multiply by the fraction turned upside down.\n\n$${w} \\div ${fr(n, d)} = ${w} \\times ${fr(d, n)} = ${(w * d) / n}$.`,
  }),
);

// 8 Shapes and symmetry
q('8:8-1-0a', 1, [[17], [11], [9], [15]], ([n]) => ({
  s: `A regular polygon has exactly $${n}$ lines of symmetry.\n\nWhat is its order of rotational symmetry?`,
  a: n,
  sol: `A regular polygon with $n$ sides has $n$ lines of symmetry and rotational symmetry of order $n$.\n\nSo all three numbers are the same: $${n}$. It is not double or half of it.`,
}));
q(
  '8:8-1-0c',
  1,
  [
    [
      'All squares are rectangles.',
      [
        'All rectangles are squares.',
        'All parallelograms are rhombuses.',
        'All kites are parallelograms.',
      ],
    ],
    [
      'All rhombuses are parallelograms.',
      [
        'All parallelograms are rectangles.',
        'All rhombuses are squares.',
        'All trapezia are parallelograms.',
      ],
    ],
    [
      'All rectangles are parallelograms.',
      [
        'All parallelograms are squares.',
        'All rectangles are rhombuses.',
        'All kites are rhombuses.',
      ],
    ],
    [
      'All squares are rhombuses.',
      ['All rhombuses are rectangles.', 'All kites are squares.', 'All parallelograms are kites.'],
    ],
  ],
  ([r, w]) => ({
    s: 'Which statement is true?',
    m: [r, ...w],
    sol: 'Check whether every shape of the first kind has all the properties of the second kind.\n\nA square has everything a rectangle and a rhombus need, and both of these are parallelograms. The other way round is not true, because some properties are missing.',
  }),
);
q('8:8-2-0c', 2, [[74.6], [97.2], [58.9], [211.5]], ([c]) => ({
  s: `The circumference of a circle is $${c}$ cm.\n\nWork out its radius. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.`,
  a: c / (2 * Math.PI),
  k: { decimal_places: 1, units: ['cm'] },
  calc: true,
  sol: `Use $C = 2\\pi r$ and divide by $2\\pi$.\n\n$r = ${c} \\div (2 \\times \\pi) = ${(c / (2 * Math.PI)).toFixed(3)}\\ldots$, which is $${(c / (2 * Math.PI)).toFixed(1)}$ cm. Dividing by $\\pi$ only gives the diameter.`,
}));
q(
  '8:8-2-0c',
  3,
  [
    [32.5, 1.3],
    [30, 1.8],
    [27.5, 2.4],
    [35, 1.5],
  ],
  ([r, km]) => ({
    s: `A car wheel has a radius of $${r}$ cm. The car travels $${km}$ km.\n\nHow many times does the wheel turn? Give your answer correct to the nearest whole number. Use the $\\pi$ key on your calculator.`,
    a: (km * 1e5) / (2 * Math.PI * r),
    k: { decimal_places: 0, units: ['times', 'turns'] },
    calc: true,
    sol: `One turn moves the car by one circumference: $2 \\times \\pi \\times ${r} = ${(2 * Math.PI * r).toFixed(2)}\\ldots$ cm.\n\nChange the distance to centimetres: $${km}$ km $= ${R(km * 1e5)}$ cm.\n\nDivide: $${R(km * 1e5)} \\div ${(2 * Math.PI * r).toFixed(2)}\\ldots \\approx ${Math.round((km * 1e5) / (2 * Math.PI * r))}$.`,
  }),
);
q(
  '8:8-3-0a',
  1,
  [
    [7, 7],
    [6, 5],
    [8, 6],
    [10, 7],
  ],
  ([v, f]) => ({
    s: `A solid with flat faces has $${v}$ vertices and $${f}$ faces.\n\nHow many edges does it have?`,
    a: v + f - 2,
    k: { units: ['edges'] },
    sol: `For a solid with flat faces, vertices $+$ faces $=$ edges $+ 2$.\n\n$${v} + ${f} - 2 = ${v + f - 2}$ edges.`,
  }),
);

// 9 Sequences and functions
q(
  '9:9-3-0b',
  2,
  [
    [8.3, -0.7],
    [6.2, -0.9],
    [5.2, -0.4],
    [7.5, -1.5],
  ],
  ([a, d]) => ({
    s: `The first four terms of a linear sequence are\n\n$${[0, 1, 2, 3].map((i) => R(a + i * d)).join(', \\; ')}$\n\nWork out an expression for the $n$th term.`,
    e: [`${R(a - d)}-${R(-d)}n`],
    k: { form: 'formula' },
    sol: `The terms change by $${d}$ each time, so the $n$th term begins with $${d}n$.\n\nThe term before the first would be $${a} + ${R(-d)} = ${R(a - d)}$.\n\nSo the $n$th term is $${R(a - d)} - ${R(-d)}n$. Check with $n = 1$.`,
  }),
);
q(
  '9:9-3-0a',
  1,
  [
    [2, 9, 8],
    [3, 4, 12],
    [4, 7, 20],
    [5, 2, 15],
  ],
  ([d, c, n]) => ({
    s: `The $n$th term of a sequence is $${fr('n', d)} + ${c}$.\n\nWork out the $${n}$th term.`,
    a: n / d + c,
    sol: `Put $n = ${n}$ into the rule.\n\n$${n} \\div ${d} + ${c} = ${n / d} + ${c} = ${n / d + c}$. Divide before you add.`,
  }),
);
q(
  '9:9-1-0a',
  1,
  [
    [8, 3.5, 3],
    [4, 2.5, 3],
    [9, 0.5, 4],
    [2, 1.5, 3],
  ],
  ([t, d, n]) => ({
    s: `The rule from term to term is "subtract $${d}$". The ${n === 3 ? '3rd' : '4th'} term is $${t}$.\n\nWork out the 1st term.`,
    a: t + d * (n - 1),
    k: { form: 'number' },
    sol: `Go backwards, so do the opposite: add $${d}$ for each step.\n\nFrom term ${n} to term 1 there are $${n - 1}$ steps: $${t} + ${n - 1} \\times ${d} = ${t + d * (n - 1)}$. Counting $${n}$ steps is one too many.`,
  }),
);
q(
  '9:9-4-0a',
  2,
  [
    [3, 5, -4, 7],
    [4, 3, -2, 13],
    [5, 8, -3, 12],
    [6, 7, -1, 11],
  ],
  ([m, c, x, y]) => ({
    s: `Work out the output when the input is $${x}$.`,
    a: m * x - c,
    f: {
      kind: 'machine',
      machine: { form: 'steps', input: 'x', steps: [`× ${m}`, `− ${c}`], output: 'y' },
    },
    c: { measure: 'output', input: x },
    sol: `Go through the machine from left to right.\n\n$${x} \\times ${m} = ${m * x}$, then $${m * x} - ${c} = ${m * x - c}$. Subtracting from a negative number makes it smaller.`,
    void: y,
  }),
);

// 10 Percentages
q(
  '10:10-1-0a',
  2,
  [
    [7200, 25],
    [6400, 35],
    [12500, 8],
    [4800, 45],
  ],
  ([v, p]) => ({
    s: `A car costs $${v}$ pounds. Its value goes down by $${p}\\%$.\n\nWork out the new value.`,
    a: R((v * (100 - p)) / 100),
    k: { units: MONEY },
    sol: `Find $${p}\\%$ of $${v}$, then subtract it.\n\n$${v} \\times ${p / 100} = ${R((v * p) / 100)}$ and $${v} - ${R((v * p) / 100)} = ${R((v * (100 - p)) / 100)}$ pounds. The question asks for the new value, not for the change.`,
  }),
);
q(
  '10:10-2-0a',
  1,
  [
    [54, 17],
    [240, 7],
    [65, 28],
    [310, 4],
  ],
  ([n, p]) => ({
    s: `Which calculation increases $${n}$ by $${p}\\%$?`,
    m: [
      `$${n} \\times ${1 + p / 100}$`,
      `$${n} \\times ${p / 100}$`,
      `$${n} \\times ${p < 10 ? 1 + p / 10 : 1 + p / 1000}$`,
      `$${n} + ${p / 100}$`,
    ],
    sol: `The new amount is $100\\% + ${p}\\% = ${100 + p}\\%$ of the old one.\n\nAs a decimal this is $${1 + p / 100}$, so multiply by it. Multiplying by $${p / 100}$ gives only the increase.`,
  }),
);
q('10:10-2-0a', 1, [[1.5], [2.5], [6], [0.8]], ([p]) => ({
  s: `To increase an amount by $${p}\\%$ you multiply it by a decimal. Which decimal?`,
  a: R(1 + p / 100),
  k: { kind: 'multiplier' },
  sol: `Add the increase to the whole: $100\\% + ${p}\\% = ${R(100 + p)}\\%$.\n\nDivide by $100$ to write it as a decimal: $${R(1 + p / 100)}$.`,
}));
q('10:10-2-0a', 2, [[5], [3], [2.5], [4]], ([m]) => ({
  s: `An amount is multiplied by $${m}$.\n\nWhat is the percentage increase?`,
  a: R((m - 1) * 100),
  k: { units: ['%'] },
  sol: `Multiplying by $${m}$ gives $${m * 100}\\%$ of the old amount.\n\nThe old amount is $100\\%$, so the increase is $${m * 100}\\% - 100\\% = ${R((m - 1) * 100)}\\%$. Do not forget to take away the first $100\\%$.`,
}));
q(
  '10:10-1-0b',
  2,
  [
    [80, 92],
    [250, 310],
    [60, 69],
    [400, 460],
  ],
  ([a, b]) => ({
    s: `The price of a ticket goes up from $${a}$ pounds to $${b}$ pounds.\n\nWork out the percentage increase.`,
    a: R(((b - a) / a) * 100),
    k: { units: ['%'] },
    sol: `Find the change, then compare it with the old price.\n\nThe change is $${b - a}$ pounds. $${fr(b - a, a)} \\times 100 = ${R(((b - a) / a) * 100)}\\%$. Divide by the old price, never by the new one.`,
  }),
);
q(
  '10:10-1-0b',
  2,
  [
    [75, 60],
    [240, 180],
    [50, 41],
    [320, 272],
  ],
  ([a, b]) => ({
    s: `In a sale, a jacket goes down from $${a}$ pounds to $${b}$ pounds.\n\nWork out the percentage decrease.`,
    a: R(((a - b) / a) * 100),
    k: { units: ['%'] },
    sol: `The change is $${a} - ${b} = ${a - b}$ pounds.\n\nCompare it with the first price: $${fr(a - b, a)} \\times 100 = ${R(((a - b) / a) * 100)}\\%$.`,
  }),
);
q(
  '10:10-1-0a',
  2,
  [
    [400, 50, 25],
    [600, 25, 10],
    [360, 50, 20],
    [800, 10, 5],
  ],
  ([n, p, r]) => ({
    s: `A tank holds $${n}$ litres of water. On Monday $${p}\\%$ of it is used. On Tuesday $${r}\\%$ of what is left is used.\n\nHow many litres are left?`,
    a: R(n * (1 - p / 100) * (1 - r / 100)),
    k: { units: ['litres'], unit_asked: true },
    sol: `Work through the days one at a time.\n\nAfter Monday: $${n} \\times ${R(1 - p / 100)} = ${R(n * (1 - p / 100))}$ litres.\n\nAfter Tuesday: $${R(n * (1 - p / 100))} \\times ${R(1 - r / 100)} = ${R(n * (1 - p / 100) * (1 - r / 100))}$ litres. You cannot add the two percentages, because they are of different amounts.`,
  }),
);
q(
  '10:10-2-0a',
  2,
  [
    [80, 25],
    [120, 40],
    [150, 20],
    [200, 35],
  ],
  ([n, p]) => ({
    s: `After an increase of $${p}\\%$ a price is $${R(n * (1 + p / 100))}$ pounds.\n\nWork out the price before the increase.`,
    a: n,
    k: { units: MONEY },
    sol: `The new price is $${100 + p}\\%$ of the old one, so the old price was multiplied by $${1 + p / 100}$.\n\nUndo it: $${R(n * (1 + p / 100))} \\div ${1 + p / 100} = ${n}$ pounds. Taking $${p}\\%$ off the new price is wrong, because it is $${p}\\%$ of a different amount.`,
  }),
);
q('10:10-2-0a', 1, [[0.85], [0.92], [0.65], [0.7]], ([m]) => ({
  s: `A price is multiplied by $${m}$.\n\nWhat happens to the price?`,
  m: [
    `It goes down by $${R(100 - m * 100)}\\%$`,
    `It goes down by $${R(m * 100)}\\%$`,
    `It goes up by $${R(m * 100)}\\%$`,
    `It goes up by $${R(100 - m * 100)}\\%$`,
  ],
  sol: `$${m} = ${R(m * 100)}\\%$, so the new price is $${R(m * 100)}\\%$ of the old one.\n\nCompare with $100\\%$: the difference is what was taken off.`,
}));
q(
  '10:10-1-0a',
  2,
  [
    [45, 12],
    [84, 5],
    [36, 15],
    [120, 7],
  ],
  ([v, p]) => ({
    s: `A coat costs $${v}$ dollars. The price goes up by $${p}\\%$.\n\nWork out the new price.`,
    a: R(v * (1 + p / 100)),
    k: { units: ['$', 'dollars'] },
    sol: `The new price is $${100 + p}\\%$ of the old one.\n\n$${v} \\times ${1 + p / 100} = ${R(v * (1 + p / 100))}$ dollars.`,
  }),
);
q(
  '10:10-1-0a',
  3,
  [
    [1500, 20, 250],
    [2400, 15, 500],
    [900, 30, 250],
    [3200, 25, 700],
  ],
  ([v, p, s]) => ({
    s: `Shop A sells a phone for $${v}$ pounds with $${p}\\%$ off. Shop B sells the same phone for $${v}$ pounds with $${s}$ pounds off.\n\nWork out how much you save by buying from the cheaper shop.`,
    a: Math.abs(R((v * p) / 100) - s),
    k: { units: MONEY },
    ok: R((v * p) / 100) !== s,
    sol: `Find how much each shop takes off.\n\nShop A takes off $${v} \\times ${p / 100} = ${R((v * p) / 100)}$ pounds. Shop B takes off $${s}$ pounds.\n\nThe difference is $${Math.abs(R((v * p) / 100) - s)}$ pounds.`,
  }),
);
q(
  '10:10-1-0b',
  2,
  [
    [40, 34, 6],
    [25, 21, 4],
    [80, 68, 12],
    [50, 43, 7],
  ],
  ([t, g]) => ({
    s: `There are $${t}$ seats on a bus. On Sunday $${g}$ seats are full. On Monday all the seats are full.\n\nWhat percentage of the seats was empty on Sunday?`,
    a: R(((t - g) / t) * 100),
    k: { units: ['%'] },
    sol: `Find the number of empty seats: $${t} - ${g} = ${t - g}$.\n\nWrite it as a percentage of all the seats: $${fr(t - g, t)} \\times 100 = ${R(((t - g) / t) * 100)}\\%$.`,
  }),
);
q(
  '10:10-2-0a',
  2,
  [
    [200, 1.1, 0.9],
    [300, 1.2, 0.8],
    [500, 1.1, 0.9],
    [400, 1.3, 0.7],
  ],
  ([n, u, d]) => ({
    s: `A price of $${n}$ pounds goes up by $${R(u * 100 - 100)}\\%$. Then the new price goes down by $${R(100 - d * 100)}\\%$.\n\nWork out the final price.`,
    a: R(n * u * d),
    k: { units: MONEY },
    sol: `Use a multiplier for each change.\n\n$${n} \\times ${u} \\times ${d} = ${R(n * u * d)}$ pounds. It does not go back to $${n}$, because the decrease is taken from a bigger amount.`,
  }),
);
q(
  '10:10-1-0b',
  2,
  [
    [1.6, 2],
    [2.5, 3],
    [0.8, 1],
    [1.2, 1.5],
  ],
  ([a, b]) => ({
    s: `A plant grows from $${a}$ m to $${b}$ m.\n\nWork out the percentage increase in its height.`,
    a: R(((b - a) / a) * 100),
    k: { units: ['%'] },
    sol: `The plant grew by $${b} - ${a} = ${R(b - a)}$ m.\n\nCompare this with the first height: $${R(b - a)} \\div ${a} \\times 100 = ${R(((b - a) / a) * 100)}\\%$.`,
  }),
);

q(
  '10:10-1-0a',
  2,
  [
    [140, 350],
    [80, 250],
    [60, 400],
    [90, 200],
  ],
  ([n, p]) => ({
    s: `A club has $${n}$ members. The number goes up by $${p}\\%$.\n\nHow many members are there now?`,
    a: R(n * (1 + p / 100)),
    k: { units: ['members'] },
    sol: `The new number is $100\\% + ${p}\\% = ${100 + p}\\%$ of the old one.\n\n$${n} \\times ${R(1 + p / 100)} = ${R(n * (1 + p / 100))}$ members. $${n} \\times ${p / 100}$ gives only the increase.`,
  }),
);
q(
  '10:10-1-0b',
  2,
  [
    [120, 150, 135],
    [200, 250, 220],
    [160, 200, 190],
    [40, 50, 47],
  ],
  ([a, b, c]) => ({
    s: `A shop sells $${a}$ loaves on Monday, $${b}$ on Tuesday and $${c}$ on Wednesday.\n\nWork out the percentage decrease from Tuesday to Wednesday.`,
    a: R(((b - c) / b) * 100),
    k: { units: ['%'] },
    sol: `Use only the two days in the question. The change is $${b} - ${c} = ${b - c}$ loaves.\n\nCompare it with Tuesday, the day you start from: $${fr(b - c, b)} \\times 100 = ${R(((b - c) / b) * 100)}\\%$. Monday is not needed.`,
  }),
);

// 11 Graphs
q(
  '11:11-3-0b',
  1,
  [
    [5, 4],
    [4, -7],
    [-2, 9],
    [-6, -1],
  ],
  ([m, c]) => ({
    s: `Write down the gradient of the line $y = ${c} ${sg(m, 'x')}$.`,
    a: m,
    sol: `Write the equation in the order $y = mx + c$: $y = ${m}x ${sg(c)}$.\n\nThe gradient is the number that multiplies $x$, so it is $${m}$. The number on its own is the intercept.`,
  }),
);
q(
  '11:11-3-0b',
  1,
  [
    [6, 5],
    [8, 3],
    [5, 2],
    [2, 5],
  ],
  ([a, b]) => ({
    s: `Which line is parallel to $y = ${a}x - ${b}$?`,
    m: [`$y = ${b} + ${a}x$`, `$y = ${b}x - ${a}$`, `$y = ${b} - ${a}x$`, `$y = ${a} + ${b}x$`],
    sol: `Parallel lines have the same gradient. The gradient is the number that multiplies $x$.\n\nThe gradient of $y = ${a}x - ${b}$ is $${a}$. Look for the same number and the same sign in front of $x$, wherever it stands.`,
  }),
);
q(
  '11:11-2-0a',
  2,
  [
    [1, -2, -2, 5],
    [2, -1, -3, -7],
    [3, -2, 4, -5],
    [-1, 2, 3, 5],
  ],
  ([c, m, x, _]) => ({
    s: `A graph is drawn of $y = ${c} ${sg(m, 'x')}$. The point $(${x}, k)$ is on the line.\n\nWork out the value of $k$.`,
    a: c + m * x,
    void: _,
    sol: `Put $x = ${x}$ into the equation.\n\n$${m} \\times ${x < 0 ? `(${x})` : x} = ${m * x}$, so $k = ${c} ${sg(m * x)} = ${c + m * x}$. Take care with the signs.`,
  }),
);
q(
  '11:11-4-0c',
  2,
  [
    [55, 70, 7],
    [40, 25, 9],
    [65, 30, 4],
    [35, 60, 8],
  ],
  ([d, f, n]) => ({
    s: `Hiring a tent costs a fixed charge of $${f}$ pounds, and $${d}$ pounds for each day. The total cost for $n$ days is $${d * n + f}$ pounds.\n\nWork out the value of $n$.`,
    a: n,
    sol: `Write the cost as a formula: $${d}n + ${f} = ${d * n + f}$.\n\nTake off the fixed charge, then divide: $${d * n} \\div ${d} = ${n}$. The fixed charge is paid only once.`,
  }),
);

// 12 Ratio and proportion
q(
  '12:12-2-0a',
  2,
  [
    [4, 9, 3, 256],
    [4, 7, 3, 252],
    [5, 8, 2, 330],
    [6, 5, 4, 270],
  ],
  ([a, b, c, t]) => ({
    s: `A shop sells large, medium and small cups of tea in the ratio $${a} : ${b} : ${c}$. It sells $${t}$ cups in total.\n\nHow many small cups does it sell?`,
    a: (t / (a + b + c)) * c,
    k: { units: ['cups', 'small cups'] },
    sol: `Add the parts: $${a} + ${b} + ${c} = ${a + b + c}$.\n\nOne part is $${t} \\div ${a + b + c} = ${t / (a + b + c)}$ cups. Small cups are $${c}$ parts: $${(t / (a + b + c)) * c}$.`,
  }),
);
q(
  '12:12-1-0b',
  2,
  [
    [420, 1.5],
    [320, 2.4],
    [450, 3.5],
    [180, 2.7],
  ],
  ([a, b]) => {
    const g = gcd(a, b * 100);
    return {
      s: `Write the ratio $${a}$ cm $: ${b}$ m in its simplest form.`,
      e: [`${a / g}:${(b * 100) / g}`],
      k: { form: 'ratio' },
      sol: `Use the same unit for both: $${b}$ m $= ${b * 100}$ cm.\n\nDivide both parts of $${a} : ${b * 100}$ by $${g}$ to get $${a / g} : ${(b * 100) / g}$. The units must match before you simplify.`,
    };
  },
);
q(
  '12:12-1-0a',
  3,
  [
    [1, 3, 2, 9],
    [1, 4, 2, 5],
    [1, 6, 1, 4],
    [2, 9, 1, 3],
  ],
  ([a, b, c, d]) => {
    const L = (b * d) / gcd(b, d),
      x = (a * L) / b,
      y = (c * L) / d,
      z = L - x - y,
      g = gcd(gcd(x, y), z);
    return {
      s: `A box holds milk, white and dark chocolates. $${fr(a, b)}$ are milk and $${fr(c, d)}$ are white. The rest are dark.\n\nWork out the ratio milk : white : dark in its simplest form.`,
      e: [`${x / g}:${y / g}:${z / g}`],
      k: { form: 'ratio' },
      sol: `Write the fractions with the same denominator: $${fr(x, L)}$ and $${fr(y, L)}$.\n\nThe rest is $1 - ${fr(x, L)} - ${fr(y, L)} = ${fr(z, L)}$.\n\nCompare the numerators: $${x} : ${y} : ${z}$${g > 1 ? `, which simplifies to $${x / g} : ${y / g} : ${z / g}$` : ''}.`,
    };
  },
);
q(
  '12:12-2-0a',
  2,
  [
    [5, 3, 8, 4],
    [2, 3, 5, 8],
    [1, 4, 6, 9],
    [4, 5, 2, 7],
  ],
  ([a, b, c, d]) => {
    const t = a + b + c + d,
      m = Math.max(a, b, c, d);
    return {
      s: `The angles of a quadrilateral are in the ratio $${a} : ${b} : ${c} : ${d}$.\n\nWork out the size of the largest angle.`,
      a: R((360 / t) * m),
      k: { units: DEG },
      ok: 360 % t === 0,
      sol: `The angles of a quadrilateral add up to $360^\\circ$.\n\nThere are $${t}$ parts, so one part is $${360 / t}^\\circ$. The largest angle is $${m} \\times ${360 / t} = ${(360 / t) * m}^\\circ$. Do not use $180^\\circ$, which is for triangles.`,
    };
  },
);

// 13 Probability
q(
  '13:13-1-0a',
  1,
  [
    [0.25, 0.15, 0.6],
    [0.35, 0.2, 0.45],
    [0.1, 0.6, 0.3],
    [0.25, 0.4, 0.35],
  ],
  ([a, b, c]) => ({
    s: `A flower is picked at random from a vase of white, red and pink flowers. The probabilities are white $${a}$, red $${b}$ and pink $${c}$.\n\nWork out the probability that the flower is not red.`,
    a: R(1 - b),
    k: { allow_fraction: true, units: undefined },
    sol: `The probability that something does not happen is $1$ minus the probability that it does.\n\n$1 - ${b} = ${R(1 - b)}$. Adding white and pink gives the same.`,
  }),
);
q('13:13-1-0a', 1, [[4], [9], [7], [3]], ([k]) => {
  const x = frac(1, k + 1);
  return {
    s: `A bag holds red balls and other balls. There are $${k}$ times as many other balls as red balls.\n\nOne ball is picked at random. Work out the probability that it is red. Give your answer as a fraction.`,
    a: x.a,
    k: x.k,
    sol: `For every red ball there are $${k}$ others, so $1$ in every $${k + 1}$ balls is red.\n\nThe probability is $${fr(1, k + 1)}$. It is not $${fr(1, k)}$, which compares red with the others only.`,
  };
});
q(
  '13:13-1-0c',
  1,
  [
    [3, 7],
    [5, 8],
    [4, 8],
    [5, 6],
  ],
  ([a, b]) => {
    const x = frac(a * b - a, a * b);
    const n = (k) => Array.from({ length: k }, (_, i) => String(i + 1));
    return {
      s: `Two fair spinners are spun. One has the numbers $1$ to $${b}$, the other $1$ to $${a}$. The diagram shows all the outcomes. The loop is round the outcomes where both numbers are the same.\n\nWork out the probability that the two numbers are different. Give your answer as a fraction.`,
      a: x.a,
      k: x.k,
      f: {
        kind: 'outcomes',
        across: n(b),
        up: n(a),
        across_label: 'First spinner',
        up_label: 'Second spinner',
        loops: [{ from: [0, 0], to: [a - 1, a - 1], slant: true }],
      },
      c: { by_eye: `(${a}*${b} - ${a}) / (${a}*${b}) = ${a * b - a}/${a * b}` },
      sol: `There are $${a} \\times ${b} = ${a * b}$ equally likely outcomes.\n\n$${a}$ of them have two equal numbers, so $${a * b - a}$ have different numbers.\n\nThe probability is $${fr(a * b - a, a * b)} = ${x.text}$.`,
    };
  },
);
q(
  '13:13-2-0a',
  1,
  [
    [700, 102, 7],
    [750, 247, 3],
    [800, 196, 4],
    [900, 152, 6],
  ],
  ([t, h, n]) => ({
    s: `A fair spinner has equal sections, and one of them is red. It is spun $${t}$ times and lands on red $${h}$ times.\n\nHow many sections does the spinner most probably have?`,
    m: [n, n + 1, n - 1, n + 3].map((x) => `$${x}$`),
    sol: `Work out the experimental probability of red: $${h} \\div ${t} \\approx ${(h / t).toFixed(2)}$.\n\nWith $${n}$ equal sections the probability would be $${fr(1, n)} \\approx ${(1 / n).toFixed(2)}$, which is the closest.`,
  }),
);
q(
  '13:13-2-0a',
  1,
  [
    [0.65, 140],
    [0.35, 120],
    [0.15, 60],
    [0.45, 200],
  ],
  ([p, n]) => ({
    s: `The probability that a train is on time is $${p}$. Omar looks at $${n}$ trains.\n\nHow many of them does he expect to be on time?`,
    a: R(p * n),
    k: { units: ['trains'] },
    sol: `Expected number $=$ probability $\\times$ number of trials.\n\n$${p} \\times ${n} = ${R(p * n)}$ trains. The real number may be a little different.`,
  }),
);

// 14 Position and transformation
q(
  '14:14-2-0a',
  2,
  [
    [
      [1, 3],
      [-2, -1],
    ],
    [
      [2, 5],
      [-3, 7],
    ],
    [
      [-1, 2],
      [3, -4],
    ],
    [
      [4, -1],
      [-2, 6],
    ],
  ],
  ([m, a]) => ({
    s: `$M(${m.join(', ')})$ is the midpoint of the line segment $AB$. $A$ is the point $(${a.join(', ')})$.\n\nWork out the coordinates of $B$.`,
    e: [`(${2 * m[0] - a[0]}, ${2 * m[1] - a[1]})`],
    sol: `The step from $A$ to $M$ is the same as the step from $M$ to $B$.\n\nAcross: from $${a[0]}$ to $${m[0]}$ is $${m[0] - a[0]}$. Up: from $${a[1]}$ to $${m[1]}$ is $${m[1] - a[1]}$.\n\nTake the same step again from $M$: $B = (${2 * m[0] - a[0]}, ${2 * m[1] - a[1]})$.`,
  }),
);
q(
  '14:14-3-0a',
  1,
  [
    [
      [2, -6],
      [-5, 9],
    ],
    [
      [4, -1],
      [-6, 5],
    ],
    [
      [-2, -5],
      [7, -3],
    ],
    [
      [6, 2],
      [-9, -4],
    ],
  ],
  ([p, v]) => ({
    s: `The point $P(${p.join(', ')})$ is translated by the vector $\\begin{pmatrix} ${v[0]} \\\\ ${v[1]} \\end{pmatrix}$.\n\nWork out the coordinates of its image.`,
    e: [`(${p[0] + v[0]}, ${p[1] + v[1]})`],
    sol: `The top number moves the point across and the bottom number moves it up or down.\n\n$${p[0]} ${sg(v[0])} = ${p[0] + v[0]}$ and $${p[1]} ${sg(v[1])} = ${p[1] + v[1]}$, so the image is $(${p[0] + v[0]}, ${p[1] + v[1]})$.`,
  }),
);
q(
  '14:14-4-0a',
  1,
  [
    [[6, -4], 1],
    [[4, 1], -1],
    [[7, 3], 3],
    [[-5, 2], -2],
  ],
  ([p, l]) => ({
    s: `The point $P(${p.join(', ')})$ is reflected in the line $x = ${l}$.\n\nWork out the coordinates of its image.`,
    e: [`(${2 * l - p[0]}, ${p[1]})`],
    sol: `The line $x = ${l}$ is vertical, so only the $x$-coordinate changes.\n\n$P$ is $${Math.abs(l - p[0])}$ from the line. The image is $${Math.abs(l - p[0])}$ on the other side: $(${2 * l - p[0]}, ${p[1]})$.`,
  }),
);
q('14:14-1-0b', 1, [[63], [115], [48], [132]], ([b]) => ({
  s: `The bearing of $B$ from $A$ is $${String(b).padStart(3, '0')}^\\circ$.\n\nWork out the bearing of $A$ from $B$.`,
  a: b + 180,
  k: { kind: 'bearing' },
  f: {
    kind: 'bearings',
    scale: 'sketch',
    start: 'A',
    legs: [{ from: 'A', to: 'B', bearing: b, distance: 5 }],
    north: ['A', 'B'],
    angles: [{ at: 'A', to: 'B' }],
  },
  c: { measure: 'bearing', from: 'B', to: 'A' },
  sol: `To go back you turn half a circle, so add $180^\\circ$.\n\n$${b} + 180 = ${b + 180}$. The north lines are parallel, so you can also use the angles between parallel lines.`,
}));

// 15 Distance, area and volume
q(
  '15:15-1-0a',
  2,
  [
    [64, 5.7],
    [40, 6.5],
    [72, 3.8],
    [24, 9.4],
  ],
  ([km, mi]) => ({
    s: `Use $5$ miles $\\approx 8$ km.\n\n$${km}$ km $+ ${mi}$ miles $= x$ miles. Work out the value of $x$.`,
    a: R((km / 8) * 5 + mi),
    k: { units: ['miles'] },
    sol: `Change the kilometres to miles first: $${km} \\div 8 \\times 5 = ${(km / 8) * 5}$ miles.\n\nThen add: $${(km / 8) * 5} + ${mi} = ${R((km / 8) * 5 + mi)}$. A distance in miles is a smaller number than in kilometres.`,
  }),
);
q(
  '15:15-2-0b',
  2,
  [
    [5, 11, 7],
    [6, 13, 8],
    [7, 15, 6],
    [9, 14, 4],
  ],
  ([a, b, h]) => ({
    s: 'Work out the area of the trapezium.',
    a: ((a + b) * h) / 2,
    k: { units: sq('cm') },
    f: {
      kind: 'shape',
      unit: 'cm',
      parts: [{ shape: 'trapezium', base: b, top: a, height: h, shift: 2, fill: 'shaded' }],
      lengths: [
        { of: 'AB', arrows: true },
        { of: 'CD', arrows: true },
      ],
      heights: [{ from: 'D', to: 'AB' }],
      parallel: [['AB', 'CD']],
    },
    c: { measure: 'area' },
    sol: `Add the parallel sides, multiply by the height and halve.\n\n$\\frac{1}{2} \\times (${a} + ${b}) \\times ${h} = ${((a + b) * h) / 2}$ cm². Without the half you get twice the area.`,
  }),
);
q(
  '15:15-3-0b',
  2,
  [
    [7, 16, 14.5],
    [8, 15, 12.5],
    [6, 14, 9.5],
    [10, 7, 16],
  ],
  ([h, b, l]) => ({
    s: `The volume of the triangular prism is $${R((h * b * l) / 2)}$ cm³.\n\nWork out the length $a$.`,
    a: l,
    k: { units: ['cm'] },
    f: {
      kind: 'solid',
      unit: 'cm',
      scale: 'sketch',
      solid: { form: 'triangular_prism', base: b, height: h, apex: 0, length: l },
      show: { base: true, height: true, length: 'a' },
    },
    c: { measure: 'length', of: 'a' },
    sol: `Volume $=$ area of the end $\\times$ length.\n\nThe area of the end is $\\frac{1}{2} \\times ${b} \\times ${h} = ${(b * h) / 2}$ cm².\n\nDivide: $${R((h * b * l) / 2)} \\div ${(b * h) / 2} = ${l}$ cm. Do not forget the half in the area of the triangle.`,
  }),
);
q(
  '15:15-4-0b',
  2,
  [
    [14, 9],
    [9, 13],
    [8, 9],
    [6, 11],
  ],
  ([s, h]) => ({
    s: `A pyramid has a square base with sides of $${s}$ cm. Each of its four triangular faces has a height of $${h}$ cm.\n\nWork out the total surface area.`,
    a: s * s + 2 * s * h,
    k: { units: sq('cm') },
    f: { kind: 'net', unit: 'cm', net: { form: 'square_pyramid', base: s, slant: h } },
    c: { measure: 'surface_area' },
    sol: `Add the square and the four triangles.\n\nSquare: $${s} \\times ${s} = ${s * s}$ cm². One triangle: $\\frac{1}{2} \\times ${s} \\times ${h} = ${(s * h) / 2}$ cm².\n\nTotal: $${s * s} + 4 \\times ${(s * h) / 2} = ${s * s + 2 * s * h}$ cm².`,
  }),
);

// 16 Interpreting and discussing results
q(
  '16:16-3-0a',
  1,
  [
    [
      [
        [3, 5, 8],
        [1, 4, 6, 6],
        [0, 2, 5, 7, 9],
        [2, 6],
      ],
      80,
    ],
    [
      [
        [1, 5],
        [0, 3, 6, 8],
        [2, 2, 4, 9],
        [1, 5, 7],
      ],
      80,
    ],
    [
      [
        [3, 7, 8],
        [1, 1, 5],
        [0, 4, 4, 6],
        [2, 9],
      ],
      80,
    ],
    [
      [
        [0, 2, 9],
        [4, 5, 5, 8],
        [3, 6, 7],
        [0, 1, 8],
      ],
      80,
    ],
  ],
  ([r, t]) => {
    const v = r.flatMap((x, i) => x.map((y) => (6 + i) * 10 + y)),
      n = v.filter((x) => x > t).length;
    return {
      s: `The stem-and-leaf diagram shows the times, in seconds, that some adults took to run a race.\n\nHow many adults took longer than $${t}$ seconds?`,
      a: n,
      k: { units: ['adults'] },
      f: {
        kind: 'stem',
        title: 'Race times',
        stems: [6, 7, 8, 9],
        right: r,
        key: { stem: 6, leaf: r[0][0], means: `6${r[0][0]} seconds` },
      },
      c: { by_eye: `leaves above ${t}: ${n}` },
      reads: true,
      sol: `Look at the stems $8$ and $9$ and count the leaves that make more than $${t}$.\n\nThere are $${n}$. A time of exactly $${t}$ is not longer than $${t}$.`,
    };
  },
);
q(
  '16:16-6-0a',
  1,
  [
    [26, 19, 'B'],
    [14, 9, 'B'],
    [21, 27, 'A'],
    [45, 36, 'B'],
  ],
  ([a, b, r]) => ({
    s: `Two groups run the same race. The range of the times is $${a}$ seconds for group A and $${b}$ seconds for group B.\n\nWhich statement is correct?`,
    m: [
      `Group ${r} has the more consistent times, because its range is smaller`,
      `Group ${r === 'A' ? 'B' : 'A'} has the more consistent times, because its range is larger`,
      `Group ${r} is faster, because its range is smaller`,
      'The range says nothing about how spread out the times are',
    ],
    sol: 'The range measures how spread out the values are. A smaller range means that the values are closer together, so they are more consistent.\n\nThe range does not tell you which group is faster. For that you compare an average, such as the median.',
  }),
);
q(
  '16:16-4-0b',
  2,
  [
    [216, 125, 70],
    [240, 120, 75],
    [288, 100, 60],
    [360, 95, 68],
  ],
  ([t, a, b]) => {
    const rest = 360 - a - b;
    return {
      s: `The pie chart shows the $${t}$ pizzas sold in a restaurant.\n\nHow many more cheese pizzas than meat pizzas were sold?`,
      a: R((t * (a - b)) / 360),
      k: { comparatives: ['more'], units: ['pizzas'] },
      ok: Number.isInteger((t * (a - b)) / 360),
      f: {
        kind: 'pie',
        title: 'Pizzas sold',
        sectors: [
          { name: 'Cheese', value: a, show: 'angle' },
          { name: 'Meat', value: b, show: 'angle' },
          { name: 'Tomato', value: rest, show: 'angle' },
        ],
      },
      c: { by_eye: `${t}*(${a}-${b})/360 = ${(t * (a - b)) / 360}` },
      sol: `Find the difference between the two angles: $${a} - ${b} = ${a - b}^\\circ$.\n\nThen $${fr(a - b, 360)} \\times ${t} = ${(t * (a - b)) / 360}$ pizzas. You can also work out each number and subtract.`,
    };
  },
);
