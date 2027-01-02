// Exam questions for chapters 6, 8, 11, 12 and 15 of Level 9.
import { R, fr, frac, gcd, long, q } from '../lib.mjs';
const sum = (l) => l.reduce((a, b) => a + b, 0);

// 6 Statistical investigations
q(
  '106:6-2-0a',
  1,
  [
    [
      1200,
      'the students of the youngest class',
      'how long students sleep at night in a school with ages from 5 to 16',
    ],
    [800, 'the members of the basketball team', 'the sport that students like best'],
    [600, 'the students in the library at lunchtime', 'how many books students read in a month'],
    [900, 'the students who come by bus', 'how long students take to get to school'],
  ],
  ([n, g, w]) => ({
    s: `Farida wants to find out about ${w}. There are $${n}$ students. She asks only ${g}.\n\nWhy is her sample biased?`,
    m: [
      'The group she asks is not like all the students',
      'A sample must always hold every student',
      'She should ask only her friends',
      'The data are numbers',
    ],
    sol: 'A sample is biased when some people have no chance of being chosen, and the group chosen is special in a way that matters for the question.\n\nThink about how the answers of this group may differ from the others.',
  }),
);
q(
  '106:6-2-0c',
  2,
  [
    [420, 480, 75],
    [300, 500, 80],
    [240, 360, 50],
    [450, 350, 48],
  ],
  ([a, b, n]) => ({
    s: `A school has $${a}$ girls and $${b}$ boys. A sample of $${n}$ students must have girls and boys in the same proportion as the school.\n\nHow many girls should be in the sample?`,
    a: R((n * a) / (a + b)),
    k: { units: ['girls'] },
    sol: `Girls are $${fr(a, a + b)}$ of the school.\n\nTake the same fraction of the sample: $${fr(a, a + b)} \\times ${n} = ${R((n * a) / (a + b))}$. Half of the sample would be right only with equal numbers of girls and boys.`,
  }),
);
q(
  '106:6-2-0d',
  1,
  [
    [92, 96, 90],
    [51, 54, 50],
    [204, 210, 200],
    [73, 76, 70],
  ],
  ([a, b, m]) => ({
    s: 'Why is this bar chart misleading?',
    m: [
      'The vertical axis does not start at zero',
      'The two bars have the same width',
      'It has a title',
      'It shows only whole numbers',
    ],
    f: {
      kind: 'bars',
      title: 'Visitors are up!',
      categories: ['May', 'June'],
      y: { min: m, max: b + (b - m > 8 ? 4 : 2), step: 2, label: 'Visitors', zigzag: false },
      series: [{ values: [a, b] }],
    },
    c: { axis_from_zero: false },
    sol: `Look at the numbers on the axis. They begin at $${m}$, not at $0$.\n\nSo a small change, from $${a}$ to $${b}$, looks very big.`,
  }),
);

// 8 Fractions
q(
  '108:8-1-0a',
  1,
  [
    [7, [6, 3, 9], 40],
    [3, [2, 5, 7], 25],
    [9, [1, 4, 8], 80],
    [11, [5, 7, 10], 50],
  ],
  ([n, w, d]) => ({
    s: 'Which fraction is equivalent to a terminating decimal?',
    m: [
      `$${fr(n, d)}$`,
      `$${fr(w[0], 11)}$`,
      `$${fr(w[1], 7 + (w[1] === 7 ? 6 : 0))}$`,
      `$${fr(w[2], 27)}$`,
    ],
    sol: `In its simplest form, a fraction gives a terminating decimal only when the denominator has no prime factors except $2$ and $5$.\n\n$${d}$ is made of $2$s and $5$s only. The other denominators have another prime factor, so their decimals recur.`,
  }),
);
q(
  '108:8-1-0a',
  1,
  [
    [15, 4],
    [12, 3],
    [18, 1],
    [30, 9],
  ],
  ([d]) => {
    const c = Array.from({ length: d - 1 }, (_, i) => i + 1).filter((n) =>
      /^[25]*$/.test(
        String(
          (() => {
            let x = d / gcd(n, d),
              o = '';
            for (const p of [2, 5])
              while (x % p === 0) {
                x /= p;
                o += p;
              }
            return x === 1 ? o : 'z';
          })(),
        ),
      ),
    ).length;
    return {
      s: `$n$ is a whole number from $1$ to $${d - 1}$. $\\dfrac{n}{${d}}$ is equivalent to a terminating decimal.\n\nHow many possible values of $n$ are there?`,
      a: c,
      k: { units: ['values'] },
      sol: `$${d}$ has the prime factor $3$${d === 18 ? ', twice' : ''}. The decimal ends only when it cancels.\n\nSo $n$ must be a multiple of $${d === 18 ? 9 : 3}$ that is less than $${d}$. There ${c === 1 ? 'is only $1$' : `are $${c}$`}.`,
    };
  },
);
q(
  '108:8-2-0a',
  4,
  [
    [5, 9, 7, 6, 3, 4],
    [5, 6, 3, 2, 3, 4],
    [4, 9, 5, 3, 5, 6],
    [7, 8, 5, 4, 5, 6],
  ],
  ([a, b, c, d, e, f]) => {
    const n = c * f,
      m = d * e,
      L = (b * m) / gcd(b, m),
      x = frac((a * L) / b + (n * L) / m, L, 'mixed_number');
    return {
      s: `Work out $${fr(a, b)} + ${Math.floor(c / d)}${fr(c % d, d)} \\div ${fr(e, f)}$. Give your answer as a mixed number in its simplest form.`,
      a: x.a,
      k: x.k,
      sol: `Divide before you add.\n\n$${Math.floor(c / d)}${fr(c % d, d)} = ${fr(c, d)}$, and $${fr(c, d)} \\div ${fr(e, f)} = ${fr(c, d)} \\times ${fr(f, e)} = ${fr(n / gcd(n, m), m / gcd(n, m))}$.\n\n$${fr(a, b)} + ${fr(n / gcd(n, m), m / gcd(n, m))} = ${x.text}$. Working from left to right gives a different, wrong answer.`,
    };
  },
);
q(
  '108:8-2-0a',
  3,
  [
    [7, 3],
    [4, 3],
    [6, 5],
    [3, 4],
  ],
  ([a, b]) => {
    const x = frac((a + 1) * b, a * (2 * b - 1), 'simplest_fraction');
    return {
      s: `Work out $\\left(1 + ${fr(1, a)}\\right) \\div \\left(2 - ${fr(1, b)}\\right)$. Give your answer as a fraction in its simplest form.`,
      a: x.a,
      k: x.k,
      ok: x.a < 1,
      sol: `Work out each bracket first.\n\n$1 + ${fr(1, a)} = ${fr(a + 1, a)}$ and $2 - ${fr(1, b)} = ${fr(2 * b - 1, b)}$.\n\nThen multiply by the second fraction turned upside down: $${fr(a + 1, a)} \\times ${fr(b, 2 * b - 1)} = ${x.text}$.`,
    };
  },
);
q(
  '108:8-3-0a',
  3,
  [
    [2, 1, 4, 1, 3, 5],
    [2, 2, 3, 1, 1, 6],
    [1, 5, 7, 2, 4, 5],
    [3, 1, 4, 1, 1, 5],
  ],
  ([w, a, b, v, c, d]) => {
    const x = frac((w * b + a) * (v * d + c), b * d, 'mixed_number');
    return {
      s: `Work out $${w}${fr(a, b)} \\times ${v}${fr(c, d)}$. Give your answer as a mixed number in its simplest form.`,
      a: x.a,
      k: x.k,
      ok: x.text.length > 3 && !Number.isInteger(x.a),
      sol: `Write both numbers as improper fractions: $${fr(w * b + a, b)} \\times ${fr(v * d + c, d)}$.\n\nCancel common factors, then multiply the tops and the bottoms. The answer is $${x.text}$.\n\nMultiplying the whole numbers and the fractions apart misses two of the products.`,
    };
  },
);
q(
  '108:8-4-0a',
  3,
  [
    [3, 8, 1, 4, 5],
    [9, 10, 2, 2, 5],
    [5, 8, 1, 7, 8],
    [6, 11, 1, 3, 5],
  ],
  ([a, b, w, c, d]) => {
    const x = frac(a * d, b * (w * d + c), 'simplest_fraction');
    return {
      s: `Work out $${fr(a, b)} \\div ${w}${fr(c, d)}$. Give your answer as a fraction in its simplest form.`,
      a: x.a,
      k: x.k,
      sol: `Write the mixed number as an improper fraction: $${w}${fr(c, d)} = ${fr(w * d + c, d)}$.\n\nMultiply by it turned upside down, and cancel first: $${fr(a, b)} \\times ${fr(d, w * d + c)} = ${x.text}$.`,
    };
  },
);
q(
  '108:8-5-0a',
  2,
  [
    [2.5, 1.5, 2],
    [1.5, 0.5, 3],
    [3.5, 2.5, 2],
    [0.5, 3.5, 3],
  ],
  ([a, b, p]) => ({
    s: `Work out $${p}^3 + \\left(${Math.floor(a) || ''}${fr(1, 2)} + ${b}\\right)^2$.`,
    a: p ** 3 + (a + b) ** 2,
    k: { form: 'number' },
    sol: `Work out the bracket first. Write both numbers in the same form: $${fr(1, 2)} = 0.5$, so the bracket is $${a} + ${b} = ${a + b}$.\n\n$${p}^3 = ${p ** 3}$ and $${a + b}^2 = ${(a + b) ** 2}$, so the answer is $${p ** 3 + (a + b) ** 2}$.`,
  }),
);

// 11 Ratio and proportion
q(
  '111:11-1-0a',
  2,
  [
    [12, 7, 650],
    [9, 4, 350],
    [7, 2, 240],
    [13, 5, 480],
  ],
  ([a, b, d]) => ({
    s: `In a sports club the ratio of adults to children is $${a} : ${b}$. There are $${d}$ more adults than children.\n\nHow many children are in the club?`,
    a: (d / (a - b)) * b,
    k: { units: ['children'] },
    sol: `The difference is $${a} - ${b} = ${a - b}$ parts, and it is $${d}$ people.\n\nOne part is $${d} \\div ${a - b} = ${d / (a - b)}$, so there are $${b} \\times ${d / (a - b)} = ${(d / (a - b)) * b}$ children. $${d}$ is the difference, not the total.`,
  }),
);
q(
  '111:11-1-0a',
  3,
  [
    [42, 4, 3, 5, 2],
    [40, 3, 5, 7, 5],
    [54, 5, 4, 7, 3],
    [36, 2, 7, 3, 4],
  ],
  ([t, a, b, c, d]) => {
    const r = (t / (a + b)) * b;
    return {
      s: `Ali has a jar with $${t}$ counters. The ratio green : red is $${a} : ${b}$. Nour has another jar, where the ratio green : red is $${c} : ${d}$. The two jars have the same number of red counters.\n\nHow many counters are in Nour's jar?`,
      a: (r / d) * (c + d),
      k: { units: ['counters'] },
      ok: Number.isInteger(r / d),
      sol: `Red counters in Ali's jar: $${t} \\div ${a + b} \\times ${b} = ${r}$.\n\nIn Nour's jar $${r}$ red counters are $${d}$ parts, so one part is $${r / d}$.\n\nAll $${c + d}$ parts are $${c + d} \\times ${r / d} = ${(r / d) * (c + d)}$ counters.`,
    };
  },
);
q(
  '111:11-1-0a',
  2,
  [
    [5, 8, 20],
    [2, 3, 6],
    [4, 5, 10],
    [1, 4, 12],
  ],
  ([a, b, n]) => ({
    s: `Two numbers are in the ratio $${a} : ${b}$. One of the numbers is $${n}$.\n\nThe other number has two possible values. Work out the larger one.`,
    a: (n / a) * b,
    k: { allow_fraction: true },
    sol: `$${n}$ may be the first or the second number.\n\nWhen it is the first: $${n} \\div ${a} \\times ${b} = ${(n / a) * b}$.\n\nWhen it is the second: $${n} \\div ${b} \\times ${a} = ${R((n / b) * a)}$. The larger one is $${(n / a) * b}$.`,
  }),
);
q(
  '111:11-1-0a',
  3,
  [
    [66, 8, 3, 3],
    [48, 5, 3, 1.5],
    [60, 7, 3, 2],
    [44, 8, 3, 2.5],
  ],
  ([p, a, b, d]) => {
    const h = p / 2,
      l = (h / (a + b)) * a - d,
      w = h - l,
      g = gcd(l * 2, w * 2);
    return {
      s: `Rectangles $A$ and $B$ both have a perimeter of $${p}$ cm. For $A$, length : width $= ${a} : ${b}$. The length of $B$ is $${d}$ cm less than the length of $A$.\n\nWork out length : width for $B$ in its simplest form.`,
      e: [`${(l * 2) / g}:${(w * 2) / g}`],
      k: { form: 'ratio' },
      ok: Number.isInteger(l * 2) && l > w,
      sol: `One length and one width are half of the perimeter: $${h}$ cm.\n\nThe length of $A$ is $${h} \\div ${a + b} \\times ${a} = ${l + d}$ cm, so the length of $B$ is $${l}$ cm.\n\nThe width of $B$ is $${h} - ${l} = ${w}$ cm.\n\n$${l} : ${w}$ is $${(l * 2) / g} : ${(w * 2) / g}$ in its simplest form.`,
    };
  },
);
q(
  '111:11-2-0b',
  1,
  [
    [6, 14, 12],
    [6, 15, 9],
    [8, 9, 6],
    [4, 15, 10],
  ],
  ([w, d, n]) => ({
    s: `$${w}$ workers need $${d}$ days to pick some oranges. All the workers work at the same speed.\n\nHow many workers are needed to pick the oranges in $${n}$ days?`,
    a: (w * d) / n,
    k: { units: ['workers'] },
    sol: `Fewer days need more workers, so this is inverse proportion.\n\nThe work is $${w} \\times ${d} = ${w * d}$ days for one worker. Divide by $${n}$: $${(w * d) / n}$ workers.`,
  }),
);
q(
  '111:11-2-0b',
  1,
  [
    [26, 2],
    [24, 3],
    [15, 4],
    [18, 2],
  ],
  ([t, k]) => ({
    s: `A journey takes $${t}$ minutes. The next day Karim makes the same journey at ${k === 2 ? 'half' : k === 3 ? 'one third' : 'one quarter'} of the speed.\n\nHow many minutes does it take?`,
    a: t * k,
    k: { units: ['minutes', 'min', 'mins'], unit_asked: true },
    sol: `The distance is the same. When the speed is divided by $${k}$, the time is multiplied by $${k}$.\n\n$${t} \\times ${k} = ${t * k}$ minutes.`,
  }),
);
q(
  '111:11-2-0b',
  2,
  [
    [30, 5, 6],
    [36, 5, 6],
    [24, 6, 8],
    [45, 4, 10],
  ],
  ([s, a, b]) => ({
    s: `It takes Hana $${s}$ seconds to walk the length of a garden at $${a}$ km/h.\n\nHow many seconds does it take her at $${b}$ km/h?`,
    a: (s * a) / b,
    k: { units: ['seconds', 's'], unit_asked: true },
    sol: `The distance stays the same, so speed $\\times$ time stays the same.\n\n$${s} \\times ${a} = ${s * a}$, and $${s * a} \\div ${b} = ${(s * a) / b}$ seconds. A higher speed takes less time.`,
  }),
);
q(
  '111:11-2-0a',
  2,
  [
    [7, 140, 980],
    [4, 90, 630],
    [3, 72, 612],
    [6, 150, 1125],
  ],
  ([k, a, t]) => ({
    s: `$${k}$ kg of grass seed covers $${a}$ m².\n\nHow many kilograms are needed to cover $${t}$ m²?`,
    a: R((t / a) * k),
    k: { units: ['kg'], unit_asked: true },
    sol: `Mass and area are in direct proportion.\n\n$${t} \\div ${a} = ${R(t / a)}$, so you need $${R(t / a)}$ times as much seed: $${R(t / a)} \\times ${k} = ${R((t / a) * k)}$ kg.`,
  }),
);

// 12 Probability
q(
  '112:12-1-0a',
  4,
  [
    [0.15, 0.25, 1.5],
    [0.25, 0.15, 2],
    [0.2, 0.1, 2.5],
    [0.35, 0.05, 3],
  ],
  ([r, g, k]) => {
    const x = R((1 - r - g) / (1 + k));
    return {
      s: `A ball is picked at random from a bag of red, green, blue and yellow balls. The table shows some of the probabilities.\n\nWork out the probability that the ball is blue or green.`,
      a: R(x + g),
      k: { allow_fraction: true },
      ok: String(x).length < 6,
      f: {
        kind: 'table',
        rows: [
          ['Colour', 'Probability'],
          ['Red', String(r)],
          ['Green', String(g)],
          ['Blue', 'x'],
          ['Yellow', `${k}x`],
        ],
      },
      c: { by_eye: `x = (1-${r}-${g})/${1 + k} = ${x}, x + ${g} = ${R(x + g)}` },
      sol: `The probabilities add up to $1$.\n\n$${r} + ${g} + x + ${k}x = 1$, so $${1 + k}x = ${R(1 - r - g)}$ and $x = ${x}$.\n\nBlue or green: $${x} + ${g} = ${R(x + g)}$. Stop only after you add green.`,
    };
  },
);
q(
  '112:12-1-0a',
  2,
  [
    [0.24, 0.16, 0.35],
    [0.22, 0.18, 0.4],
    [0.15, 0.35, 0.2],
    [0.3, 0.05, 0.45],
  ],
  ([r, b, g]) => ({
    s: `A bag has red, blue, green and yellow counters. The probability of picking red is $${r}$, blue $${b}$ and green $${g}$.\n\nWork out the probability of picking red or yellow.`,
    a: R(1 - b - g),
    k: { allow_fraction: true },
    sol: `Find yellow first: $1 - ${r} - ${b} - ${g} = ${R(1 - r - b - g)}$.\n\nThe events cannot happen together, so add: $${r} + ${R(1 - r - b - g)} = ${R(1 - b - g)}$.`,
  }),
);
q(
  '112:12-1-0a',
  1,
  [
    [40, 35],
    [45, 25],
    [35, 45],
    [60, 25],
  ],
  ([a, b]) => ({
    s: `In a game Omar can win, draw or lose. The probability that he loses is $${a}\\%$ and that he draws is $${b}\\%$.\n\nWork out the probability that he wins, as a percentage.`,
    a: 100 - a - b,
    k: { units: ['%'] },
    sol: `One of the three must happen, so the probabilities add up to $100\\%$.\n\n$100\\% - ${a}\\% - ${b}\\% = ${100 - a - b}\\%$.`,
  }),
);
q(
  '112:12-2-0a',
  1,
  [
    [9, 4],
    [6, 5],
    [8, 3],
    [5, 2],
  ],
  ([n, k]) => ({
    s: `Two fair spinners each have the numbers $1$ to $${n}$. Both are spun.\n\nEvent $A$: the first spinner shows an even number. Event $B$: the second spinner shows $${k}$.\n\nWhich word describes the two events?`,
    m: ['Independent', 'Mutually exclusive', 'Dependent', 'Impossible'],
    sol: 'Ask whether one event changes the probability of the other.\n\nThe first spinner has no effect on the second, so the probabilities stay the same. The two events can also happen together.',
  }),
);
q(
  '112:12-3-0a',
  2,
  [
    [15, 8],
    [9, 5],
    [5, 3],
    [11, 6],
  ],
  ([n, o]) => {
    const x = frac(o * o, n * n);
    return {
      s: `Two fair spinners each have the numbers $1$ to $${n}$. Both are spun.\n\nWork out the probability that both show an odd number. Give your answer as a fraction.`,
      a: x.a,
      k: x.k,
      sol: `There are $${o}$ odd numbers from $1$ to $${n}$, so the probability for one spinner is $${fr(o, n)}$.\n\nThe spins are independent, so multiply: $${fr(o, n)} \\times ${fr(o, n)} = ${fr(o * o, n * n)}$. Do not add them.`,
    };
  },
);
q(
  '112:12-3-0a',
  4,
  [
    [0.7, 0.42],
    [0.2, 0.1],
    [0.8, 0.2],
    [0.4, 0.28],
  ],
  ([a, p]) => {
    const b = R(p / a),
      x = R((1 - a) * (1 - b));
    return {
      s: `Karim and Salma each have a bag of red and blue counters. Each takes one counter at random from their own bag. The probability that Karim's is red is $${a}$. The probability that both are red is $${p}$.\n\nWork out the probability that both are blue.`,
      a: x,
      k: { allow_fraction: true },
      f: {
        kind: 'tree',
        tree: {
          form: 'outcomes',
          heads: ['Karim', 'Salma'],
          branches: [
            {
              text: 'Red',
              chance: String(a),
              next: [
                { text: 'Red', chance: 'p' },
                { text: 'Blue', chance: 'q' },
              ],
            },
            {
              text: 'Blue',
              chance: 'r',
              next: [
                { text: 'Red', chance: 'p' },
                { text: 'Blue', chance: 'q' },
              ],
            },
          ],
        },
      },
      c: { by_eye: `p = ${p}/${a} = ${b}, (1-${a})*(1-${b}) = ${x}` },
      sol: `Along the branches you multiply: $${a} \\times p = ${p}$, so $p = ${p} \\div ${a} = ${b}$.\n\nThen Salma's blue is $1 - ${b} = ${R(1 - b)}$ and Karim's blue is $1 - ${a} = ${R(1 - a)}$.\n\nBoth blue: $${R(1 - a)} \\times ${R(1 - b)} = ${x}$. It is not $1 - ${p}$, because one red and one blue is possible too.`,
    };
  },
);
q(
  '112:12-3-0a',
  2,
  [
    [0.55, 0.15, 0.3, 0.25],
    [0.4, 0.2, 0.6, 0.1],
    [0.5, 0.3, 0.2, 0.4],
    [0.2, 0.3, 0.7, 0.1],
  ],
  ([a, b, c, d]) => ({
    s: `Two friends each play a game. Each can win, draw or lose, and the games are independent. Omar wins with probability $${a}$ and draws with probability $${b}$. Hana wins with probability $${c}$ and draws with probability $${d}$.\n\nWork out the probability that both lose.`,
    a: R(R(1 - a - b) * R(1 - c - d)),
    k: { allow_fraction: true },
    sol: `Find the probability of losing for each one.\n\nOmar: $1 - ${a} - ${b} = ${R(1 - a - b)}$. Hana: $1 - ${c} - ${d} = ${R(1 - c - d)}$.\n\nThe games are independent, so multiply: $${R(1 - a - b)} \\times ${R(1 - c - d)} = ${R(R(1 - a - b) * R(1 - c - d))}$.`,
  }),
);
q(
  '112:12-4-0a',
  2,
  [
    [0.26, 0.38, 500],
    [0.24, 0.31, 200],
    [0.12, 0.38, 700],
    [0.35, 0.15, 400],
  ],
  ([a, b, n]) => ({
    s: `Laila writes down the colours of the cars that pass. The relative frequency of blue cars is $${a}$ and of grey cars $${b}$. The next day $${n}$ cars pass.\n\nHow many of these does she expect to be blue or grey?`,
    a: R((a + b) * n),
    k: { units: ['cars'] },
    sol: `Add the two relative frequencies: $${a} + ${b} = ${R(a + b)}$.\n\nExpected number $=$ probability $\\times$ number of cars: $${R(a + b)} \\times ${n} = ${R((a + b) * n)}$.`,
  }),
);
q(
  '112:12-4-0a',
  1,
  [
    [3, 7, 840],
    [3, 8, 400],
    [5, 6, 300],
    [4, 9, 450],
  ],
  ([a, b, n]) => ({
    s: `The probability that a spinner lands on red is $${fr(a, b)}$. It is spun $${n}$ times.\n\nHow many times do you expect it to land on red?`,
    a: (n / b) * a,
    k: { units: ['times'] },
    sol: `Multiply the probability by the number of spins.\n\n$${fr(a, b)} \\times ${n} = ${n} \\div ${b} \\times ${a} = ${(n / b) * a}$.`,
  }),
);

// 15 Interpreting and discussing results
const back = (l, r, a, b) => ({
  kind: 'stem',
  title: 'Test marks',
  stems: [3, 4, 5, 6],
  left: l,
  right: r,
  left_name: a,
  right_name: b,
  key: { stem: 3, leaf: r[0][0], means: `3${r[0][0]} marks` },
  left_key: { stem: 3, leaf: l[0][0], means: `3${l[0][0]} marks` },
});
const vals = (r) => r.flatMap((x, i) => x.map((y) => (3 + i) * 10 + y));
const SETS = [
  [
    [
      [2, 7],
      [1, 4, 6, 8],
      [0, 5, 9],
      [3, 7],
    ],
    [
      [5, 8, 9],
      [0, 2, 6],
      [4, 4, 7],
      [1, 6],
    ],
  ],
  [
    [
      [4, 9],
      [0, 3, 5],
      [2, 2, 6, 8],
      [1, 5],
    ],
    [
      [1, 6],
      [3, 7, 7, 9],
      [0, 4, 8],
      [2, 4],
    ],
  ],
  [
    [
      [1, 5, 8],
      [2, 6, 6],
      [3, 7, 9],
      [0, 4],
    ],
    [
      [3, 7],
      [1, 5, 8],
      [2, 2, 6, 9],
      [5, 8],
    ],
  ],
  [
    [
      [6, 8],
      [0, 1, 5, 9],
      [3, 4, 7],
      [2, 6],
    ],
    [
      [2, 4, 9],
      [3, 6, 8],
      [1, 5, 5],
      [0, 7],
    ],
  ],
];
q('115:15-3-0a', 2, SETS, ([l, r]) => {
  const m = (v) => v[(v.length - 1) / 2],
    [x, y] = [m(vals(l)), m(vals(r))];
  return {
    s: `The back-to-back stem-and-leaf diagram shows the marks of class A and class B in a test.\n\nWork out the difference between the two median marks.`,
    a: Math.abs(x - y),
    k: { units: ['marks'] },
    f: back(l, r, 'Class A', 'Class B'),
    c: { by_eye: `medians ${x} and ${y}, difference ${Math.abs(x - y)}` },
    reads: true,
    sol: `Each class has $${vals(l).length}$ marks, so the median is the $6$th mark, counted from the smallest.\n\nClass A: $${x}$. Class B: $${y}$. In class A the leaves start beside the stem and go to the left.\n\nThe difference is $${Math.abs(x - y)}$.`,
  };
});
q('115:15-3-0a', 1, SETS, ([l, r]) => {
  const v = vals(l),
    a = v[v.length - 1] - v[0];
  return {
    s: `The back-to-back stem-and-leaf diagram shows the marks of two groups in a test.\n\nWork out the range of the marks for group P.`,
    a,
    k: { units: ['marks'] },
    f: back(l, r, 'Group P', 'Group Q'),
    c: { by_eye: `${v[v.length - 1]} - ${v[0]} = ${a}` },
    reads: true,
    sol: `Group P is on the left. Its leaves are read from the stem outwards.\n\nHighest: $${v[v.length - 1]}$. Lowest: $${v[0]}$. The range is $${v[v.length - 1]} - ${v[0]} = ${a}$.`,
  };
});
const G = [
  [[30, 35, 40, 45, 50, 55], [6, 13, 11, 14, 9], 'Mass, m (kg)', 'm', 'kg', 'boxes'],
  [[15, 25, 35, 45, 55], [27, 16, 22, 13], 'Age, a (years)', 'a', 'years', 'runners'],
  [[42, 46, 50, 54, 58], [8, 16, 15, 11], 'Mass, m (g)', 'm', 'g', 'eggs'],
  [[0, 4, 8, 12, 16, 20], [5, 9, 14, 8, 4], 'Time, t (minutes)', 't', 'minutes', 'students'],
];
const gt = ([e, f, h, v]) => ({
  kind: 'table',
  rows: [[h, 'Frequency'], ...f.map((x, i) => [`${e[i]} ≤ ${v} < ${e[i + 1]}`, String(x)])],
});
q('115:15-4-0a', 3, G, (g) => {
  const [e, f, , , u, w] = g,
    mid = f.map((_, i) => (e[i] + e[i + 1]) / 2),
    S = sum(f.map((x, i) => x * mid[i])),
    N = sum(f),
    a = S / N;
  return {
    s: `The table shows information about $${N}$ ${w}.\n\nWork out an estimate of the mean. Give your answer correct to $1$ decimal place.`,
    a,
    k: { decimal_places: 1, units: [u] },
    calc: true,
    f: gt(g),
    c: { measure: 'grouped_mean' },
    sol: `Use the middle of each class: $${mid.join(', ')}$.\n\nMultiply each by its frequency and add: $${S}$.\n\nDivide by the total frequency: $${S} \\div ${N} ${long(a, 3)}$${R(a) === Number(a.toFixed(1)) ? '' : `, which is $${a.toFixed(1)}$`} ${u}. Divide by $${N}$, not by the number of classes.`,
  };
});
q('115:15-4-0a', 1, G, (g) => {
  const [e, f, , v] = g,
    N = sum(f),
    pos = N / 2;
  let c = 0,
    i = 0;
  while (c + f[i] < pos) {
    c += f[i];
    i += 1;
  }
  const T = (j) => `$${e[j]} \\le ${v} < ${e[j + 1]}$`;
  const o = f
    .map((_, j) => j)
    .filter((j) => j !== i)
    .slice(0, 3);
  return {
    s: `The table shows information about $${N}$ ${g[5]}.\n\nWhich class contains the median?`,
    m: [i, ...o].map(T),
    f: gt(g),
    c: { by_eye: `half of ${N} is ${pos}; before the class ${c}, with it ${c + f[i]}` },
    reads: true,
    sol: `The median is in the middle of the $${N}$ values, at about position $${pos}$.\n\nAdd the frequencies from the top until you reach it: there are $${c}$ values before ${T(i)} and $${c + f[i]}$ up to its end. The class with the highest frequency is the modal class, which may be another one.`,
  };
});
q(
  '115:15-1-0a',
  2,
  [
    [
      [60, 70, 80, 90, 100, 110],
      [6, 9, 4, 3, 5],
    ],
    [
      [20, 21, 22, 23, 24, 25],
      [5, 12, 9, 10, 2],
    ],
    [
      [0, 10, 20, 30, 40, 50],
      [4, 7, 12, 6, 3],
    ],
    [
      [4, 8, 12, 16, 20, 24],
      [8, 7, 3, 2, 5],
    ],
  ],
  ([e, f]) => {
    const w = e[1] - e[0],
      n = f[0] + f[1];
    return {
      s: `The frequency polygon shows the lengths of some ribbons. The first class is from $${e[0]}$ cm to $${e[1]}$ cm, and all the classes are $${w}$ cm wide.\n\nHow many ribbons are shorter than $${e[2]}$ cm?`,
      a: n,
      k: { units: ['ribbons'] },
      f: {
        kind: 'frequency',
        title: 'Lengths of ribbons',
        x: { min: Math.max(0, e[0] - w), max: e[5] + w, step: w, label: 'Length (cm)' },
        y: { min: 0, max: 14, step: 1, label: 'Frequency' },
        edges: e,
        polygons: [{ values: f }],
      },
      c: { by_eye: `${f[0]} + ${f[1]} = ${n}` },
      sol: `Each point stands over the middle of its class, and its height is the frequency.\n\nThe classes below $${e[2]}$ cm are the first two: $${f[0]} + ${f[1]} = ${n}$ ribbons.`,
    };
  },
);
q(
  '115:15-2-0a',
  1,
  [
    [
      'negative',
      [
        [1, 90],
        [2, 84],
        [3, 78],
        [4, 66],
        [5, 60],
        [6, 51],
        [7, 44],
        [8, 30],
      ],
      'Used phones',
      'Age (years)',
      'Price (dollars)',
    ],
    [
      'positive',
      [
        [1, 12],
        [2, 20],
        [3, 31],
        [4, 38],
        [5, 52],
        [6, 58],
        [7, 71],
        [8, 80],
      ],
      'Practice and scores',
      'Practice (hours)',
      'Score',
    ],
    [
      'negative',
      [
        [1, 85],
        [2, 80],
        [3, 69],
        [4, 63],
        [5, 50],
        [6, 45],
        [7, 32],
        [8, 25],
      ],
      'A candle',
      'Time (hours)',
      'Height (mm)',
    ],
    [
      'positive',
      [
        [1, 18],
        [2, 22],
        [3, 34],
        [4, 45],
        [5, 49],
        [6, 62],
        [7, 70],
        [8, 84],
      ],
      'Plants',
      'Weeks',
      'Height (cm)',
    ],
  ],
  ([g, p, t, x, y]) => ({
    s: 'The scatter graph shows two sets of data.\n\nWhich type of correlation does it show?',
    m: [
      `Strong ${g}`,
      `Weak ${g}`,
      `Strong ${g === 'positive' ? 'negative' : 'positive'}`,
      'No correlation',
    ],
    f: {
      kind: 'scatter',
      title: t,
      x: { min: 0, max: 9, step: 1, label: x },
      y: { min: 0, max: 100, step: 10, label: y },
      points: p,
    },
    c: { measure: 'correlation', sign: g, at_least: 0.9 },
    sol: `As one quantity goes up, look at what the other one does: here it goes ${g === 'positive' ? 'up' : 'down'}. That gives the sign.\n\nThe points lie close to a straight line, so the correlation is strong.`,
  }),
);
