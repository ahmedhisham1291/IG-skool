// Ideas of the topics of Levels 8 and 9 that a lesson named but no quiz asked about, found when the
// lessons were read again beside our topic list (2 January 2027). Our own words, numbers and pictures.
import { R, fr, gcd } from '../../exam-bank/lib.mjs';
import { DEG_UNITS, around, cross, exterior, parallel } from '../figures.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const deg = { units: DEG_UNITS };
const says = (text) => ({ by_eye: text });
const OPPOSITE = 'Vertically opposite angles are equal';
const LINE = r`Angles on a straight line add up to $180^\circ$`;
const POINT = r`Angles round a point add up to $360^\circ$`;
const CORRESPONDING = 'Corresponding angles are equal';
const ALTERNATE = 'Alternate angles are equal';
const TRIANGLE = r`The angles of a triangle add up to $180^\circ$`;

// Level 8: the reason for an angle.
lesson('5:5-1-0a');
mc(1, [
  [
    'Two straight lines cross. Which reason tells you that $a = b$?',
    [OPPOSITE, LINE, POINT, ALTERNATE],
    'Look at where the two angles are. They face each other where the lines cross, and they do not share a side.',
    {
      f: cross(56, [
        ['above_right', 'a'],
        ['below_left', 'b'],
      ]),
      c: says('a faces b'),
    },
  ],
  [
    r`Two straight lines cross. Which reason tells you that $c + d = 180^\circ$?`,
    [LINE, OPPOSITE, POINT, TRIANGLE],
    'Look at where the two angles are. They stand next to each other, and together they fill one side of a straight line.',
    {
      f: cross(68, [
        ['above_right', 'c'],
        ['above_left', 'd'],
      ]),
      c: says('c and d are side by side on a line'),
    },
  ],
  [
    r`Three angles meet at a point. Which reason tells you that $p + q + r = 360^\circ$?`,
    [POINT, LINE, OPPOSITE, TRIANGLE],
    'Go round the point once. The three angles fill the whole turn, with no gap.',
    { f: around([140, 'p'], [95, 'q'], [125, 'r']), c: says('the three angles fill a whole turn') },
  ],
  [
    r`Two straight lines cross. Youssef writes $w = 180 - 43 = 137^\circ$. Which reason must he give?`,
    [LINE, OPPOSITE, POINT, ALTERNATE],
    r`Look at the calculation: he takes the angle away from $180^\circ$. So the two angles are next to each other and make half a turn.`,
    {
      f: cross(43, [['above_right'], ['above_left', 'w']]),
      c: says('w is beside 43 on a straight line'),
    },
  ],
]);

lesson('5:5-1-0b');
mc(1, [
  [
    'The lines with arrows are parallel. Which reason tells you that $a = b$?',
    [CORRESPONDING, ALTERNATE, OPPOSITE, LINE],
    'Compare the places of the two angles. Each one is above its parallel line and to the right of the line across.',
    {
      f: parallel(62, [
        [1, 'above_right', 'a'],
        [2, 'above_right', 'b'],
      ]),
      c: says('the same place at each crossing'),
    },
  ],
  [
    'The lines with arrows are parallel. Which reason tells you that $c = d$?',
    [ALTERNATE, CORRESPONDING, OPPOSITE, LINE],
    'Compare the places of the two angles. Both are between the parallel lines, on opposite sides of the line across.',
    {
      f: parallel(74, [
        [1, 'below_left', 'c'],
        [2, 'above_right', 'd'],
      ]),
      c: says('between the lines, on opposite sides'),
    },
  ],
  [
    'The lines with arrows are parallel. Which reason tells you that $e = f$?',
    [OPPOSITE, CORRESPONDING, ALTERNATE, LINE],
    'Check which crossing each angle belongs to. Here both are at the same crossing, and they face each other.',
    {
      f: parallel(118, [
        [2, 'above_left', 'e'],
        [2, 'below_right', 'f'],
      ]),
      c: says('both at the second crossing, face to face'),
    },
  ],
  [
    r`The lines with arrows are parallel. Farah writes: "$g = h$, and $h = 65^\circ$, so $g = 65^\circ$." Which reason must she give for $g = h$?`,
    [CORRESPONDING, ALTERNATE, OPPOSITE, LINE],
    'Compare the places of the two angles. Both are under their parallel line, on the same side of the line across.',
    {
      f: parallel(65, [
        [1, 'below_left', 'h'],
        [2, 'below_left', 'g'],
      ]),
      c: says('the same place at each crossing'),
    },
  ],
]);
num(2, [64, 71, 58, 77], (a) => [
  '$ABCD$ is a trapezium. $AB$ and $DC$ are parallel.¶Work out the size of angle $x$.',
  180 - a,
  r`Make the side $AD$ longer, past $D$. It crosses both parallel lines, so the angle above $DC$ is corresponding to the angle at $A$: it is $${a}^\circ$.¶That angle and $x$ make a straight line: $x = 180 - ${a} = ${180 - a}$.`,
  deg,
  {
    f: {
      kind: 'shape',
      scale: 'sketch',
      names_shown: true,
      parts: [
        {
          shape: 'trapezium',
          base: 11,
          top: 5,
          height: 4,
          shift: R(4 / Math.tan((a * Math.PI) / 180)),
        },
      ],
      angles: [{ at: 'DAB' }, { at: 'CDA', text: 'x' }],
      parallel: [['AB', 'DC']],
    },
    c: { measure: 'angle', of: 'CDA' },
  },
]);

lesson('5:5-2-0a');
const proof = (angles) => ({
  kind: 'shape',
  scale: 'sketch',
  names_shown: true,
  parts: [{ shape: 'rectangle', width: 10, height: 6, names: ['A', 'B', 'E', 'D'] }],
  points: [{ name: 'C', on: 'ED', ratio: 0.6 }],
  lines: [
    { from: 'A', to: 'C' },
    { from: 'C', to: 'B' },
  ],
  angles: Object.entries(angles).map(([at, text]) => ({ at, text })),
  parallel: [['AB', 'DE']],
});
mc(1, [
  [
    '$ABED$ is a rectangle and $C$ is a point on $DE$. Which reason tells you that $p = a$?',
    [ALTERNATE, CORRESPONDING, OPPOSITE, TRIANGLE],
    '$AB$ and $DE$ are parallel, and $AC$ crosses them. Both angles are between the parallel lines, on opposite sides of $AC$.',
    { f: proof({ CAB: 'a', DCA: 'p' }), c: says('p and a make a Z with AC') },
  ],
  [
    '$ABED$ is a rectangle and $C$ is a point on $DE$. You know that $p = a$ and $q = b$. What does this show about triangle $ABC$?',
    [r`$a + b + c = 180^\circ$`, r`$a + b = c$`, r`$a + b + c = 360^\circ$`, r`$a = b = c$`],
    r`Look at the three angles at $C$. They lie on the straight line $DE$, so $p + c + q = 180^\circ$.¶Now write $a$ for $p$ and $b$ for $q$. This works for every triangle.`,
    {
      f: proof({ CAB: 'a', ABC: 'b', BCA: 'c', DCA: 'p', BCE: 'q' }),
      c: says('p + c + q = 180, p = a and q = b'),
    },
  ],
  [
    '$ABD$ is a straight line. Which reason tells you that $x = a + c$?',
    ['An exterior angle is the sum of the two opposite interior angles', TRIANGLE, LINE, OPPOSITE],
    'Look at where $x$ is: outside the triangle, between one side and the line that makes another side longer. The angles $a$ and $c$ do not touch it.',
    {
      f: exterior(52, 61, { BAC: 'a', ACB: 'c', DBC: 'x' }),
      c: says('x is the exterior angle at B'),
    },
  ],
  [
    r`$ABD$ is a straight line. Which reason tells you that $x + y = 180^\circ$?`,
    [LINE, TRIANGLE, OPPOSITE, 'An exterior angle is the sum of the two opposite interior angles'],
    'Find the two angles first. They meet at $B$, one inside the triangle and one outside, and $ABD$ is straight.',
    {
      f: exterior(47, 72, { ABC: 'y', DBC: 'x' }),
      c: says('x and y are side by side on ABD'),
    },
  ],
]);

// Level 8: the other ideas.
lesson('1:1-1-0e');
mc(1, [
  [
    'What is the highest common factor of $16$ and $27$?',
    ['$1$', '$0$', '$3$', 'They have none'],
    r`Write both as products of primes: $16 = 2^4$ and $27 = 3^3$. They share no prime.¶But one number divides every integer.`,
  ],
  [
    'Which two numbers have a highest common factor of $1$?',
    ['$14$ and $33$', '$14$ and $35$', '$15$ and $33$', '$22$ and $33$'],
    r`Look for a pair with no prime in common: $14 = 2 \times 7$, $33 = 3 \times 11$, $35 = 5 \times 7$, $15 = 3 \times 5$, $22 = 2 \times 11$.`,
  ],
  [
    'Mariam says: "$35$ and $48$ are not prime, so their highest common factor is more than $1$." Is she right?',
    [
      'No, they share no prime factor',
      'Yes, it is $7$',
      'Yes, it is $6$',
      'No, two numbers never have a common factor',
    ],
    r`Do not ask if the numbers are prime. Ask if they share a prime: $35 = 5 \times 7$ and $48 = 2^4 \times 3$.`,
  ],
  [
    'The highest common factor of $20$ and $n$ is $1$. Which number can $n$ be?',
    ['$21$', '$22$', '$25$', '$30$'],
    r`$20 = 2^2 \times 5$. So $n$ must not have $2$ or $5$ as a factor. Test each number.`,
  ],
]);

lesson('2:2-6-0a');
mc(1, [
  [
    'Which of these is an open interval?',
    ['$3 < x < 8$', r`$3 \le x \le 8$`, r`$3 \le x < 8$`, r`$3 < x \le 8$`],
    'Check both ends. In an open interval no end is included, so look for two signs without a line under them.',
  ],
  [
    'Which of these is a closed interval?',
    [r`$-2 \le x \le 5$`, '$-2 < x < 5$', r`$-2 < x \le 5$`, r`$-2 \le x < 5$`],
    'Check both ends. In a closed interval both ends are included, so look for two signs with a line under them.',
  ],
  [
    'An open interval goes from $1$ to $6$. Which number is not in it?',
    ['$6$', '$1.01$', '$3$', '$5.9$'],
    'An open interval holds every number between its ends, but not the ends. Compare each number with $1$ and $6$.',
  ],
  [
    'How do you draw the closed interval from $-4$ to $0$ on a number line?',
    [
      'Two closed circles and a line between them',
      'Two open circles and a line between them',
      'One closed circle and one open circle',
      'Two closed circles and two arrows outwards',
    ],
    'Ask first if the ends are included. Then think of the circle that shows this, and of where the numbers are.',
  ],
]);

lesson('8:8-3-0b');
const drawn = (heights, eye) => ({
  f: { kind: 'solid', solid: { form: 'cubes', heights, paper: true } },
  c: says(eye),
});
mc(1, [
  [
    'A cube is drawn on isometric paper, which has dots in triangles. How many of its faces can you see?',
    ['$3$', '$2$', '$4$', '$6$'],
    'Count the faces in the drawing: look for the top, the front and the side. The other faces are behind or below.',
    drawn([[1]], 'top, front and side'),
  ],
  [
    'A cuboid made from two cubes is drawn on isometric paper. Which edges are drawn as upright lines?',
    [
      'The edges that go up',
      'The edges that go from left to right',
      'The edges that go from front to back',
      'No edges',
    ],
    'Follow each direction with your finger. Two of the three directions slant on this paper, and only one does not.',
    drawn([[1, 1]], 'heights are upright, the two other directions slant'),
  ],
  [
    'This shape is drawn on isometric paper. Some edges are upright and the others slant. In how many different ways do they slant?',
    ['$2$', '$1$', '$3$', '$4$'],
    'Find two edges that are parallel in the drawing: they count as one way. The heights are upright, so look at the lengths and the widths.',
    drawn([[2, 1]], 'lengths slant one way, widths the other'),
  ],
  [
    'This shape is drawn on isometric paper. Why are right angles of the cubes not drawn as right angles?',
    [
      'The lines of dots slant, to show depth',
      'The cubes have no right angles',
      'The drawing is not accurate',
      'Only the top has right angles',
    ],
    'A flat page must show three directions. Look at how the rows of dots run on the paper, and compare them with a real cube.',
    drawn([[2], [1]], 'the paper has slanting rows of dots'),
  ],
]);

lesson('10:10-1-0a');
num(
  1,
  [
    [84, 97, 'The mass of a calf goes up from $84$ kg to $97$ kg.', 'kg'],
    [530, 475, 'The water in a tank goes down from $530$ litres to $475$ litres.', 'litres'],
    [146, 172, 'The height of a plant goes up from $146$ cm to $172$ cm.', 'cm'],
    [920, 785, 'The mass of a bag of flour goes down from $920$ g to $785$ g.', 'g'],
  ],
  (a, b, text, unit) => [
    `${text}¶By how much does it ${b > a ? 'go up' : 'go down'}? Work out the absolute change.`,
    Math.abs(b - a),
    r`The absolute change is how much the amount goes up or down, in its own unit and not in percent. Subtract the smaller value from the larger one: $${Math.max(a, b)} - ${Math.min(a, b)}$.`,
    { units: [unit] },
  ],
);
mc(1, [
  [
    r`A price goes from $50$ pounds to $60$ pounds. Which one is the absolute change?`,
    ['$10$ pounds', r`$20\%$`, r`$120\%$`, '$60$ pounds'],
    'The absolute change is a difference in the unit of the amount. So leave out the percentages, and compare the old price with the new one.',
  ],
  [
    r`A bag holds $200$ sweets. Later it holds $15\%$ fewer. What is the absolute change?`,
    ['$30$ sweets', r`$15\%$`, '$170$ sweets', '$15$ sweets'],
    r`The absolute change is the number of sweets that are gone. Work out $15\%$ of $200$.`,
  ],
  [
    r`Two prices both go up by $12$ pounds. One was $40$ pounds and the other $400$ pounds. What is true?`,
    [
      'The absolute change is the same, the percentage change is not',
      'The percentage change is the same, the absolute change is not',
      'Both changes are the same',
      'Both changes are different',
    ],
    r`Compare the pounds first: each price goes up by the same number. Then compare $12$ with $40$, and $12$ with $400$.`,
  ],
  [
    r`Two amounts, $80$ g and $300$ g, both go up by $10\%$. What is true?`,
    [
      'The percentage change is the same, the absolute change is not',
      'The absolute change is the same, the percentage change is not',
      'Both changes are the same',
      'Both changes are different',
    ],
    r`Work out $10\%$ of each amount. That gives the change in grams, and you can compare.`,
  ],
]);

// A rotation through three quarters of a turn.
const turned = (x, y, a, b, clockwise) => {
  const [right, up] = [x - a, y - b];
  return clockwise ? [a - up, b + right] : [a + up, b - right];
};
const go = (right, up) =>
  [
    right && `$${Math.abs(right)}$ ${right > 0 ? 'right' : 'left'}`,
    up && `$${Math.abs(up)}$ ${up > 0 ? 'up' : 'down'}`,
  ]
    .filter(Boolean)
    .join(' and ');
lesson('14:14-5-0a');
ex(
  2,
  [
    ['F', 4, 3, 1, 1, true],
    ['G', -2, 1, 1, 2, false],
    ['H', 3, -1, 2, 2, true],
    ['K', 0, 4, -1, 1, false],
  ],
  (name, x, y, a, b, clockwise) => {
    const [p, q] = turned(x, y, a, b, clockwise);
    const way = clockwise ? 'clockwise' : 'anticlockwise';
    const other = clockwise ? 'anticlockwise' : 'clockwise';
    const span = (u, v, w) => ({ min: Math.min(u, v, w, 0) - 1, max: Math.max(u, v, w, 0) + 1 });
    return [
      r`The point $${name}(${x}, ${y})$ is rotated $270^\circ$ ${way} about the centre $(${a}, ${b})$.¶Write the coordinates of its image.`,
      [`(${p}, ${q})`, `${p}, ${q}`],
      r`Three quarters of a turn ${way} ends in the same place as one quarter ${other}, because $360 - 270 = 90$. So turn $90^\circ$ ${other}.¶From the centre to $${name}$ is ${go(x - a, y - b)}. After the turn this is ${go(p - a, q - b)}. Count it from $(${a}, ${b})$.`,
      {},
      {
        f: {
          kind: 'grid',
          x: { ...span(x, p, a), step: 1 },
          y: { ...span(y, q, b), step: 1 },
          points: [
            { at: [x, y], name },
            { at: [a, b], name: 'centre', mark: 'dot' },
          ],
        },
        c: says(`the image is (${p}, ${q})`),
      },
    ];
  },
);
lesson('14:14-5-0b');
mc(1, [
  [
    r`Which rotation gives the same image as $270^\circ$ clockwise about $(3, 2)$?`,
    [
      r`$90^\circ$ anticlockwise about $(3, 2)$`,
      r`$90^\circ$ clockwise about $(3, 2)$`,
      r`$270^\circ$ anticlockwise about $(3, 2)$`,
      r`$180^\circ$ about $(3, 2)$`,
    ],
    r`A whole turn is $360^\circ$. Going $270^\circ$ one way leaves $360 - 270 = 90^\circ$ the other way. The centre stays the same.`,
  ],
  [
    r`Which rotation gives the same image as $270^\circ$ anticlockwise about $(0, 4)$?`,
    [
      r`$90^\circ$ clockwise about $(0, 4)$`,
      r`$90^\circ$ anticlockwise about $(0, 4)$`,
      r`$270^\circ$ clockwise about $(0, 4)$`,
      r`$90^\circ$ clockwise about $(4, 0)$`,
    ],
    r`A whole turn is $360^\circ$. Going $270^\circ$ one way leaves $360 - 270 = 90^\circ$ the other way. Check that the centre is the same too.`,
  ],
  [
    r`Ziad describes a turn as $90^\circ$ anticlockwise about $(1, 5)$. Salma describes the same turn with the word "clockwise". Which angle does she write?`,
    [r`$270^\circ$`, r`$90^\circ$`, r`$180^\circ$`, r`$360^\circ$`],
    r`The two turns end in the same place, so together they make one whole turn. Subtract from $360^\circ$.`,
  ],
  [
    r`A shape turns $270^\circ$ clockwise about a point, and then $90^\circ$ clockwise about the same point. Where is it now?`,
    [
      'Where it started',
      'A quarter turn from the start',
      'Half a turn from the start',
      'Three quarters of a turn from the start',
    ],
    r`Both turns go the same way about the same point, so add the angles: $270 + 90 = 360$. Think of what a turn of this size does.`,
  ],
]);

// Level 9.
lesson('101:1-2-0a');
const P = (a, n) => r`${a} \times 10^{${n}}`;
const sums = (values) =>
  ex(2, values, (a, m, b, n, sign) => {
    // The second number is written with the power of the first, which is the larger one.
    const same = R(b * 10 ** (n - m));
    const sum = R(sign * same + a);
    const word = sign > 0 ? '+' : '-';
    return [
      r`Work out $(${P(a, m)}) ${word} (${P(b, n)})$.¶Write your answer in standard form.`,
      [`${sum}*10^${m}`],
      r`You can only ${sign > 0 ? 'add' : 'subtract'} when the powers of $10$ are the same. So write the second number with $10^{${m}}$: $${P(b, n)} = ${P(same, m)}$.¶Now ${sign > 0 ? 'add' : 'subtract'} the first numbers and keep the power: $${a} ${word} ${same} = ${sum}$.`,
      { form: 'standard_form' },
    ];
  });
sums([
  [3.2, 6, 5, 5, 1],
  [7.1, 8, 4, 7, 1],
  [6.5, 5, 9, 4, -1],
  [2.8, 9, 3, 8, -1],
]);
mc(1, [
  [
    r`What is another name for standard form, such as $4.5 \times 10^6$?`,
    ['Scientific notation', 'Ordinary notation', 'Expanded form', 'Decimal notation'],
    'Scientists write very large and very small numbers in this way, and the name comes from them.',
  ],
  [
    r`Which number is written in scientific notation?`,
    [r`$7.3 \times 10^5$`, r`$73 \times 10^4$`, r`$0.73 \times 10^6$`, '$730\\,000$'],
    'Scientific notation is standard form. Check the first number: it must be at least $1$ and less than $10$, and then comes a power of $10$.',
  ],
  [
    r`Adam writes $(2 \times 10^5) + (3 \times 10^4) = 5 \times 10^9$. What did he do wrong?`,
    [
      'He added the powers of $10$',
      'He must write $6$ and not $5$',
      r`The answer must be $5 \times 10^5$`,
      'Nothing is wrong',
    ],
    r`Write both as ordinary numbers: $200\,000 + 30\,000$. Compare the sum with his answer.`,
  ],
  [
    r`You want to add $6 \times 10^7$ and $2 \times 10^5$. What can you write for $2 \times 10^5$ first?`,
    [r`$0.02 \times 10^7$`, r`$0.2 \times 10^7$`, r`$200 \times 10^7$`, r`$2 \times 10^7$`],
    r`Both numbers need the same power. $10^7$ is $100$ times as big as $10^5$, so the first number must be $100$ times as small.`,
  ],
]);

lesson('101:1-2-0b');
sums([
  [4.6, -3, 7, -4, 1],
  [5.3, -5, 2, -6, 1],
  [8.4, -2, 6, -3, -1],
  [3.9, -7, 5, -8, -1],
]);

// Three sets: the exam of this chapter is full with them (PACK_QUESTIONS_MAX).
lesson('102:2-5-0a');
ex(
  2,
  [
    ['x', 5, 2, 1],
    ['m', 4, 7, 1],
    ['n', 5, 6, -1],
  ],
  (x, p, q, sign) => {
    const [lo, hi] = [Math.min(p, q), Math.max(p, q)];
    const [first, second] = sign > 0 ? [p, q] : [lo, hi];
    const top = second + sign * first;
    const word = sign > 0 ? '+' : '-';
    const common = (first * second) / gcd(first, second);
    return [
      r`Simplify $\dfrac{${x}}{${first}} ${word} \dfrac{${x}}{${second}}$. Write one fraction.`,
      [`${top === 1 ? '' : top}${x}/${common}`],
      r`No denominator is a multiple of the other, so multiply them to find a common one: $${first} \times ${second} = ${common}$.¶$${fr(x, first)} = ${fr(`${second}${x}`, common)}$ and $${fr(x, second)} = ${fr(`${first}${x}`, common)}$. Now ${sign > 0 ? 'add' : 'subtract'} the tops: $${second}${x} ${word} ${first}${x}$.`,
      { form: 'simplest' },
    ];
  },
);

lesson('103:3-3-0a');
num(
  2,
  [
    ['A bicycle costs', 640, 25, 15],
    ['A tent costs', 360, 50, 20],
    ['A desk costs', 850, 20, 30],
    ['A camera costs', 1250, 40, 12],
  ],
  (text, a, up, down) => [
    r`${text} $${a}$ dollars. The price goes up by $${up}\%$. Later the new price goes down by $${down}\%$.¶Work out the final price.`,
    R((a * (100 + up) * (100 - down)) / 10000),
    r`Use one multiplier for each change: $${R(1 + up / 100)}$ for the increase and $${R(1 - down / 100)}$ for the decrease.¶$${a} \times ${R(1 + up / 100)} = ${R((a * (100 + up)) / 100)}$. The decrease is a part of this new price, so multiply it by $${R(1 - down / 100)}$.`,
    { units: ['dollars', '$'] },
  ],
);
num(
  2,
  [
    [50, 10],
    [60, 15],
    [40, 25],
    [80, 35],
  ],
  (up, down) => [
    r`The number of visitors to a museum goes up by $${up}\%$ in one year. In the next year it goes down by $${down}\%$.¶Work out the overall percentage increase.`,
    R(((100 + up) * (100 - down)) / 100 - 100),
    r`Multiply the multipliers of the two changes: $${R(1 + up / 100)} \times ${R(1 - down / 100)} = ${R(((100 + up) * (100 - down)) / 10000)}$.¶Compare this with $1$, which is the start. Do not subtract the percentages: the decrease is a part of a greater number.`,
    { units: ['%'] },
  ],
);

lesson('104:4-2-0a');
mc(1, [
  [
    'You subtract one equation from the other so that one letter goes away. What is this method called?',
    ['Elimination', 'Substitution', 'Expansion', 'Factorising'],
    'Think of what happens to the letter: you remove it. Substitution is different, because there you put an expression in its place.',
  ],
  [
    '$5x + 3y = 29$ and $2x + 3y = 17$. What is the first step of elimination?',
    [
      'Subtract the equations, so $y$ goes away',
      'Add the equations, so $y$ goes away',
      'Subtract the equations, so $x$ goes away',
      'Multiply both equations by $3$',
    ],
    'Look for a letter with the same number in both equations. Then look at the signs in front of it: here they are the same.',
  ],
  [
    '$4x - y = 18$ and $3x + y = 17$. What is the first step of elimination?',
    [
      'Add the equations, so $y$ goes away',
      'Subtract the equations, so $y$ goes away',
      'Add the equations, so $x$ goes away',
      'Multiply the first equation by $3$',
    ],
    'Look for a letter with the same number in both equations. Then look at the signs in front of it: here they differ.',
  ],
  [
    '$y = 2x - 5$ and $3x + y = 20$. You write $3x + (2x - 5) = 20$. Which method is this?',
    ['Substitution', 'Elimination', 'Trial and improvement', 'Factorising'],
    'Ask what happened to $y$. An expression that is equal to it was put in its place.',
  ],
]);

lesson('106:6-1-0a');
mc(1, [
  [
    'What is a generalisation?',
    [
      'A statement about a whole group, made from a sample',
      'A list of all the data',
      'A question for a survey',
      'The largest value in the data',
    ],
    'Think of the word "general". You looked at some people, and now you say something about many more.',
  ],
  [
    'In a random sample of $400$ students of a city, most walk to school. Which sentence is a generalisation?',
    [
      'Most students of the city walk to school',
      'In the sample, more than $200$ students walk',
      'The sample has $400$ students',
      'Each student was asked one question',
    ],
    'Ask who each sentence is about. Three of them are only about the sample or the survey.',
  ],
  [
    r`Lina asks $8$ friends from her swimming club. All of them like sport. She says: "All teenagers like sport." Why is her generalisation weak?`,
    [
      'The sample is small and not random',
      'She asked too many people',
      'Her friends are too young',
      'She must ask only adults',
    ],
    'Look at who was asked and how many. Then ask if they are like the whole group that she talks about.',
  ],
  [
    'Which change makes a generalisation about a town safer?',
    [
      'Choose more people, at random',
      'Ask the same people twice',
      'Ask only people who agree',
      'Leave out answers that do not fit',
    ],
    'A generalisation is safe when the sample is like the whole town. Ask which change makes that more likely.',
  ],
]);

lesson('111:11-1-0a');
const scale = (b1, b2) => (b1 * b2) / gcd(b1, b2);
ex(
  2,
  [
    [2, 3, 6, 7],
    [5, 4, 8, 3],
    [3, 2, 5, 4],
    [7, 6, 4, 5],
  ],
  (a, b, c, d) => {
    const same = scale(b, c);
    const [k, n] = [same / b, same / c];
    const times = (p, q, m) =>
      m === 1 ? r`$${p} : ${q}$ stays as it is` : r`$${p} : ${q} = ${p * m} : ${q * m}$`;
    return [
      r`$a : b = ${a} : ${b}$ and $b : c = ${c} : ${d}$.¶Write $a : b : c$ in its simplest form.`,
      [`${a * k}:${same}:${d * n}`],
      r`$b$ is in both ratios, so give it the same number in each. The lowest common multiple of $${b}$ and $${c}$ is $${same}$.¶${times(a, b, k)}, and ${times(c, d, n)}. Now put the three numbers together.`,
      { form: 'ratio' },
    ];
  },
);
num(
  3,
  [
    ['dogs', 'cats', 'rabbits', 4, 3, 6, 5, 76],
    ['apples', 'pears', 'plums', 3, 5, 10, 9, 125],
    ['red pens', 'blue pens', 'green pens', 5, 2, 3, 4, 87],
    ['oak trees', 'palm trees', 'fig trees', 1, 4, 6, 5, 200],
  ],
  (x, y, z, a, b, c, d, total) => {
    const same = scale(b, c);
    const parts = [(a * same) / b, same, (d * same) / c];
    const sum = parts[0] + parts[1] + parts[2];
    return [
      r`The ratio of ${x} to ${y} is $${a} : ${b}$. The ratio of ${y} to ${z} is $${c} : ${d}$. There are $${total}$ ${x}, ${y} and ${z} together.¶Work out the number of ${z}.`,
      (total / sum) * parts[2],
      r`Join the two ratios first: give the ${y} the same number in both. That makes $${parts.join(' : ')}$.¶There are $${parts.join(' + ')} = ${sum}$ parts, and one part is $${total} \div ${sum} = ${total / sum}$. Multiply it by the $${parts[2]}$ parts of the ${z}.`,
      { units: [z, z.split(' ').at(-1)].filter((u, i, all) => all.indexOf(u) === i) },
    ];
  },
);

lesson('111:11-2-0b');
mc(1, [
  [
    'The side of a square grows. How does its perimeter change?',
    ['In direct proportion', 'In inverse proportion', 'Neither of them', 'It stays the same'],
    'Test it with numbers: take a side of $2$ cm, and then a side of $4$ cm. Compare the two perimeters.',
  ],
  [
    'The same cake is shared equally. How does the size of a piece change with the number of people?',
    ['In inverse proportion', 'In direct proportion', 'Neither of them', 'It stays the same'],
    'Test it with numbers: take $4$ people, and then $8$. Each person gets a smaller piece, so compare how much smaller.',
  ],
  [
    'A child gets older. How does the height change with the age?',
    ['Neither of them', 'In direct proportion', 'In inverse proportion', 'Both, at different ages'],
    'Test it: is a child of $10$ twice as tall as a child of $5$? Growing together is not enough for a proportion.',
  ],
  [
    'In a table, $x$ is $2$, $4$, $5$ and $y$ is $30$, $15$, $12$. How are $x$ and $y$ connected?',
    ['In inverse proportion', 'In direct proportion', 'Neither of them', '$y$ is always $28$ more'],
    r`Make two tests for every pair: is $y \div x$ always the same, or is $x \times y$ always the same?`,
  ],
]);

lesson('112:12-4-0a');
mc(1, [
  [
    r`A spreadsheet gives random digits from $0$ to $9$. You want to simulate an event with a probability of $0.3$. Which digits can stand for it?`,
    ['$0$, $1$ and $2$', 'Only $3$', '$0$, $1$, $2$ and $3$', '$3$ to $9$'],
    'There are ten digits, and each one is equally likely. Count how many digits you need to get a probability of $0.3$.',
  ],
  [
    'Random digits from $0$ to $9$ stand for a fair coin: even is heads, odd is tails. Why does this work?',
    [
      'Five digits are even and five are odd',
      'Every second random digit is even',
      'Heads is an even number',
      'A digit can never come twice',
    ],
    'Both sides of the coin need the same probability. Count the digits on each side.',
  ],
  [
    r`You simulate a die with random digits from $0$ to $9$. What do you do with the digits $0$, $7$, $8$ and $9$?`,
    [
      'Leave them out and take the next digit',
      'Count them as $6$',
      'Count them as $1$',
      'Count them as $3$ and $4$',
    ],
    'Each of the six numbers must stay equally likely. Ask which choice gives no number an extra chance.',
  ],
  [
    'Why do people simulate an experiment on a computer?',
    [
      'They get many trials in a short time',
      'The result is then always exact',
      'The probability becomes $1$',
      'They need no probability at all',
    ],
    'Relative frequency needs many trials. Think of how long it takes to throw a die $10\\,000$ times.',
  ],
]);
