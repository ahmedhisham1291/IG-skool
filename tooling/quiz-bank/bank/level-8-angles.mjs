// Level 8, chapter 5: angles and constructions.
import { DEG_UNITS, around, cross, exterior, parallel } from '../figures.mjs';
import { lesson, mc, num } from '../template.mjs';

const r = String.raw;
const deg = { units: DEG_UNITS };
const angle = (of) => ({ measure: 'angle', of });

lesson('5:5-1-0a');
num(1, [47, 118, 63, 134], (a) => [
  'Two straight lines cross.¶Work out the size of angle $x$.',
  a,
  r`Vertically opposite angles face each other where two lines cross, and they are equal.¶Angle $x$ faces the angle of $${a}^\circ$, so it is the same size. The two angles beside it are $180^\circ - ${a}^\circ$.`,
  deg,
  { f: cross(a, [['above_right'], ['below_left', 'x']]), c: angle('x'), reads: true },
]);
num(1, [52, 75, 128, 109], (a) => [
  'Two straight lines cross.¶Work out the size of angle $y$.',
  180 - a,
  r`Angle $y$ is next to the given angle on a straight line, not opposite to it. Angles on a line add up to $180^\circ$.¶$180 - ${a} = ${180 - a}$.`,
  deg,
  { f: cross(a, [['above_right'], ['above_left', 'y']]), c: angle('y') },
]);
num(
  2,
  [
    [3, 2],
    [4, 5],
    [7, 2],
    [5, 4],
  ],
  (a, b) => [
    `Two straight lines cross. Two angles next to each other are $${a}x$ degrees and $${b}x$ degrees.¶Work out the value of $x$.`,
    180 / (a + b),
    r`Two angles next to each other at the crossing make a straight line, so they add up to $180^\circ$.¶$${a}x + ${b}x = ${a + b}x = 180$. Then divide by $${a + b}$.`,
    deg,
    {
      f: cross((a * 180) / (a + b), [
        ['above_right', `${a}x°`],
        ['above_left', `${b}x°`],
      ]),
      c: { by_eye: `${a}x + ${b}x = 180, so x = 180/${a + b}` },
    },
  ],
);
num(
  2,
  [
    [2, 10, 70],
    [3, 15, 105],
    [4, 8, 128],
    [5, 20, 55],
  ],
  (m, k, t) => [
    `Two straight lines cross. Two angles that face each other are $${t}$ degrees and $${m}x + ${k}$ degrees.¶Work out the value of $x$.`,
    (t - k) / m,
    r`Vertically opposite angles are equal, so $${m}x + ${k} = ${t}$.¶Subtract $${k}$ from both sides: $${m}x = ${t - k}$.¶Then divide by $${m}$.`,
    deg,
    {
      f: cross(t, [['above_right'], ['below_left', `${m}x + ${k}`]]),
      c: { by_eye: `${m}x + ${k} = ${t}, so x = (${t} - ${k})/${m}` },
    },
  ],
);

lesson('5:5-1-0b');
num(1, [64, 117, 58, 126], (a) => [
  'The lines with arrows are parallel.¶Work out the size of angle $x$.',
  a,
  r`Look at the place of the two angles: both are at the same corner of their crossing. They are corresponding angles, and corresponding angles on parallel lines are equal.¶So $x$ is the same size as the given angle.`,
  deg,
  {
    f: parallel(a, [
      [1, 'above_right'],
      [2, 'above_right', 'x'],
    ]),
    c: angle('x'),
    reads: true,
  },
]);
num(1, [71, 108, 49, 122], (a) => [
  'The lines with arrows are parallel.¶Work out the size of angle $y$.',
  a,
  r`The two angles are between the parallel lines, on opposite sides of the line across them. They make a Z shape.¶They are alternate angles, and alternate angles on parallel lines are equal.`,
  deg,
  {
    f: parallel(a, [
      [1, 'below_left'],
      [2, 'above_right', 'y'],
    ]),
    c: angle('y'),
    reads: true,
  },
]);
num(2, [66, 113, 54, 131], (a) => [
  'The lines with arrows are parallel.¶Work out the size of angle $z$.',
  180 - a,
  r`First find an angle beside $z$ that you know. The corresponding angle at the second line is $${a}^\circ$.¶It makes a straight line with $z$, so $z = 180 - ${a} = ${180 - a}$.`,
  deg,
  {
    f: parallel(a, [
      [1, 'above_right'],
      [2, 'above_left', 'z'],
    ]),
    c: angle('z'),
  },
]);
mc(1, [
  [
    'A line crosses two other lines. Two corresponding angles are $74^\\circ$ and $76^\\circ$. What does this tell you?',
    [
      'The two lines are not parallel',
      'The two lines are parallel',
      'The angles were measured at the same crossing',
      'The two lines are perpendicular',
    ],
    r`Corresponding angles are equal when the lines are parallel, and only then.¶$74$ and $76$ are not equal, so the lines will meet somewhere.`,
  ],
  [
    'A line crosses two other lines. Two alternate angles are both $83^\\circ$. What does this tell you?',
    [
      'The two lines are parallel',
      'The two lines are not parallel',
      'The two lines are perpendicular',
      'Nothing about the two lines',
    ],
    r`Alternate angles are equal when the lines are parallel, and only then.¶The two angles are equal, so the lines are parallel.`,
  ],
  [
    'Two parallel lines are crossed by a third line. One of the eight angles is $40^\\circ$. How many of the eight angles are $40^\\circ$?',
    ['$4$', '$2$', '$8$', '$1$'],
    r`At the first crossing, the angle opposite is equal to it: that makes two.¶The corresponding angles at the second crossing are equal to these two, so there are two more.`,
  ],
  [
    'Two parallel lines are crossed by a third line. One of the eight angles is $90^\\circ$. What do you know about the others?',
    [
      'All of them are $90^\\circ$',
      'Three more are $90^\\circ$',
      'Only one more is $90^\\circ$',
      'They can have any size',
    ],
    r`The angles beside the right angle make a straight line with it: $180 - 90 = 90$.¶So all four angles at that crossing are right angles, and the corresponding ones at the other crossing are equal to them.`,
  ],
]);

lesson('5:5-2-0a');
num(
  1,
  [
    [124, 57],
    [110, 68],
    [135, 49],
    [98, 41],
  ],
  (e, a) => [
    '$ABD$ is a straight line.¶Work out the size of angle $y$.',
    e - a,
    r`The exterior angle is equal to the sum of the two interior angles at the other corners.¶So $${a} + y = ${e}$, and $y = ${e} - ${a} = ${e - a}$.`,
    deg,
    { f: exterior(a, 180 - e, { BAC: true, DBC: true, ACB: 'y' }), c: angle('ACB') },
  ],
);
num(2, [[40], [64], [50], [36]], (c) => [
  '$ABD$ is a straight line, and $AC = BC$.¶Work out the size of angle $x$.',
  180 - (180 - c) / 2,
  r`The two equal sides make two equal angles, at $A$ and at $B$. Together they are $180 - ${c} = ${180 - c}$, so each one is $${(180 - c) / 2}^\circ$.¶The exterior angle is the sum of the angles at $A$ and $C$: $${(180 - c) / 2} + ${c} = ${180 - (180 - c) / 2}$.`,
  deg,
  {
    f: exterior((180 - c) / 2, (180 - c) / 2, { ACB: true, DBC: 'x' }, ['AC', 'BC']),
    c: angle('DBC'),
  },
]);
num(
  2,
  [
    [115, 130],
    [104, 121],
    [140, 95],
    [126, 118],
  ],
  (a, b) => [
    `A triangle has one exterior angle at each corner. Two of them are $${a}^\\circ$ and $${b}^\\circ$.¶Work out the size of the third one.`,
    360 - a - b,
    r`The three exterior angles of a triangle add up to $360^\circ$, one whole turn.¶$360 - ${a} - ${b} = ${360 - a - b}$.¶You can check with the interior angles: $${180 - a} + ${180 - b} + ${a + b - 180} = 180$.`,
    deg,
  ],
);
mc(1, [
  [
    'Each exterior angle of an equilateral triangle is the same. What is its size?',
    [r`$120^\circ$`, r`$60^\circ$`, r`$90^\circ$`, r`$180^\circ$`],
    r`Each interior angle of an equilateral triangle is $60^\circ$.¶The exterior angle makes a straight line with it: $180 - 60$.`,
  ],
  [
    r`Farida says: "The exterior angles of my triangle are $100^\circ$, $120^\circ$ and $130^\circ$." How do you know that she is wrong?`,
    [
      r`They do not add up to $360^\circ$`,
      r`They do not add up to $180^\circ$`,
      r`An exterior angle is never more than $90^\circ$`,
      'They must all be equal',
    ],
    r`Add them: $100 + 120 + 130 = 350$.¶The exterior angles of every triangle add up to one whole turn.`,
  ],
  [
    r`An exterior angle of a triangle is $90^\circ$. What kind of triangle is it?`,
    ['Right-angled', 'Equilateral', 'It has an obtuse angle', 'No such triangle exists'],
    r`The interior angle beside it is $180 - 90 = 90$.¶So the triangle has a right angle.`,
  ],
  [
    r`An exterior angle of a triangle is acute. What do you know about the triangle?`,
    [
      'It has an obtuse angle at that corner',
      'It has a right angle at that corner',
      'All its angles are acute',
      'It is equilateral',
    ],
    r`The interior angle beside it is $180^\circ$ minus an angle that is less than $90^\circ$.¶So that interior angle is more than $90^\circ$.`,
  ],
]);

lesson('5:5-3-0a');
mc(1, [
  [
    'What does the perpendicular bisector of a line segment do?',
    [
      'It cuts the segment in half at right angles',
      'It cuts the segment in half at any angle',
      'It meets the segment at one end at right angles',
      'It runs beside the segment and never meets it',
    ],
    r`Take the two words apart. "Bisector" means that it cuts into two equal parts.¶"Perpendicular" means that it makes an angle of $90^\circ$.`,
  ],
  [
    'Karim draws arcs from both ends of a segment, but the arcs do not meet. What must he change?',
    [
      'Open the compasses to more than half of the segment',
      'Open the compasses to less than half of the segment',
      'Draw the arcs from the middle',
      'Use a different radius at each end',
    ],
    r`The arcs from the two ends meet only when each reaches past the middle.¶So the radius must be more than half of the length, and the same at both ends.`,
  ],
  [
    '$P$ is a point on the perpendicular bisector of $AB$. What is true?',
    ['$PA = PB$', '$PA = AB$', '$PA + PB = AB$', '$PA$ is twice $PB$'],
    r`The bisector is made from points where arcs with equal radius from $A$ and from $B$ meet.¶So every point on it is equally far from $A$ and from $B$.`,
  ],
  [
    'Two schools, $A$ and $B$, want a bus stop that is equally far from both. Where can it be?',
    [
      'Anywhere on the perpendicular bisector of $AB$',
      'Only at the middle of $AB$',
      'Anywhere on the line $AB$',
      'Anywhere on a circle with centre $A$',
    ],
    r`The middle of $AB$ is equally far from both, but it is not the only such point.¶Every point on the perpendicular bisector is equally far from the two ends.`,
  ],
]);
num(
  1,
  [
    [13, 6.5],
    [9.4, 4.7],
    [7.8, 3.9],
    [15, 7.5],
  ],
  (l, h) => [
    `The perpendicular bisector of $AB$ meets $AB$ at $M$. $AB$ is $${l}$ cm long. How long is $AM$, in cm?`,
    h,
    r`A bisector cuts the segment into two equal parts, and $M$ is the middle.¶So $AM$ is half of $AB$: $${l} \div 2 = ${h}$.`,
    { units: ['cm'] },
  ],
);
num(
  1,
  [
    [6, 5, 7.5],
    [8, 9, 5.5],
    [10, 7, 6.2],
    [12, 11, 8.4],
  ],
  (ab, h, p) => [
    `$P$ is a point on the perpendicular bisector of $AB$. $AB$ is $${ab}$ cm long and $PA$ is $${p}$ cm long. How long is $PB$, in cm?`,
    p,
    r`Every point on the perpendicular bisector is equally far from $A$ and from $B$.¶So $PB$ has the same length as $PA$. The length of $AB$ is not needed.`,
    { units: ['cm'] },
  ],
);

lesson('5:5-3-0b');
num(1, [[74], [126], [58], [95]], (a) => [
  `An angle of $${a}^\\circ$ is bisected. What is the size of each part?`,
  a / 2,
  r`To bisect is to cut into two equal parts.¶$${a} \div 2 = ${a / 2}$.`,
  deg,
]);
num(2, [[18], [23], [34], [41]], (a) => [
  `An angle is bisected. Then one of the two parts is bisected again. The smallest angle is now $${a}^\\circ$.¶Work out the size of the first angle.`,
  a * 4,
  r`Work backwards. Bisecting halves an angle, so undo it by doubling.¶$${a} \times 2 = ${2 * a}$ and $${2 * a} \times 2 = ${4 * a}$.`,
  deg,
]);
mc(1, [
  [
    'What is the first step when you bisect an angle with compasses?',
    [
      'Draw an arc from the corner that cuts both arms',
      'Measure the angle and divide it by $2$',
      'Draw an arc from the end of each arm',
      'Draw a line between the ends of the arms',
    ],
    r`The bisector is built from two points that are equally far from the corner, one on each arm.¶An arc with its centre at the corner gives both of them.`,
  ],
  [
    'Hana cut both arms of an angle with an arc. What is the next step?',
    [
      'Draw two arcs with equal radius from the two cuts',
      'Join the two cuts with a line',
      'Draw a bigger arc from the corner',
      'Measure from the corner to the cuts',
    ],
    r`The bisector needs one more point, equally far from the two cuts.¶Arcs with the same radius from both cuts meet at such a point. Then join it to the corner.`,
  ],
  [
    '$P$ is a point on the bisector of an angle. What is true?',
    [
      '$P$ is equally far from the two arms',
      '$P$ is equally far from the corner and an arm',
      '$P$ is on one of the arms',
      '$P$ is the corner of the angle',
    ],
    r`The bisector is the line of symmetry of the angle: fold along it, and one arm falls on the other.¶So the distances to the two arms are equal.`,
  ],
  [
    r`Which angle can you make by bisecting a right angle once?`,
    [r`$45^\circ$`, r`$30^\circ$`, r`$60^\circ$`, r`$22.5^\circ$`],
    r`A right angle is $90^\circ$, and bisecting cuts it into two equal parts.¶$90 \div 2 = 45$. Bisecting once more would give $22.5^\circ$.`,
  ],
]);
num(
  2,
  [
    [70, 50],
    [64, 88],
    [56, 72],
    [80, 44],
  ],
  (a, b) => [
    `A triangle has angles of $${a}^\\circ$ and $${b}^\\circ$. The third angle is bisected.¶Work out the size of each part of it.`,
    (180 - a - b) / 2,
    r`First find the third angle. The angles of a triangle add up to $180^\circ$.¶$180 - ${a} - ${b} = ${180 - a - b}$.¶Then halve it.`,
    deg,
  ],
);

lesson('5:5-3-0c');
mc(
  1,
  [
    [5, 6, 9],
    [4, 7, 8],
    [6, 6, 10],
    [3, 8, 9],
  ],
  (a, b, c) => [
    'Which three lengths can be the sides of a triangle?',
    [
      [a, b, c],
      [a, b, a + b],
      [a, b, a + b + 2],
      [a, c, a + c + 1],
    ].map((t) => t.map((x) => `$${x}$ cm`).join(', ')),
    r`The two shorter sides together must be longer than the longest side. If not, the arcs never meet.¶$${a} + ${b} = ${a + b}$, which is more than $${c}$. In the others the two shorter sides are too short, or only just reach.`,
  ],
);
mc(1, [
  [
    'You want to draw a triangle with sides of $9$ cm, $7$ cm and $5$ cm. You draw the $9$ cm side first. What is next?',
    [
      'Draw an arc of $7$ cm from one end and an arc of $5$ cm from the other',
      'Draw arcs of $9$ cm from both ends',
      'Measure an angle of $60^\\circ$ at one end',
      'Draw a line of $7$ cm at right angles',
    ],
    r`The third corner is $7$ cm from one end and $5$ cm from the other.¶All the points at a fixed distance from an end lie on an arc. So two arcs find the corner: it is where they cross.`,
  ],
  [
    'Why are compasses better than a ruler alone for drawing a triangle from its three sides?',
    [
      'An arc shows all points at the right distance',
      'A ruler cannot measure centimetres',
      'Compasses measure the angles',
      'The sides must be curved',
    ],
    r`With a ruler alone you would have to guess the direction of the two sides.¶The two arcs cross at the one point that fits both lengths.`,
  ],
  [
    'Dina draws a triangle from its three sides. Omar draws one from the same three lengths. What is true?',
    [
      'The two triangles have the same angles',
      'The angles can be different',
      'Only the longest side is the same',
      'One triangle is always bigger',
    ],
    r`Three side lengths fix a triangle completely. It can only be turned or flipped.¶So the angles of both drawings are equal.`,
  ],
  [
    'The sides of a triangle are all $8$ cm long. What size is each of its angles?',
    [r`$60^\circ$`, r`$45^\circ$`, r`$90^\circ$`, r`$80^\circ$`],
    r`Equal sides have equal angles opposite them, so all three angles are equal.¶They add up to $180^\circ$, so divide by $3$.`,
  ],
]);
num(
  2,
  [
    [7, 4],
    [9, 5],
    [6, 10],
    [12, 8],
  ],
  (a, b) => [
    `Two sides of a triangle are $${a}$ cm and $${b}$ cm long. The third side is a whole number of centimetres.¶What is the greatest length, in cm, that the third side can have?`,
    a + b - 1,
    r`The third side must be shorter than the other two together, or the triangle does not close.¶$${a} + ${b} = ${a + b}$, so take the greatest whole number that is less than $${a + b}$.`,
    { units: ['cm'] },
  ],
);
num(
  2,
  [
    [11, 6],
    [9, 4],
    [13, 7],
    [10, 3],
  ],
  (a, b) => [
    `Two sides of a triangle are $${a}$ cm and $${b}$ cm long. The third side is a whole number of centimetres.¶What is the smallest length, in cm, that the third side can have?`,
    a - b + 1,
    r`The third side and the $${b}$ cm side together must be longer than $${a}$ cm.¶$${a} - ${b} = ${a - b}$, so the third side must be more than $${a - b}$ cm.`,
    { units: ['cm'] },
  ],
);
mc(1, [
  [
    'A triangle has sides of $6$ cm, $8$ cm and $10$ cm. Where is its greatest angle?',
    [
      'Opposite the $10$ cm side',
      'Opposite the $6$ cm side',
      'Opposite the $8$ cm side',
      'Between the $8$ cm and $10$ cm sides',
    ],
    r`In every triangle the greatest angle is opposite the longest side.¶The longest side here is $10$ cm.`,
  ],
  [
    'A triangle has sides of $5$ cm, $5$ cm and $7$ cm. What do you know about its angles?',
    [
      'Two of them are equal',
      'All of them are equal',
      'All of them are different',
      r`One of them is $60^\circ$`,
    ],
    r`Equal sides have equal angles opposite them.¶Two sides are $5$ cm, so two angles are equal. The third side is different, so the third angle is too.`,
  ],
  [
    'Mazen tries to draw a triangle with sides of $3$ cm, $4$ cm and $9$ cm. What happens?',
    [
      'The two arcs never cross',
      'He gets a right-angled triangle',
      'He gets two different triangles',
      'The arcs cross on the $9$ cm side',
    ],
    r`Add the two shorter sides: $3 + 4 = 7$.¶That is less than $9$, so the arcs from the two ends do not reach each other.`,
  ],
  [
    'The perimeter of a triangle is $20$ cm. Two sides are $9$ cm and $5$ cm. Can you draw it?',
    [
      'Yes, the third side is $6$ cm and $5 + 6$ is more than $9$',
      'No, the third side is $6$ cm and that is too short',
      'Yes, the third side is $14$ cm',
      'No, you need an angle as well',
    ],
    r`Find the third side first: $20 - 9 - 5 = 6$.¶Then test the two shorter sides: $5 + 6 = 11$, which is more than $9$. Three sides are enough for a drawing.`,
  ],
]);

lesson('5:5-3-0d');
mc(1, [
  [
    'Which facts are enough to draw exactly one triangle?',
    [
      'Two sides and the angle between them',
      'Three angles',
      'One side and one angle',
      'Two sides only',
    ],
    r`Ask each time: can the triangle still change?¶With two sides and the angle between them, the third side is fixed. Three angles fix the shape but not the size.`,
  ],
  [
    'You know two angles of a triangle and the side between them. What do you draw first?',
    ['The side', 'The smaller angle', 'The third angle', 'An arc of a circle'],
    r`Start with the part that has a length. Then there is a place for each angle.¶Draw the side, then one angle at each of its ends. The third corner is where the two arms cross.`,
  ],
  [
    r`Salma wants to draw a triangle with angles of $95^\circ$ and $88^\circ$ at the ends of a side. Why is it impossible?`,
    [
      r`The two angles are more than $180^\circ$ together`,
      'The side is too short',
      r`No angle can be more than $90^\circ$`,
      'She needs compasses',
    ],
    r`The three angles of a triangle add up to $180^\circ$.¶$95 + 88 = 183$, so nothing is left for the third angle. The two arms move apart and never meet.`,
  ],
  [
    r`Two triangles have angles of $50^\circ$, $60^\circ$ and $70^\circ$. What is true?`,
    [
      'They have the same shape but can have different sizes',
      'They must have the same sides',
      'They must have the same area',
      'They cannot both exist',
    ],
    r`Equal angles give the same shape.¶One triangle can still be an enlargement of the other, because no length is given.`,
  ],
]);
num(
  1,
  [
    [48, 65],
    [72, 39],
    [85, 50],
    [104, 31],
  ],
  (a, b) => [
    `Rana draws a triangle from a side of $8$ cm and the angles at its two ends, $${a}^\\circ$ and $${b}^\\circ$.¶What size must the third angle be, if her drawing is correct?`,
    180 - a - b,
    r`The angles of a triangle add up to $180^\circ$, and this is a good way to check a drawing.¶$180 - ${a} - ${b} = ${180 - a - b}$.`,
    deg,
  ],
);
mc(
  1,
  [
    [6, 7, 40],
    [9, 5, 65],
    [8, 4, 110],
    [7, 10, 55],
  ],
  (a, b, g) => [
    `Triangle $ABC$ has $AB = ${a}$ cm, $AC = ${b}$ cm and angle $A = ${g}^\\circ$. In which order do you draw it?`,
    [
      `$AB$, then the angle at $A$, then $AC$ along its arm, then $BC$`,
      `$AB$, then the angle at $B$, then $AC$, then $BC$`,
      `$BC$, then the angle at $A$, then $AB$ and $AC$`,
      `$AC$, then an arc of $${a}$ cm from $C$, then $AB$`,
    ],
    r`The known angle is at $A$, between the two known sides.¶So draw one side, put the angle at $A$, and measure the other side along the new arm. $BC$ closes the triangle; its length is not given.`,
  ],
);
num(
  2,
  [
    [6, 11],
    [5, 12],
    [7, 10],
    [4, 13],
  ],
  (a, b) => [
    `A triangle has sides of $${a}$ cm and $${b}$ cm. The third side is a whole number of centimetres.¶What is the shortest it can be?`,
    b - a + 1,
    r`The two shorter sides together must be longer than the longest side, or the arcs do not meet.¶$${b} - ${a} = ${b - a}$, so a third side of $${b - a}$ cm only just reaches and makes a flat line. The third side must be longer than that.¶The next whole number is the shortest length.`,
    { units: ['cm'] },
  ],
);

lesson('5:5-3-0e');
mc(1, [
  [
    'What is the longest side of a right-angled triangle called?',
    ['The hypotenuse', 'The bisector', 'The diameter', 'The base'],
    r`Every right-angled triangle has one side that does not touch the right angle.¶That side is opposite the greatest angle, so it is the longest, and it has its own name.`,
  ],
  [
    'Where is the hypotenuse of a right-angled triangle?',
    [
      'Opposite the right angle',
      'Next to the right angle',
      'Opposite the smallest angle',
      'Always at the bottom',
    ],
    r`The longest side of a triangle is opposite the greatest angle.¶The right angle is the greatest angle here, whichever way the triangle is turned.`,
  ],
  [
    'The sides of a right-angled triangle are $5$ cm, $12$ cm and $13$ cm. Between which two sides is the right angle?',
    ['$5$ cm and $12$ cm', '$5$ cm and $13$ cm', '$12$ cm and $13$ cm', 'You cannot tell'],
    r`The longest side is the hypotenuse, and it is opposite the right angle.¶So the right angle is between the two shorter sides.`,
  ],
  [
    'A right-angled triangle has sides of $8$ cm, $15$ cm and $17$ cm. Which one is the hypotenuse?',
    ['$17$ cm', '$15$ cm', '$8$ cm', '$40$ cm'],
    r`The hypotenuse is always the longest side.¶Compare the three lengths. $40$ cm is the perimeter.`,
  ],
]);
mc(
  1,
  [
    [10, 6],
    [13, 5],
    [9, 4],
    [12, 7],
  ],
  (h, s) => [
    `You draw a right-angled triangle with a hypotenuse of $${h}$ cm and one side of $${s}$ cm. You have drawn the $${s}$ cm side and a right angle at one end. What is next?`,
    [
      `An arc of $${h}$ cm from the other end`,
      `An arc of $${h}$ cm from the right angle`,
      `An arc of $${s}$ cm from the other end`,
      `A line of $${h}$ cm along the arm of the right angle`,
    ],
    r`The hypotenuse does not touch the right angle. It goes from the other end of the $${s}$ cm side to the arm.¶So open the compasses to $${h}$ cm at that other end, and cut the arm.`,
  ],
);
num(1, [[35], [62], [28], [71]], (a) => [
  `One angle of a right-angled triangle is $${a}^\\circ$, and it is not the right angle. What is the size of the third angle?`,
  90 - a,
  r`The right angle takes $90^\circ$ of the $180^\circ$, so the other two add up to $90^\circ$.¶$90 - ${a} = ${90 - a}$.`,
  deg,
]);
mc(1, [
  [
    'The hypotenuse of a right-angled triangle is $10$ cm long. Which length can another side not have?',
    ['$11$ cm', '$9$ cm', '$6$ cm', '$1$ cm'],
    r`The hypotenuse is the longest side.¶So each of the other two sides must be shorter than $10$ cm.`,
  ],
  [
    'Ali draws the two short sides, $6$ cm and $8$ cm, with a right angle between them. What is left to do?',
    [
      'Join their ends',
      'Draw an arc of $14$ cm',
      'Measure the two other angles first',
      'Draw another right angle',
    ],
    r`Two sides and the angle between them fix the triangle.¶The third side goes from the end of one to the end of the other. Nothing more needs to be known.`,
  ],
  [
    'A right-angled triangle has two equal sides. What size are its other two angles?',
    [
      r`$45^\circ$ and $45^\circ$`,
      r`$60^\circ$ and $30^\circ$`,
      r`$90^\circ$ and $90^\circ$`,
      r`$50^\circ$ and $40^\circ$`,
    ],
    r`Equal sides have equal angles opposite them, so the two other angles are equal.¶Together they are $90^\circ$.`,
  ],
  [
    'How can you check that a drawn triangle is right-angled?',
    [
      'Measure the greatest angle with a protractor',
      'Measure the longest side only',
      'Check that two sides are equal',
      'Check that the three sides are different',
    ],
    r`Right-angled means that one angle is exactly $90^\circ$. It is always the greatest angle.¶The sides alone do not show it at a glance: equal sides are possible, but not needed.`,
  ],
]);
