// Topics of the learner's books of Levels 8 and 9 that the quizzes did not ask about
// (docs/adr/0190). Every kind has four sets for the quiz here; the chapter exams have four others,
// in ../../chapter-exams/sets/book-topics.mjs.
import { R, sq } from '../../exam-bank/lib.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const mix = (w, n, d) => r`${w}\frac{${n}}{${d}}`;
const cubes = (heights) => ({ kind: 'solid', solid: { form: 'cubes', heights, paper: true } });
const circle = (radius) => ({
  kind: 'shape',
  unit: 'cm',
  parts: [{ shape: 'circle', at: [radius, radius], radius }],
  round: [{ part: 0, show: 'radius' }],
});

// Level 8.
lesson('2:2-1-0a');
mc(1, [
  [
    'Which expression is linear?',
    ['$6x - 5$', '$x^2 + 3$', '$2x^3$', r`$\dfrac{5}{x}$`],
    'Look at the letter: in a linear expression it has no power, and it is not at the bottom of a fraction.',
  ],
  [
    'Which expression is not linear?',
    ['$n^2 - 1$', '$6n + 5$', r`$\dfrac{n}{4}$`, '$9 - n$'],
    r`Look for a power of the letter. $\dfrac{n}{4}$ is a quarter of $n$, so it has no power.`,
  ],
  [
    'Which word describes the expression $3y + 8$?',
    ['Linear', 'Squared', 'Cubed', 'An equation'],
    'Ask two questions: is there an equals sign, and does the letter have a power? Here both answers are no.',
  ],
  [
    'Sara wants a linear expression. Which one can she take?',
    ['$5 - 2k$', '$k^2$', '$3k^3 + 1$', r`$k \times k + 4$`],
    r`The letter must stand alone, with no power. Remember that $k \times k$ is $k^2$.`,
  ],
]);
mc(1, [
  [
    'In the expression $9y - 4$, what is $9$ called?',
    ['The coefficient of $y$', 'The constant', 'The variable', 'The equation'],
    'Find the number that multiplies the letter: it stands in front of it. The number that stands alone is the constant.',
  ],
  [
    'In the expression $2k + 15$, what is $15$ called?',
    ['The constant', 'The coefficient of $k$', 'The variable', 'The unknown'],
    'Ask if the number multiplies the letter. This one stands alone, and its value never changes.',
  ],
  [
    'In the expression $7w + 3$, what is $w$ called?',
    ['The variable', 'The constant', 'The coefficient', 'The equation'],
    'A letter can stand for different numbers. The numbers in the expression stay the same.',
  ],
  [
    'How many terms are in the expression $4a + 5b + 6$?',
    ['$3$', '$2$', '$4$', '$6$'],
    'The $+$ signs cut the expression into terms. Here they are $4a$, $5b$ and $6$.',
  ],
]);

lesson('3:3-2-0a');
mc(1, [
  [
    'Nour divides $52$ pounds by $7$ pens. Her calculator shows $7.428571$. Which price for one pen has a sensible accuracy?',
    ['$7.43$ pounds', '$7.428571$ pounds', '$7.4286$ pounds', '$10$ pounds'],
    'Money is paid in pounds and piastres, so two decimal places are enough. More digits cannot be paid, and $10$ is too rough.',
  ],
  [
    'A rope of $10$ m is cut into $3$ equal pieces. You measure with a ruler that shows millimetres. Which length is sensible?',
    ['$3.333$ m', '$3.3333333$ m', '$3$ m', '$3.33333$ m'],
    'Think of what the ruler can show: $1$ mm is $0.001$ m, so you can use three decimal places and no more.',
  ],
  [
    'Two lengths are measured as $4.2$ m and $3.7$ m. Their product is $15.54$. Which area has a sensible accuracy?',
    ['$16$ m$^2$', '$15.540$ m$^2$', '$20$ m$^2$', '$15.5400$ m$^2$'],
    'The measurements have two significant figures, so the answer should have about two as well. More figures would say that we know it better than we do.',
  ],
  [
    'The exact number of people at a concert was $41\\,873$. A newspaper wants a number that ends in three zeros and is as close as possible. Which one?',
    ['$42\\,000$', '$41\\,000$', '$40\\,000$', '$41\\,900$'],
    'Round to the nearest thousand: look at the hundreds digit. Here it is $8$.',
  ],
]);

lesson('4:4-1-0a');
mc(1, [
  [
    r`The sign $\neq$ means "is not equal to". Which statement is true?`,
    [r`$0.7 \neq 0.07$`, r`$0.5 \neq 0.50$`, r`$3.20 \neq 3.2$`, r`$1.0 \neq 1$`],
    'Compare place by place. A zero at the end of a decimal changes nothing, but a zero after the point moves the digits.',
  ],
  [
    'Which sign is right? $0.60 \\; \\square \\; 0.6$',
    ['$=$', '$<$', '$>$', r`$\neq$`],
    'Write both numbers with two decimal places and compare them. The zero at the end changes nothing.',
  ],
  [
    'Which two signs are both right? $0.35 \\; \\square \\; 0.4$',
    [r`$<$ and $\neq$`, '$<$ and $=$', r`$>$ and $\neq$`, '$>$ and $=$'],
    'Write $0.4$ as $0.40$. Compare the tenths first: $3$ is less than $4$. Two different numbers are not equal.',
  ],
  [
    'Which statement is false?',
    [r`$2.50 \neq 2.5$`, r`$0.09 \neq 0.9$`, '$1.3 > 1.28$', '$0.4 = 0.400$'],
    r`Test each one. $\neq$ means "is not equal to", so look for a pair that is equal after all.`,
  ],
]);

lesson('5:5-1-0b');
mc(1, [
  [
    'What do we call a line that crosses two or more parallel lines?',
    ['A transversal', 'A perpendicular bisector', 'An alternate line', 'A diagonal'],
    'Think of the line that makes corresponding and alternate angles with the parallel lines.',
  ],
  [
    'How do you measure the distance between two parallel lines?',
    [
      r`Along a line at $90^\circ$ to both`,
      'Along any line that crosses them',
      'Along one of the parallel lines',
      r`Along a line at $45^\circ$ to both`,
    ],
    'The distance is the shortest way from one line to the other. A slanting line is longer.',
  ],
  [
    'Two parallel lines are $6$ cm apart at one place. How far apart are they $20$ cm further along?',
    ['$6$ cm', '$26$ cm', '$14$ cm', 'You cannot know'],
    'Parallel lines never come closer and never move apart, so compare the two places.',
  ],
  [
    'A transversal crosses two parallel lines. How many different sizes of angle can there be at most?',
    ['$2$', '$1$', '$4$', '$8$'],
    r`There are eight angles. Corresponding, alternate and vertically opposite angles are equal, and the others make $180^\circ$ with them.`,
  ],
]);

lesson('7:7-1-0b');
mc(
  1,
  [
    [14, '3', '2', '0.14', '0.23', r`0.\dot{1}\dot{4}`],
    [22, '6', '3', '0.22', '0.37', r`0.\dot{2}`],
    [28, '6', '4', '0.28', '0.47', r`0.\dot{2}\dot{8}`],
    [44, '3', '7', '0.44', '0.73', r`0.\dot{4}`],
  ],
  (m, dot, before, w1, w2, w3) => [
    `How many hours are $${m}$ minutes? Choose the exact answer.`,
    [r`$0.${before}\dot{${dot}}$`, `$${w1}$`, `$${w2}$`, `$${w3}$`],
    r`An hour has $60$ minutes, so divide: $${m} \div 60$.¶Look for the digit that repeats for ever. A decimal that stops is only rounded.`,
  ],
);

lesson('8:8-3-0b');
mc(
  1,
  [
    [
      [3, 1, 1],
      [1, 3, 1],
      [3, 3, 1],
    ],
    [
      [3, 2, 1],
      [2, 1, 3],
      [1, 3, 2],
    ],
    [
      [2, 1, 1],
      [1, 2, 1],
      [2, 2, 1],
    ],
    [
      [3, 3, 1],
      [3, 1, 3],
      [3, 1, 1],
    ],
  ],
  (left, w2, w3) => {
    const say = (h) => h.map((n) => `$${n}$`).join(', ');
    const right = [...left].reverse();
    return [
      `The shape is made from cubes. Its side elevation from the right shows towers of ${say(right)} squares, read from left to right.¶What does its side elevation from the left show, read from left to right?`,
      [say(left), say(right), say(w2), say(w3)],
      'Walk round to the other side. What was on your left is now on your right, so the view is the mirror image: read the towers backwards.',
      {
        f: cubes(left.map((n) => [n])),
        c: { by_eye: `the towers are ${left.join(', ')} from the back to the front` },
      },
    ];
  },
);

lesson('9:9-1-0a');
num(
  2,
  [
    [3, [1, 1, 2], 4],
    [2, [2, 1, 4], 4],
    [5, [1, 3, 4], 3],
    [1, [3, 1, 2], 5],
  ],
  (first, [w, n, d], k) => {
    const step = w + n / d;
    const names = { 3: 'third', 4: 'fourth', 5: 'fifth' };
    return [
      `The first term of a sequence is $${first}$. The rule from term to term is "add $${mix(w, n, d)}$".¶Work out the ${names[k]} term.`,
      R(first + (k - 1) * step),
      r`From the first term to the ${names[k]} there are $${k - 1}$ steps, not $${k}$.¶$${k - 1} \times ${mix(w, n, d)} = ${R((k - 1) * step)}$. Add this to the first term.`,
      { allow_fraction: true },
    ];
  },
);

lesson('10:10-2-0a');
num(
  2,
  [
    [80, 92],
    [250, 205],
    [40, 34],
    [160, 200],
  ],
  (a, b) => [
    `The value of a machine changes from $${a}$ pounds to $${b}$ pounds.¶Work out the multiplier as a decimal.`,
    R(b / a),
    r`The multiplier turns the old value into the new one, so divide the new value by the old one: $${b} \div ${a}$.¶The value goes ${b > a ? 'up, so the multiplier is greater than $1$' : 'down, so the multiplier is less than $1$'}.`,
    { kind: 'multiplier' },
  ],
);

lesson('16:16-5-0c');
mc(1, [
  [
    'Salma sorts $40$ animals in a table with two columns, "can fly" and "cannot fly", and two rows, "has fur" and "has no fur". What is this diagram?',
    ['A Carroll diagram', 'A Venn diagram', 'A scatter graph', 'A frequency diagram'],
    'Look at the form: a table that asks two yes-or-no questions. A Venn diagram has circles that overlap.',
  ],
  [
    'A zoo wants a poster with five quick facts about lions, each with a small picture and a large number. What fits best?',
    ['An infographic', 'A stem-and-leaf diagram', 'A time series graph', 'A Carroll diagram'],
    'Think of the reader: people walk past and look for a few seconds. They need pictures and few numbers.',
  ],
  [
    'A Carroll diagram sorts numbers by "even" or "not even" and by "greater than $10$" or "not greater than $10$". In which cell does $14$ go?',
    [
      'Even, and greater than $10$',
      'Even, and not greater than $10$',
      'Not even, and greater than $10$',
      'Not even, and not greater than $10$',
    ],
    'Answer the two questions one after the other. Each number goes into exactly one cell.',
  ],
  [
    'Why is an infographic not a good choice when you must find the median of $30$ marks?',
    [
      'It shows a few facts, not every value',
      'It can only show colours',
      'It is only for sports',
      'It must have two axes',
    ],
    'For a median you need all the values in order. Ask which of them an infographic shows.',
  ],
]);

// Level 9.
lesson('101:1-1-0a');
mc(1, [
  [
    'Which of these has no answer among the rational and irrational numbers?',
    [r`$\sqrt{-16}$`, r`$\sqrt[3]{-8}$`, r`$-\sqrt{16}$`, r`$\sqrt{0}$`],
    'Ask if a number times itself can give the number under the root. A square is never negative, but a cube can be.',
  ],
  [
    r`What can you say about $\sqrt{-25}$?`,
    ['No number on the number line has this square', 'It is $-5$', 'It is $5$', 'It is irrational'],
    r`Test the answers: $5 \times 5 = 25$ and $-5 \times (-5) = 25$. Look for a number whose square is $-25$.`,
  ],
  [
    'Which of these can you work out?',
    [r`$\sqrt[3]{-64}$`, r`$\sqrt{-64}$`, r`$\sqrt{-1}$`, r`$\sqrt{-100}$`],
    'A negative number times itself is positive. But three negative factors give a negative number, so look for a cube root.',
  ],
  [
    r`Omar writes $\sqrt{-36} = -6$. What is wrong?`,
    [
      r`$-6 \times (-6)$ is $36$, not $-36$`,
      'The answer must be $6$',
      r`$-36$ is not an integer`,
      'The answer must be $-18$',
    ],
    'Check a square root by multiplying the answer by itself. Two minus signs give a plus.',
  ],
]);

lesson('102:2-1-0a');
mc(1, [
  [
    'Hana says: "$n^2$ is always greater than $n$." Which value of $n$ is a counter-example?',
    ['$n = 0.5$', '$n = 2$', '$n = -3$', '$n = 10$'],
    'A counter-example makes the statement false. Work out $n^2$ for each value and compare it with $n$.',
  ],
  [
    'Ali says: "$2x$ is always greater than $x$." Which value of $x$ shows that he is wrong?',
    ['$x = -4$', '$x = 1$', '$x = 0.5$', '$x = 100$'],
    'Work out $2x$ for each value and compare it with $x$. One value that does not fit is enough.',
  ],
  [
    'Mona says: "$x^3$ is never negative." Which value of $x$ is a counter-example?',
    ['$x = -2$', '$x = 0$', '$x = 3$', '$x = 0.1$'],
    'Look for a value whose cube is below zero. Three negative factors give a negative number.',
  ],
  [
    'What is a counter-example?',
    [
      'One case that shows that a statement is false',
      'One case that shows that a statement is always true',
      'A second way to work something out',
      'An example with a negative number',
    ],
    'Think of a statement that says "always". Ask how many cases you need to break it.',
  ],
]);

lesson('102:2-3-0a');
ex(
  1,
  [
    ['x', 2, 4, 3],
    ['a', 3, 5, 3],
    ['y', 5, 3, 2],
    ['m', 2, 5, 4],
  ],
  (x, c, p, n) => [
    `Simplify $(${c}${x}^{${p}})^{${n}}$.`,
    [`${c ** n}${x}^${p * n}`],
    r`Everything in the bracket gets the power, the number too: $${c}^{${n}} = ${c ** n}$.¶For the letter, a power of a power: multiply the indices, $${p} \times ${n} = ${p * n}$.`,
    { form: 'simplest' },
  ],
);

lesson('102:2-5-0a');
ex(
  2,
  [
    ['y', 3, 4, 1],
    ['a', 3, 5, 2],
    ['n', 7, 2, 3],
    ['x', 4, 9, 1],
  ],
  (x, p, q, c) => {
    const low = `${c === 1 ? '' : c}${x}`;
    return [
      r`Simplify $\dfrac{${p}}{${low}} + \dfrac{${q}}{${low}}$. Write one fraction in its simplest form.`,
      [`${(p + q) / c}/${x}`],
      r`The bottoms are the same, so add only the tops: $${p} + ${q} = ${p + q}$. The bottom stays $${low}$.${c === 1 ? ` Check that nothing cancels: the letter is only at the bottom.` : `¶Then divide the top and the bottom by $${c}$.`}`,
      { form: 'simplest' },
    ];
  },
);

lesson('103:3-4-0a');
num(
  1,
  [
    [900, 100],
    [60, 10],
    [4000, 1000],
    [350, 10],
  ],
  (n, unit) => [
    `The number of people at a match is $${n}$, correct to the nearest $${unit}$.¶What is the greatest number of people that there can be?`,
    n + unit / 2 - 1,
    r`Half of $${unit}$ is $${unit / 2}$, so the upper bound is $${n + unit / 2}$. This number itself rounds up to the next one.¶People are counted in whole numbers, so go $1$ lower.`,
    { units: ['people'] },
  ],
);

lesson('106:6-1-0a');
mc(1, [
  [
    'Before a big survey, Laila tries her questions on $5$ people. What is the main reason?',
    [
      'To find questions that are not clear',
      'To get enough data with little work',
      'To choose the answers that she likes',
      'To draw the final conclusion early',
    ],
    'This is a trial. Ask what you can still change before the real survey, and what five answers can show.',
  ],
  [
    'A prediction says: "Students with heavier school bags walk more slowly." What type of data are the mass of the bag and the walking speed?',
    ['Continuous data', 'Discrete data', 'Categorical data', 'Data in words'],
    'Ask if the data are counted, measured or put into groups with names. A measured value can be any number in a range.',
  ],
  [
    'A prediction says: "Girls have more pets than boys." What type of data is the number of pets?',
    ['Discrete data', 'Continuous data', 'Categorical data', 'Measured data'],
    'Ask if you count or measure. A person cannot have $1.7$ pets.',
  ],
  [
    'In a trial, half of the people do not understand question $3$. What should you do?',
    [
      'Change question $3$ before the real survey',
      'Keep it and use only the other half',
      'Write the missing answers yourself',
      'Ask only people who understand it',
    ],
    'A trial is there to find problems while you can still repair them. Think about what is fair to all people who are asked.',
  ],
]);

lesson('107:7-1-0a');
num(1, [5, 4, 10, 12], (a) => [
  r`A circle has a radius of $${a}$ cm.¶Use $3$ in place of $\pi$ to estimate its area.`,
  3 * a * a,
  r`The area is $\pi r^2$. Square the radius first: $${a} \times ${a} = ${a * a}$.¶Then multiply by $3$. The exact area is a little greater, because $\pi$ is a little more than $3$.`,
  { units: [...sq('cm'), 'cm2', 'square cm', 'sq cm'] },
  { f: circle(a), c: { by_eye: `3 * ${a}^2 = ${3 * a * a}` } },
]);

lesson('108:8-2-0a');
mc(
  1,
  [
    [3, 1, 4],
    [5, 2, 4],
    [2, 3, 5],
    [6, 1, 5],
  ],
  (p, q, k) => [
    r`Which is the best estimate for $${mix(p, 1, 10)} + ${mix(q, 7, 8)} \times ${mix(k, 1, 9)}$?`,
    [p + (q + 1) * k, (p + q + 1) * k, p + q + 1 + k, p + q * k].map((n) => `$${n}$`),
    r`Round each number to the nearest whole number: $${p}$, $${q + 1}$ and $${k}$.¶Then keep the order of operations: multiply first, $${q + 1} \times ${k} = ${(q + 1) * k}$, and add last.`,
  ],
);
lesson('108:8-3-0a');
mc(
  1,
  [
    [
      [2, 7, 8],
      [4, 1, 9],
    ],
    [
      [4, 5, 6],
      [3, 1, 8],
    ],
    [
      [5, 8, 9],
      [2, 1, 7],
    ],
    [
      [3, 6, 7],
      [5, 1, 10],
    ],
  ],
  (a, b) => {
    const [x, y] = [a[0] + 1, b[0]];
    return [
      r`Which is the best estimate for $${mix(...a)} \times ${mix(...b)}$?`,
      [x * y, a[0] * y, x + y, x * (y + 1)].map((n) => `$${n}$`),
      r`Round each mixed number to the nearest whole number. $\frac{${a[1]}}{${a[2]}}$ is more than a half, so the first one goes up to $${x}$. $\frac{${b[1]}}{${b[2]}}$ is less than a half, so the second one goes down to $${y}$.¶Then multiply.`,
    ];
  },
);
lesson('108:8-4-0a');
mc(
  1,
  [
    [
      [7, 8, 9],
      [1, 11, 12],
    ],
    [
      [9, 7, 8],
      [1, 5, 6],
    ],
    [
      [13, 8, 9],
      [1, 9, 10],
    ],
    [
      [5, 9, 10],
      [1, 7, 8],
    ],
  ],
  (a, b) => {
    const x = a[0] + 1;
    return [
      r`Which is the best estimate for $${mix(...a)} \div ${mix(...b)}$?`,
      [x / 2, x * 2, x - 2, a[0]].map((n) => `$${n}$`),
      r`Round both mixed numbers to the nearest whole number. Both fractions are more than a half, so both go up: $${x}$ and $2$.¶Then divide.`,
    ];
  },
);

lesson('109:9-3-0a');
num(
  1,
  [
    [-4, -3],
    [-5, 2],
    [-3, -7],
    [-6, 4],
  ],
  (x, c) => [
    `A mapping diagram shows the function $y = x^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}$. An arrow starts at the input $${x}$.¶Which output does it point to?`,
    x * x + c,
    r`An arrow of a mapping diagram joins an input to its output, so put the input into the function.¶Square first, with the brackets: $(${x})^2 = ${x * x}$. Then ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$.`,
  ],
);

lesson('110:10-4-0a');
num(
  2,
  [
    [12, 4, 32],
    [20, 6, 62],
    [15, 5, 60],
    [30, 8, 54],
  ],
  (a, t, b) => [
    `Water flows into a tank at a steady rate. The graph is a straight line from $(0, ${a})$ to $(${t}, ${b})$, with minutes across and litres up.¶How many litres flow in each minute?`,
    (b - a) / t,
    r`The rate is the gradient: the change up divided by the change across. The tank was not empty at the start, so find the change first.¶$${b} - ${a} = ${b - a}$ litres in $${t}$ minutes.`,
    { units: ['litres', 'l', 'L', 'litres per minute'] },
  ],
);
ex(
  2,
  [
    [30, 5, 100],
    [25, 4, 85],
    [60, 3, 120],
    [35, 6, 107],
  ],
  (a, t, b) => [
    `The cost of hiring a boat is shown by a straight-line graph from $(0, ${a})$ to $(${t}, ${b})$, with hours across and pounds up.¶Write a formula for the cost, $C$ pounds, of $h$ hours. Type only what $C$ is equal to.`,
    [`${(b - a) / t}h+${a}`],
    r`A straight line is the start plus the rate times $h$. The start is the height at $0$ hours: $${a}$.¶The rate is $(${b} - ${a}) \div ${t} = ${(b - a) / t}$ pounds for each hour. Now put both into the formula.`,
    { form: 'formula' },
  ],
);

lesson('112:12-4-0a');
mc(1, [
  [
    'A fair coin is thrown $1000$ times. A graph shows the relative frequency of heads after each throw. What do you expect to see?',
    [
      'It jumps at first and then stays close to $0.5$',
      'It goes up in a straight line to $1000$',
      'It is exactly $0.5$ after every throw',
      'It goes down to $0$',
    ],
    'Think of a few throws first: each one changes the relative frequency a lot. After many throws, one more changes very little.',
  ],
  [
    r`A spinner has $5$ equal parts, and one is red. A dashed line on the graph shows the theoretical probability of red. At which height is it?`,
    ['$0.2$', '$0.5$', '$1$', '$5$'],
    'The theoretical probability does not change with the number of spins. One of five equal parts is red, so write this as a decimal.',
  ],
  [
    'After $800$ throws of a die, the relative frequency of a six is $0.31$. What is the most likely reason?',
    [
      'The die is not fair',
      'There were too few throws',
      'A fair die gives a six about $31$ times in $100$',
      'The next throws must be low',
    ],
    r`Compare with the theoretical probability, $\frac{1}{6} \approx 0.17$. After so many throws of a fair die, the two should be close.`,
  ],
  [
    'Two friends test the same spinner, one with $20$ spins and one with $500$. Whose relative frequency is probably closer to the theoretical probability?',
    [
      'The one with $500$ spins',
      'The one with $20$ spins',
      'They must be the same',
      'The one who spins faster',
    ],
    'Ask how much a few lucky spins can change each result. The more trials there are, the less they count.',
  ],
]);

lesson('115:15-5-0a');
mc(1, [
  [
    'You want to show exactly how many boys and how many girls chose each of four clubs, and every number must be easy to read. What fits best?',
    ['A two-way table', 'A scatter graph', 'A frequency polygon', 'A time series graph'],
    'There are two questions for each student: boy or girl, and which club. Think of rows and columns with exact numbers.',
  ],
  [
    'You ask two groups of people who plays chess, who plays music, and who does both. What shows "both" best?',
    ['A Venn diagram', 'A dual bar chart', 'A stem-and-leaf diagram', 'A frequency polygon'],
    'Some people belong to two sets at the same time. Look for a diagram with a part that is shared.',
  ],
  [
    'You have the heights of $80$ plants from two gardens in equal classes. Which charts compare the two shapes best?',
    [
      'Two frequency polygons on one grid',
      'Two scatter graphs',
      'Two Venn diagrams',
      'Two pictograms',
    ],
    'First ask if the data are counted or measured. Heights are measured and grouped here, and you want to see two shapes together.',
  ],
  [
    'Before you choose a chart to compare two groups, what should you ask first?',
    [
      'What type of data is it, and what do I want to compare?',
      'Which chart did I use last time?',
      'How large should I draw the chart?',
      'Which group has the larger total?',
    ],
    'A chart must fit the data and the question. Habit and size do not change what a chart can show.',
  ],
]);
