// Question types of the papers that the chapter banks do not have yet: chance and data.
import { DEG, R, fr, frac, long, q } from '../lib.mjs';
const pick = (lesson, marks, items) =>
  q(lesson, marks, items, ([s, right, wrong, sol]) => ({ s, m: [right, ...wrong], sol }));

// Chance
q('13:13-1-0a', 1, [[0.45], [0.35], [0.08], [0.62]], ([p]) => ({
  s: `The probability that it rains tomorrow is $${p}$.\n\nWork out the probability that it does not rain tomorrow. Give your answer as a percentage.`,
  a: R(100 - 100 * p),
  k: { units: ['%'], unit_asked: true },
  sol: `The two probabilities add up to $1$: $1 - ${p} = ${R(1 - p)}$.\n\n$${R(1 - p)} \\times 100 = ${R(100 - 100 * p)}$, so it is $${R(100 - 100 * p)}\\%$.`,
}));
q(
  '13:13-1-0b',
  2,
  [
    [21, 13],
    [25, 15],
    [30, 15],
    [17, 12],
  ],
  ([a, b]) => {
    const e = Math.floor(a / 2) + Math.floor(b / 2);
    const x = frac(e, a + b);
    return {
      s: `A box holds red tickets with the numbers $1$ to $${a}$ and yellow tickets with the numbers $1$ to $${b}$. One ticket is picked at random.\n\nWork out the probability that its number is even. Give your answer as a fraction.`,
      a: x.a,
      k: x.k,
      sol: `Even numbers on red tickets: $${Math.floor(a / 2)}$. On yellow tickets: $${Math.floor(b / 2)}$. Together $${e}$.\n\nThere are $${a} + ${b} = ${a + b}$ tickets, so the probability is $${x.text}$. It is not exactly a half, because an odd last number adds one more odd ticket.`,
    };
  },
);
q(
  '13:13-1-0b',
  2,
  [
    [2, 5, 3, 10, 4, 16, 5, 20],
    [3, 4, 7, 10, 5, 8, 9, 15],
    [5, 8, 6, 10, 7, 14, 11, 20],
    [4, 5, 7, 9, 9, 12, 14, 20],
  ],
  (v) => {
    const bags = [0, 1, 2, 3].map((i) => [v[2 * i], v[2 * i + 1]]);
    return {
      ok: bags.slice(1).every(([a, b]) => a / b < bags[0][0] / bags[0][1]),
      s: 'Four bags hold red pens and blue pens. One pen is picked at random from a bag.\n\nWhich bag gives the greatest probability of a red pen?',
      m: bags.map(
        ([a, b]) => `$${a}$ red pens and $${b - a}$ blue ${b - a === 1 ? 'pen' : 'pens'}`,
      ),
      sol: `Compare the fractions of red pens, not the numbers of red pens.\n\n${bags.map(([a, b]) => `$${fr(a, b)} \\approx ${R(Number((a / b).toFixed(3)))}$`).join(', ')}. The first of these is the greatest: $${bags[0][0]}$ red pens out of $${bags[0][1]}$.`,
    };
  },
);
q(
  '13:13-1-0c',
  1,
  [
    [6, 8],
    [4, 7],
    [6, 9],
    [3, 12],
  ],
  ([a, b]) => ({
    s: `One bag holds $${a}$ counters, each with a different number. Another bag holds $${b}$ counters, each with a different letter. Salma picks one counter from each bag.\n\nHow many different outcomes are possible?`,
    a: a * b,
    k: { units: ['outcomes'] },
    sol: `Each of the $${a}$ numbers can go with each of the $${b}$ letters: $${a} \\times ${b} = ${a * b}$. Adding $${a} + ${b}$ counts the counters, not the pairs.`,
  }),
);
q(
  '13:13-1-0c',
  1,
  [
    [2, 3],
    [3, 2],
    [2, 4],
    [3, 3],
  ],
  ([n, t]) => ({
    s: `A spinner can show the digits $${n === 2 ? '1$ and $2' : '1$, $2$ and $3'}$. Omar spins it $${t}$ times and writes the digits in order to make a number with $${t}$ digits.\n\nHow many different numbers can he make?`,
    a: n ** t,
    k: { units: ['numbers'] },
    sol: `Each spin has $${n}$ possible digits, and the same digit can come again.\n\n$${Array(t).fill(n).join(' \\times ')} = ${n ** t}$ different numbers.`,
  }),
);
q(
  '13:13-1-0c',
  2,
  [
    ['2, 2, 5, 5', 6, '2255, 2525, 2552, 5225, 5252, 5522'],
    ['3, 3, 3, 8', 4, '3338, 3383, 3833, 8333'],
    ['5, 5, 7', 3, '557, 575, 755'],
    ['1, 4, 4, 6', 12, ''],
  ],
  ([c, n, l]) => ({
    s: `Hana has these number cards: $${c}$. She puts all the cards in a row to make a number.\n\nHow many different numbers can she make?`,
    a: n,
    k: { units: ['numbers'] },
    sol: l
      ? `Work in order, starting with the smallest number: $${l.split(', ').join(', \\; ')}$.\n\nThat is $${n}$ numbers. Two cards with the same digit can change places without making a new number.`
      : `Work in order. With $1$ first there are $3$: $1446, 1464, 1644$. With $6$ first there are also $3$.\n\nWith $4$ first the cards $1, 4, 6$ are left, and they make $6$ orders.\n\n$3 + 3 + 6 = 12$. The two cards with $4$ can change places without making a new number.`,
  }),
);
q(
  '13:13-1-0c',
  2,
  [
    [4, 5],
    [5, 4],
    [6, 4],
    [4, 3],
  ],
  ([n, t]) => {
    const nums = Array.from({ length: n }, (_, i) => i + 1);
    const hits = t - 1;
    const x = frac(hits, n * n);
    return {
      s: `A fair spinner has the numbers $1$ to $${n}$. It is spun twice and the two numbers are added. The table shows the possible totals.\n\nWork out the probability that the total is $${t}$. Give your answer as a fraction.`,
      a: x.a,
      k: x.k,
      f: {
        kind: 'table',
        heads: 'both',
        rows: [
          [null, ...nums.map(String)],
          ...nums.map((r) => [`${r}`, ...nums.map((c) => `${r + c}`)]),
        ],
      },
      c: { measure: 'share_of_cells', value: `${t}` },
      sol: `The table has $${n} \\times ${n} = ${n * n}$ equally likely totals.\n\nThe total $${t}$ is there $${hits}$ times, so the probability is $${fr(hits, n * n)}${x.text === fr(hits, n * n) ? '' : ` = ${x.text}`}$. The totals themselves are not equally likely.`,
    };
  },
);
q(
  '13:13-2-0a',
  1,
  [
    [0.28, 0.23, 0.19, 0.33],
    [0.24, 0.28, 0.36, 0.21],
    [0.31, 0.26, 0.22, 0.12],
    [0.41, 0.2, 0.27, 0.23],
  ],
  (p) => {
    const far = p.map((x) => Math.abs(x - 0.25));
    const i = far.indexOf(Math.max(...far));
    return {
      s: `Four spinners each have $4$ equal sections. Each spinner is spun $200$ times. The experimental probabilities of the number $4$ are:\n\nSpinner A: $${p[0]}$, spinner B: $${p[1]}$, spinner C: $${p[2]}$, spinner D: $${p[3]}$.\n\nWhich spinner is most likely to be unfair?`,
      m: ['A', 'B', 'C', 'D'].map((_, k, l) => `Spinner ${l[(i + k) % 4]}`),
      sol: `For a fair spinner the probability of $4$ is $\\frac{1}{4} = 0.25$.\n\nSpinner ${'ABCD'[i]} is furthest from this: $${p[i]}$ is $${R(far[i])}$ away. A small difference is normal in an experiment.`,
    };
  },
);
q(
  '112:12-1-0a',
  3,
  [
    [0.08, 0.05, 0.09, 0.03],
    [0.07, 0.06, 0.08, 0.05],
    [0.12, 0.03, 0.14, 0.05],
    [0.05, 0.08, 0.11, 0.03],
  ],
  ([a, i, o, u]) => {
    const v = R(a + 3 * i + o + u);
    return {
      s: `A letter is picked at random from a book. The probability of $A$ is $${a}$, of $I$ is $${i}$, of $O$ is $${o}$ and of $U$ is $${u}$. The letter $E$ is twice as likely as the letter $I$.\n\n$A$, $E$, $I$, $O$ and $U$ are the vowels. Work out the probability that the letter is not a vowel.`,
      a: R(1 - v),
      k: { allow_fraction: true },
      sol: `$E$: $2 \\times ${i} = ${R(2 * i)}$.\n\nAll vowels: $${a} + ${R(2 * i)} + ${i} + ${o} + ${u} = ${v}$.\n\nNot a vowel: $1 - ${v} = ${R(1 - v)}$.`,
    };
  },
);
q(
  '112:12-3-0a',
  2,
  [
    [0.8, 0.56],
    [0.5, 0.35],
    [0.8, 0.48],
    [0.4, 0.2],
  ],
  ([a, b]) => ({
    s: `Dina takes one sweet at random from each of two bags. The probability that the first sweet is red is $${a}$. The probability that both sweets are red is $${b}$.\n\nWork out the probability that the second sweet is red.`,
    a: R(b / a),
    k: { allow_fraction: true },
    sol: `The bags are independent, so the two probabilities are multiplied: $${a} \\times p = ${b}$.\n\n$p = ${b} \\div ${a} = ${R(b / a)}$. Subtracting $${a}$ and $${b}$ does not undo a multiplication.`,
  }),
);
q(
  '112:12-3-0a',
  2,
  [
    [7, 3, 6, 4],
    [6, 3, 6, 4],
    [8, 2, 6, 5],
    [4, 1, 5, 2],
  ],
  ([n, lo, hi, k]) => {
    const m = hi - lo + 1;
    const x = frac((n - k) * (hi - k), n * m);
    return {
      s: `Farida has white cards with the numbers $1$ to $${n}$ and grey cards with the numbers $${lo}$ to $${hi}$. She picks one white card and one grey card at random.\n\nWork out the probability that both numbers are greater than $${k}$. Give your answer as a fraction.`,
      a: x.a,
      k: x.k,
      sol: `White: $${n - k}$ of the $${n}$ cards, so $${fr(n - k, n)}$. Grey: $${hi - k}$ of the $${m}$ cards, so $${fr(hi - k, m)}$.\n\nMultiply: $${fr(n - k, n)} \\times ${fr(hi - k, m)} = ${x.text}$. The number $${k}$ itself is not greater than $${k}$.`,
    };
  },
);

// Collecting data
pick('6:6-1-0a', 1, [
  [
    'Omar wants to know his heart rate after exercise. He can count the beats with two fingers on his wrist, or use a digital monitor.\n\nWhy may the monitor be better?',
    'He may count the beats wrongly',
    [
      'The monitor makes his heart beat faster',
      'Counting gives data in words',
      'The monitor needs no measurement',
    ],
    'A person can miss a beat or count one twice, so the count may not be accurate. Both ways give a number of beats, so both give data in numbers.',
  ],
  [
    'Laila measures how long a ball takes to fall. She can use a clock on the wall or a digital timer that shows hundredths of a second.\n\nWhy is the timer better?',
    'The time is very short, so she needs an accurate reading',
    [
      'The ball falls faster with a timer',
      'A clock does not measure time',
      'The timer gives a larger number',
    ],
    'A fall takes about a second or less. A clock that shows only whole seconds is not accurate enough.',
  ],
  [
    'Sherif wants to know how tall the plants in a garden are. He can guess each height or use a tape measure.\n\nWhy is the tape measure better?',
    'His guesses may be wrong by different amounts',
    [
      'Guessing takes longer',
      'A guess is not a number',
      'The tape measure makes the sample larger',
    ],
    'Guesses are not accurate, and some are too large while others are too small. The number of plants in the sample is the same in both ways.',
  ],
  [
    'Mona counts the cars on a busy road. She can count them by eye or make a video and count later.\n\nWhy may the video be better?',
    'She can stop it and check her count',
    ['More cars will pass', 'A video gives data in words', 'She does not have to count'],
    'On a busy road it is easy to miss a car. With a video she can stop and count again. The number of cars is the same.',
  ],
]);
pick('6:6-2-0d', 1, [
  [
    'Nour asks the first $50$ students who come into school. What is one advantage of this method?',
    'It is quick and easy',
    [
      'Every student has the same chance',
      'It includes students who come late',
      'It gives a larger sample than any other method',
    ],
    'She only has to stand at the door, so it is quick. Students who come later have no chance, so it is not random.',
  ],
  [
    'Ali puts the names of all the students in a box and takes out $30$ without looking. What is one advantage of this method?',
    'Every student has the same chance',
    [
      'It needs no list of names',
      'He can choose his friends',
      'It always has equal numbers of boys and girls',
    ],
    'Every name can come out with the same chance, so the sample is random. He needs all the names first, and the numbers of boys and girls can differ.',
  ],
  [
    'Hana asks only the students of her own class about the school canteen. What is one problem with this method?',
    'Other classes may have different opinions',
    ['It takes too long', 'Her class is the whole school', 'The answers are not data'],
    'Students of one class are about the same age and may like the same things. The sample does not stand for the whole school.',
  ],
  [
    'Samir stands outside a gym and asks people how often they exercise. What is one problem with this method?',
    'People at a gym exercise more than most people',
    ['The question has no answer', 'He asks too many people', 'The answers are all words'],
    'The place makes the sample biased: people who never exercise are not there. Asking more people at the same place does not help.',
  ],
]);
pick('106:6-1-0a', 1, [
  [
    'Yara predicts: "Older students sleep less than younger students."\n\nWhich data should she collect to test this?',
    'The age and the hours of sleep of each student',
    [
      'Only the hours of sleep of each student',
      'Only the ages of the students',
      'The age and the height of each student',
    ],
    'The prediction joins two things, age and sleep, so she needs both for each student. With sleep alone she cannot see who is older.',
  ],
  [
    'Karim predicts: "Taller people have longer feet."\n\nWhich data should he collect to test this?',
    'The height and the foot length of each person',
    [
      'The mean height of the group',
      'Only the foot length of each person',
      'The foot length and the age of each person',
    ],
    'The prediction joins height and foot length, so he needs both for each person. A mean of the group does not show how the two go together.',
  ],
  [
    'Mariam predicts: "More people visit the park on warm days."\n\nWhich data should she collect to test this?',
    'The temperature and the number of visitors on each day',
    [
      'Only the number of visitors on each day',
      'The number of visitors on the warmest day',
      'The temperature on each day',
    ],
    'She needs both quantities for many days, warm and cool. One warm day alone gives nothing to compare with.',
  ],
  [
    'Omar predicts: "Boys and girls spend the same time on homework."\n\nWhich data should he collect to test this?',
    'The homework time of a sample of boys and a sample of girls',
    [
      'The homework time of a sample of boys only',
      'The number of boys and girls in the school',
      'The favourite subject of each student',
    ],
    'He compares two groups, so he needs the homework time of both. The number of students does not tell how long they work.',
  ],
]);
pick('6:6-1-0d', 1, [
  [
    'A table groups the heights of plants, $h$ cm, in the classes $h < 5$, $5 < h < 15$, $15 < h < 25$ and $h > 25$.\n\nWhat is wrong with the classes?',
    'A plant of exactly $15$ cm has no class',
    [
      'A plant of $10$ cm is in two classes',
      'There are too many classes',
      'A plant of $30$ cm has no class',
    ],
    'The classes leave out $5$, $15$ and $25$ exactly. With $5 \\le h < 15$ and $15 \\le h < 25$ every height has one class.',
  ],
  [
    'A table groups masses, $m$ kg, in the classes $0 \\le m \\le 5$, $5 \\le m \\le 10$ and $10 \\le m \\le 15$.\n\nWhat is wrong with the classes?',
    'A mass of exactly $5$ kg is in two classes',
    [
      'A mass of $7$ kg has no class',
      'The classes are not equally wide',
      'A mass of $12$ kg is in two classes',
    ],
    '$5$ belongs to the first and to the second class. With $0 \\le m < 5$ and $5 \\le m < 10$ every mass has one class.',
  ],
  [
    'The points in a game go from $33$ to $68$. A table groups them in the classes $0$ to $24$, $25$ to $49$, $50$ to $74$ and $75$ to $99$.\n\nWhy are the classes not a good choice?',
    'Two classes are empty, so the table shows little',
    [
      'A player with $49$ points is in two classes',
      'The classes are not equally wide',
      'A player with $60$ points has no class',
    ],
    'All the players are in only two classes. Smaller classes, such as $30$ to $39$ and $40$ to $49$, show how the points are spread.',
  ],
  [
    'A table groups times, $t$ minutes, in the classes $0 \\le t < 10$, $10 \\le t < 20$ and $25 \\le t < 35$.\n\nWhat is wrong with the classes?',
    'A time of $22$ minutes has no class',
    [
      'A time of $10$ minutes is in two classes',
      'A time of $30$ minutes has no class',
      'The first class is too wide',
    ],
    'There is a gap between $20$ and $25$. Every possible time must have exactly one class.',
  ],
]);

// Charts and averages
q(
  '16:16-1-0a',
  2,
  [
    [62, 28, 50, 20],
    [70, 25, 50, 55],
    [36, 24, 48, 12],
    [90, 40, 45, 25],
  ],
  ([a, b, c, d]) => {
    const t = a + b + c + d;
    return {
      s: 'The table shows how many people liked a film and how many did not.\n\nWhat percentage of all the people did not like the film?',
      a: R(((b + d) / t) * 100),
      k: { units: ['%'] },
      f: {
        kind: 'table',
        heads: 'both',
        rows: [
          [null, 'Liked it', 'Did not like it'],
          ['Adults', `${a}`, `${b}`],
          ['Children', `${c}`, `${d}`],
        ],
      },
      c: { by_eye: `(${b} + ${d}) / ${t} = ${R(((b + d) / t) * 100)}%` },
      sol: `Did not like it: $${b} + ${d} = ${b + d}$. All the people: $${a} + ${b} + ${c} + ${d} = ${t}$.\n\n$${fr(b + d, t)} = ${R(((b + d) / t) * 100)}\\%$. Divide by all the people, not by the people who liked it.`,
    };
  },
);
q(
  '16:16-1-0a',
  2,
  [
    [
      [5, 11, 9],
      [8, 13, 7],
    ],
    [
      [9, 6, 12],
      [5, 14, 10],
    ],
    [
      [7, 11, 5],
      [13, 8, 10],
    ],
    [
      [10, 4, 15],
      [8, 12, 6],
    ],
  ],
  ([g, b]) => {
    const names = ['Basketball', 'Football', 'Tennis'];
    const t = [...g, ...b].reduce((x, y) => x + y);
    const top = Math.max(...g.map((x, i) => x + b[i]));
    return {
      s: 'The chart shows the favourite sports of a group of boys and girls.\n\nHow many students are in the group?',
      a: t,
      k: { units: ['students'] },
      f: {
        kind: 'bars',
        form: 'dual',
        title: 'Favourite sports',
        categories: names,
        y: {
          min: 0,
          max: Math.max(...g, ...b) > 14 ? 16 : 14,
          step: 1,
          label: 'Number of students',
        },
        series: [
          { name: 'Girls', values: g },
          { name: 'Boys', values: b },
        ],
      },
      c: { measure: 'total' },
      ok: top > 0,
      sol: `Read all six bars and add them.\n\nGirls: $${g.join(' + ')} = ${g.reduce((x, y) => x + y)}$. Boys: $${b.join(' + ')} = ${b.reduce((x, y) => x + y)}$. Together: $${t}$.`,
    };
  },
);
const YEARS = ['2019', '2020', '2021', '2022', '2023', '2024'];
q(
  '16:16-2-0a',
  1,
  [
    [[45, 40, 40, 35, 30, 25], [10, 15, 25, 30, 40, 45], 2],
    [[20, 25, 35, 30, 40, 50], [15, 15, 10, 20, 15, 10], 4],
    [[50, 45, 35, 25, 30, 20], [5, 10, 15, 20, 20, 35], 1],
    [[15, 20, 20, 30, 35, 45], [40, 35, 45, 40, 50, 50], 2],
  ],
  ([a, b, i]) => ({
    s: `The graph shows how many students took two courses.\n\nHow many thousand more students took ${a[i] > b[i] ? 'Art than Coding' : 'Coding than Art'} in $${YEARS[i]}$?`,
    a: Math.abs(a[i] - b[i]),
    k: { units: ['thousand', 'thousand students'], comparatives: ['more'] },
    f: {
      kind: 'line',
      title: 'Students of two courses',
      times: YEARS,
      time_label: 'Year',
      y: { min: 0, max: 55, step: 5, label: 'Students (thousands)' },
      series: [
        { name: 'Art', values: a },
        { name: 'Coding', values: b },
      ],
    },
    c: { measure: 'difference', at: YEARS[i] },
    reads: true,
    sol: `Read both lines above $${YEARS[i]}$: Art $${a[i]}$ thousand and Coding $${b[i]}$ thousand.\n\n$${Math.max(a[i], b[i])} - ${Math.min(a[i], b[i])} = ${Math.abs(a[i] - b[i])}$ thousand.`,
  }),
);
q(
  '16:16-2-0a',
  1,
  [
    [[140, 180, 190, 220, 310, 180], 3],
    [[250, 230, 300, 290, 260, 270], 1],
    [[90, 170, 200, 210, 160, 150], 0],
    [[200, 190, 180, 270, 300, 280], 2],
  ],
  ([v, i]) => {
    const m = ['April', 'May', 'June', 'July', 'August', 'September'];
    const rises = v.slice(1).map((x, k) => x - v[k]);
    const others = [0, 1, 2, 3, 4].filter((k) => k !== i).slice(0, 3);
    return {
      ok: rises.every((r, k) => k === i || r < rises[i]),
      s: 'The graph shows the number of visitors to a museum.\n\nBetween which two months did the number go up the most?',
      m: [i, ...others].map((k) => `${m[k]} and ${m[k + 1]}`),
      f: {
        kind: 'line',
        title: 'Museum visitors',
        times: m.map((x) => x.slice(0, 3)),
        time_label: 'Month',
        y: { min: 0, max: 350, step: 50, label: 'Visitors' },
        series: [{ values: v }],
      },
      c: { measure: 'greatest_rise', from: m[i].slice(0, 3) },
      sol: `The number goes up the most where the line is steepest upwards: from ${m[i]} to ${m[i + 1]}, from $${v[i]}$ to $${v[i + 1]}$. The highest point of the graph is not the same thing as the greatest rise.`,
    };
  },
);
const LEAVES = [
  [[[2, 5, 7], [1, 4, 8, 9], [0, 3, 9], [5]], 13],
  [
    [
      [2, 5],
      [1, 4, 4, 8],
      [0, 3, 7],
      [2, 6],
    ],
    14,
  ],
  [[[6, 7, 9], [2, 5, 5], [1, 4, 8, 8], [3]], 11],
  [[[1, 3], [0, 6, 7, 9], [2, 3, 5, 8], [4]], 17],
];
const list = (r) => r.flatMap((x, i) => x.map((y) => (1 + i) * 10 + y));
const marks = (r) => ({
  kind: 'stem',
  title: 'Marks of class A',
  stems: [1, 2, 3, 4],
  right: r,
  key: { stem: 1, leaf: r[0][0], means: `1${r[0][0]} marks` },
});
q('16:16-3-0b', 2, LEAVES, ([r]) => {
  const v = list(r);
  const n = v.length;
  const mid = n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2;
  return {
    s: 'The stem-and-leaf diagram shows the marks of a class in a test.\n\nWork out the median mark.',
    a: mid,
    k: { units: ['marks'] },
    f: marks(r),
    c: { measure: 'median' },
    reads: n % 2 === 1 || undefined,
    sol: `There are $${n}$ marks, already in order.\n\n${n % 2 ? `The middle one is number $${(n + 1) / 2}$: $${mid}$.` : `The two in the middle are $${v[n / 2 - 1]}$ and $${v[n / 2]}$, and halfway between them is $${mid}$.`} Read the stem and the leaf together, not only the leaf.`,
  };
});
q('16:16-3-0a', 2, LEAVES, ([r, low]) => {
  const v = list(r);
  const g = v.at(-1) - v[0];
  return {
    s: `The stem-and-leaf diagram shows the marks of class A in a test. The marks of class B have the same range. The lowest mark in class B is $${low}$.\n\nWork out the highest mark in class B.`,
    a: low + g,
    k: { units: ['marks'] },
    f: marks(r),
    c: { by_eye: `range ${v.at(-1)} - ${v[0]} = ${g}, ${low} + ${g} = ${low + g}` },
    sol: `The range of class A is $${v.at(-1)} - ${v[0]} = ${g}$.\n\nIn class B the highest mark is $${g}$ more than the lowest: $${low} + ${g} = ${low + g}$.`,
  };
});
q(
  '16:16-4-0a',
  2,
  [
    [6, 9, 15],
    [5, 10, 9],
    [10, 14, 12],
    [7, 5, 8],
  ],
  ([a, b, c]) => {
    const t = a + b + c;
    return {
      s: 'The bar chart shows the sizes of the potatoes in a sack. Mazen draws a pie chart of the same data.\n\nWork out the angle of the sector for medium potatoes.',
      a: (b / t) * 360,
      k: { units: DEG },
      f: {
        kind: 'bars',
        title: 'Potatoes in a sack',
        categories: ['Small', 'Medium', 'Large'],
        y: { min: 0, max: 16, step: 1, label: 'Frequency' },
        series: [{ values: [a, b, c] }],
      },
      c: { by_eye: `${b}/${t}*360 = ${(b / t) * 360}` },
      sol: `There are $${a} + ${b} + ${c} = ${t}$ potatoes, so one potato is $360 \\div ${t} = ${360 / t}$ degrees.\n\nMedium: $${b} \\times ${360 / t} = ${(b / t) * 360}$ degrees.`,
    };
  },
);
pick('16:16-6-0b', 1, [
  [
    'The marks of a student are $41, 46, 53, 59, 68, 72$. Which average does not exist for these marks?',
    'The mode',
    ['The mean', 'The median', 'All three exist'],
    'The mode is the value that comes most often, and here every mark comes once. The mean and the median can always be worked out for a list of numbers.',
  ],
  [
    'The pay of five workers is $300, 310, 320, 330$ and $2400$ pounds a day. Which average shows the usual pay best?',
    'The median',
    ['The mean', 'The mode', 'The range'],
    'The one very large number pulls the mean up to more than $700$, which is not usual. The median is $320$. There is no mode, and the range is not an average.',
  ],
  [
    'The favourite colours of a class are red, blue, blue, green, blue and red. Which average can be used?',
    'The mode',
    ['The mean', 'The median', 'The range'],
    'The data are words, so they cannot be added or put in order of size. The mode is the colour that comes most often: blue.',
  ],
  [
    'The masses of five eggs are $58, 60, 61, 63$ and $68$ grams. Which average uses the size of every value?',
    'The mean',
    ['The median', 'The mode', 'The range'],
    'For the mean you add all five values and divide by $5$, so each value counts. The median uses only the middle one. There is no mode here, and the range is not an average.',
  ],
]);
pick('16:16-6-0a', 1, [
  [
    'Two groups throw a ball. Group A has a median of $18$ m and a range of $9$ m. Group B has a median of $22$ m and a range of $6$ m.\n\nWhich statement is correct?',
    'Group B throws further on average and is more consistent',
    [
      'Group B throws further on average and is less consistent',
      'Group A throws further on average and is more consistent',
      'Group A throws further on average and is less consistent',
    ],
    'The larger median is the better average throw: $22 > 18$, so group B. The smaller range means more consistent results: $6 < 9$, so group B again.',
  ],
  [
    'Two groups run a race. Group A has a median of $64$ seconds and a range of $21$ seconds. Group B has a median of $71$ seconds and a range of $27$ seconds.\n\nWhich statement is correct?',
    'Group A is faster on average and more consistent',
    [
      'Group A is faster on average and less consistent',
      'Group B is faster on average and more consistent',
      'Group B is faster on average and less consistent',
    ],
    'In a race a smaller time is faster: $64 < 71$, so group A. The smaller range, $21$, means more consistent times, so group A again.',
  ],
  [
    'Fish from a river have a median length of $7$ cm and a range of $2.7$ cm. Fish from the sea have a median length of $8.4$ cm and a range of $5.8$ cm.\n\nWhich statement is correct?',
    'Sea fish are longer on average and their lengths are more spread out',
    [
      'Sea fish are longer on average and their lengths are less spread out',
      'River fish are longer on average and their lengths are more spread out',
      'River fish are longer on average and their lengths are less spread out',
    ],
    'The median compares the average length: $8.4 > 7$. The range compares the spread: $5.8 > 2.7$. Both are larger for the sea fish.',
  ],
  [
    'Class A has a mean height of $1.40$ m and a range of $0.12$ m. Class B has a mean height of $1.36$ m and a range of $0.18$ m.\n\nWhich statement is correct?',
    'Class A is taller on average and its heights vary less',
    [
      'Class A is taller on average and its heights vary more',
      'Class B is taller on average and its heights vary less',
      'Class B is taller on average and its heights vary more',
    ],
    'The mean compares the average height: $1.40 > 1.36$, so class A. A smaller range means that the heights vary less: $0.12 < 0.18$, so class A again.',
  ],
]);
q(
  '115:15-4-0a',
  1,
  [
    ['Mass, m (g)', 'm', 40, 10, [8, 15, 11, 6]],
    ['Height, h (cm)', 'h', 100, 20, [7, 13, 10, 4]],
    ['Time, t (s)', 't', 20, 5, [6, 9, 17, 11]],
    ['Length, l (m)', 'l', 0, 4, [3, 8, 5, 12]],
  ],
  ([n, l, a, w, v]) => {
    const i = v.indexOf(Math.max(...v));
    const row = (k) => [a + k * w, a + (k + 1) * w];
    return {
      s: 'Which is the modal class in the table?',
      m: [i, ...[0, 1, 2, 3].filter((k) => k !== i)].map(
        (k) => `$${row(k)[0]} \\le ${l} < ${row(k)[1]}$`,
      ),
      f: {
        kind: 'table',
        rows: [
          [n, 'Frequency'],
          ...v.map((x, k) => [`${row(k)[0]} ≤ ${l} < ${row(k)[1]}`, `${x}`]),
        ],
      },
      c: { by_eye: `highest frequency ${v[i]}: ${row(i).join(' to ')}` },
      reads: true,
      sol: `The modal class is the class with the highest frequency: $${v[i]}$. That is $${row(i)[0]} \\le ${l} < ${row(i)[1]}$. The answer is the class, not the frequency.`,
    };
  },
);
q(
  '115:15-4-0a',
  2,
  [
    [60, 64.9],
    [30, 34.6],
    [12, 16.3],
    [50, 54.8],
  ],
  ([a, top]) => ({
    s: `The table shows the times of some runners. The slowest time was $${top}$ seconds.\n\nWhich of these could be the range of the times?`,
    m: [top - a - 0.5, top - a + 0.2, top - a - 1.3, top - a + 1].map(
      (x) => `$${R(Number(x.toFixed(1)))}$ seconds`,
    ),
    f: {
      kind: 'table',
      rows: [
        ['Time, t (seconds)', 'Frequency'],
        ...[4, 9, 15, 11, 6].map((v, i) => [`${a + i} < t ≤ ${a + i + 1}`, `${v}`]),
      ],
    },
    c: {
      by_eye: `fastest between ${a} and ${a + 1}, range between ${R(top - a - 1)} and ${R(top - a)}`,
    },
    sol: `The fastest time is in the first class: more than $${a}$ and at most $${a + 1}$ seconds.\n\nSo the range is at least $${top} - ${a + 1} = ${R(top - a - 1)}$ and less than $${top} - ${a} = ${R(top - a)}$. Only $${R(Number((top - a - 0.5).toFixed(1)))}$ is between them.`,
  }),
);
q(
  '115:15-4-0a',
  4,
  [
    [
      [10, 20, 30, 40, 50],
      [4, 9, 12, 5],
    ],
    [
      [0, 4, 8, 12, 16],
      [6, 11, 8, 5],
    ],
    [
      [20, 30, 40, 50, 60],
      [3, 7, 14, 10],
    ],
    [
      [5, 7, 9, 11, 13],
      [8, 13, 6, 5],
    ],
  ],
  ([e, v]) => {
    const mid = v.map((_, i) => (e[i] + e[i + 1]) / 2);
    const n = v.reduce((x, y) => x + y);
    const t = v.reduce((x, y, i) => x + y * mid[i], 0);
    const w = e[1] - e[0];
    return {
      s: `The frequency polygon shows the masses of some strawberries. The first class starts at $${e[0]}$ g, and all the classes are $${w}$ g wide.\n\nWork out an estimate of the mean mass. Give your answer correct to $1$ decimal place.`,
      a: t / n,
      k: { decimal_places: 1, units: ['g'] },
      calc: true,
      f: {
        kind: 'frequency',
        title: 'Masses of strawberries',
        x: { min: Math.max(0, e[0] - w), max: e[4] + w, step: w / 2, label: 'Mass (g)' },
        y: { min: 0, max: 16, step: 1, label: 'Frequency' },
        edges: e,
        polygons: [{ values: v }],
      },
      c: { by_eye: `${t} / ${n} = ${(t / n).toFixed(1)}` },
      sol: `The points stand above the middle of each class: $${mid.join(', ')}$. Their heights are the frequencies: $${v.join(', ')}$.\n\n$${v.map((x, i) => `${x} \\times ${mid[i]}`).join(' + ')} = ${t}$.\n\nThere are $${n}$ strawberries: $${t} \\div ${n} ${long(t / n, 3)}$, so the estimate is $${(t / n).toFixed(1)}$ g.`,
    };
  },
);

// Graphs from real life
q(
  '11:11-2-0c',
  2,
  [
    [2, 6],
    [1, 4],
    [1, 5],
    [2, 5],
  ],
  ([a, b]) => ({
    s: 'The graph shows the cost of apples and of grapes.\n\nHow much more does $1$ kg of grapes cost than $1$ kg of apples?',
    a: b - a,
    k: { units: ['$', 'dollars'], comparatives: ['more'] },
    f: {
      kind: 'grid',
      square: false,
      title: 'Cost of fruit',
      x: { min: 0, max: 5, step: 1, label: 'Mass (kg)' },
      y: { min: 0, max: 5 * b, step: 5, label: 'Cost (dollars)' },
      paths: [
        {
          points: [
            [0, 0],
            [5, 5 * a],
          ],
          name: 'Apples',
        },
        {
          points: [
            [0, 0],
            [5, 5 * b],
          ],
          name: 'Grapes',
        },
      ],
    },
    c: { by_eye: `${5 * b}/5 - ${5 * a}/5 = ${b - a}` },
    sol: `Choose a point that is easy to read, such as $5$ kg. Grapes cost $${5 * b}$ dollars and apples $${5 * a}$ dollars.\n\nFor $1$ kg: $${5 * b} \\div 5 = ${b}$ and $${5 * a} \\div 5 = ${a}$. The difference is $${b - a}$ dollars.`,
  }),
);
q(
  '11:11-2-0c',
  2,
  [
    [20, 5, 120],
    [18, 10, 90],
    [22, 5, 80],
    [16, 10, 110],
  ],
  ([a, r, t]) => {
    const at120 = a + (r * t) / 50;
    return {
      s: `The graph shows the temperature of the water in a pool for the first $50$ minutes. The temperature goes on rising in the same way.\n\nWork out the temperature after $${t}$ minutes.`,
      a: at120,
      k: { units: ['°C', 'C', 'degrees'] },
      f: {
        kind: 'grid',
        square: false,
        title: 'Water in a pool',
        x: { min: 0, max: 50, step: 10, label: 'Time (minutes)' },
        y: { min: a, max: a + 10, step: 1, label: 'Temperature (°C)' },
        paths: [
          {
            points: [
              [0, a],
              [50, a + r],
            ],
          },
        ],
      },
      c: { by_eye: `${a} + ${r}/50*${t} = ${at120}` },
      sol: `In $50$ minutes the temperature goes up from $${a}$ to $${a + r}$, so in $10$ minutes it goes up by $${r / 5}$.\n\n$${t}$ minutes is $${t / 10}$ times as long: $${a} + ${t / 10} \\times ${r / 5} = ${at120}$ °C. Do not forget the $${a}$ at the start.`,
    };
  },
);
pick('11:11-3-0b', 1, [
  [
    'Which statement is true?',
    'The point $(0, 4)$ is on the line $y = 3x + 4$',
    [
      'The point $(0, 0)$ is on the line $y = 5x + 2$',
      'The line $y = 6x - 1$ crosses the $y$-axis at $(0, 6)$',
      'The line $y = 4x + 8$ crosses the $x$-axis at $(2, 0)$',
    ],
    'For $x = 0$, $y = 3 \\times 0 + 4 = 4$, so $(0, 4)$ is on the line. $y = 6x - 1$ crosses the $y$-axis at $(0, -1)$, and $y = 4x + 8$ crosses the $x$-axis at $(-2, 0)$.',
  ],
  [
    'Which line goes through $(0, 0)$ and has a negative gradient?',
    '$y = -2x$',
    ['$y = 2x$', '$y = -2x + 5$', '$y = 3 - x$'],
    'A line through $(0, 0)$ has no number added at the end. The gradient is the number in front of $x$, and $-2$ is negative.',
  ],
  [
    'Which two lines both have a positive gradient?',
    '$y = x + 8$ and $y = 2x - 3$',
    [
      '$y = 4 - x$ and $y = 2x - 3$',
      '$y = x + 8$ and $y = 7 - 2x$',
      '$y = 4 - x$ and $y = 7 - 2x$',
    ],
    'The gradient is the number in front of $x$: $1$ and $2$ are positive. In $4 - x$ and $7 - 2x$ the gradients are $-1$ and $-2$.',
  ],
  [
    'Which two lines both cross the $y$-axis above $0$?',
    '$y = -x + 3$ and $y = 2 - x$',
    ['$y = x - 3$ and $y = 2 - x$', '$y = -x + 3$ and $y = 2x - 2$', '$y = 5x$ and $y = x + 1$'],
    'The number without $x$ tells where the line crosses the $y$-axis: $3$ and $2$ are above $0$. $y = 5x$ crosses at $0$ itself.',
  ],
]);
pick('16:16-5-0c', 1, [
  [
    'Yara has the number of visitors to a beach in each month of one year. She wants to show how the number changes.\n\nWhich chart is best?',
    'A time series graph',
    ['A pie chart', 'A scatter graph', 'A stem-and-leaf diagram'],
    'A time series graph joins the points in order of time, so it shows a change. A pie chart shows shares of a whole, and a scatter graph needs two quantities for each person or thing.',
  ],
  [
    'Karim has the height and the shoe size of $40$ people. He wants to see if the two go together.\n\nWhich chart is best?',
    'A scatter graph',
    ['A pie chart', 'A time series graph', 'A stem-and-leaf diagram'],
    'A scatter graph shows two quantities for each person, one point for each person. A time series graph needs data from different times.',
  ],
  [
    'Mona has the test marks of $25$ students. She wants to see every mark and find the median.\n\nWhich chart is best?',
    'A stem-and-leaf diagram',
    ['A pie chart', 'A scatter graph', 'A time series graph'],
    'A stem-and-leaf diagram keeps every value and puts them in order, so the median is easy to find. A pie chart shows only shares.',
  ],
  [
    'Omar knows how much of his money he spends on food, books, sport and travel. He wants to show each part of the whole.\n\nWhich chart is best?',
    'A pie chart',
    ['A scatter graph', 'A stem-and-leaf diagram', 'A time series graph'],
    'A pie chart shows how a whole is shared. The other charts do not show parts of a whole.',
  ],
]);
