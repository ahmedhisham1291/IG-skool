// Level 9, chapters 5, 6 and 12: angles, statistics and probability.
import { R, fr, frac } from '../../exam-bank/lib.mjs';
import { DEG_UNITS } from '../figures.mjs';
import { lesson, mc, num } from '../template.mjs';

const r = String.raw;
const deg = { units: DEG_UNITS };

lesson('105:5-2-0a');
num(1, [[8], [9], [11], [12]], (n) => [
  `Work out the sum of the interior angles of a polygon with $${n}$ sides.`,
  (n - 2) * 180,
  r`Draw all the lines from one corner to the others. They cut the polygon into triangles, two fewer than its sides.¶$(${n} - 2) \times 180 = ${n - 2} \times 180 = ${(n - 2) * 180}$.`,
  deg,
]);
num(2, [[1620], [2340], [1980], [2700]], (t) => [
  `The interior angles of a polygon add up to $${t}^\\circ$. How many sides does the polygon have?`,
  t / 180 + 2,
  r`Each triangle inside the polygon gives $180^\circ$: $${t} \div 180 = ${t / 180}$ triangles.¶The polygon has two sides more than that.`,
  { units: ['sides'] },
]);

lesson('105:5-3-0a');
num(1, [[24], [18], [20], [15]], (e) => [
  `Each exterior angle of a regular polygon is $${e}^\\circ$. How many sides does the polygon have?`,
  360 / e,
  r`The exterior angles of any polygon add up to $360^\circ$, and here they are all equal.¶$360 \div ${e} = ${360 / e}$.`,
  { units: ['sides'] },
]);
mc(1, [
  [
    r`Why can the exterior angle of a regular polygon not be $50^\circ$?`,
    [
      r`$360 \div 50$ is not a whole number`,
      r`$180 \div 50$ is not a whole number`,
      r`$50^\circ$ is less than $60^\circ$`,
      r`It must be more than $90^\circ$`,
    ],
    r`All the exterior angles are equal and add up to $360^\circ$.¶So their number is $360$ divided by one of them, and that must be a whole number of sides.`,
  ],
  [
    r`A polygon gets more and more sides. What happens to the sum of its exterior angles?`,
    [
      r`It stays $360^\circ$`,
      r`It grows by $180^\circ$ each time`,
      'It becomes smaller',
      r`It grows by $360^\circ$ each time`,
    ],
    r`Walk once round the polygon. At each corner you turn through the exterior angle.¶At the end you have made one whole turn, however many corners there are.`,
  ],
  [
    r`Which of these can be the exterior angle of a regular polygon?`,
    [r`$40^\circ$`, r`$70^\circ$`, r`$100^\circ$`, r`$25^\circ$`],
    r`Divide $360$ by each angle. The answer is the number of sides, so it must be whole.¶$360 \div 40 = 9$.`,
  ],
  [
    r`In a regular polygon each interior angle is five times the exterior angle. What is the exterior angle?`,
    [r`$30^\circ$`, r`$36^\circ$`, r`$72^\circ$`, r`$60^\circ$`],
    r`The two angles make a straight line: together they are $180^\circ$.¶That is $5 + 1 = 6$ equal parts, so divide by $6$.`,
  ],
]);

lesson('105:5-4-0a');
mc(1, [
  [
    r`How do you make an angle of $60^\circ$ with compasses and a ruler only?`,
    [
      'Draw an equilateral triangle on a line',
      'Bisect a right angle',
      'Draw a perpendicular bisector',
      'Draw two lines that cross',
    ],
    r`Look for a shape that has this angle in every corner and needs only equal lengths.¶Arcs with the same radius give three equal sides, and three equal angles of $180 \div 3$ degrees.`,
  ],
  [
    r`To construct $60^\circ$ at $A$ on the line $AB$, you draw an arc from $A$ that cuts $AB$ at $P$. What is next?`,
    [
      'An arc with the same radius from $P$',
      'An arc with half of the radius from $P$',
      'An arc with the same radius from $B$',
      'A line at right angles through $P$',
    ],
    r`The three corners of an equilateral triangle are equally far from each other.¶The new corner must be as far from $P$ as from $A$, so the radius does not change.`,
  ],
  [
    r`Which angle can you make by bisecting $60^\circ$ twice?`,
    [r`$15^\circ$`, r`$30^\circ$`, r`$20^\circ$`, r`$45^\circ$`],
    r`Each bisecting halves the angle.¶$60 \div 2 = 30$, and $30 \div 2$ is the second step.`,
  ],
  [
    r`An angle of $60^\circ$ is drawn on a straight line. What is the angle on its other side?`,
    [r`$120^\circ$`, r`$30^\circ$`, r`$60^\circ$`, r`$300^\circ$`],
    r`The two angles make a straight line.¶So this construction gives you the angle $180 - 60$ as well.`,
  ],
]);
num(
  1,
  [
    [60, 30],
    [90, 30],
    [60, 90],
    [120, 30],
  ],
  (a, b) => [
    `Omar constructs an angle of $${a}^\\circ$, and beside it, on one of its arms, an angle of $${b}^\\circ$.¶How many degrees is the whole angle?`,
    a + b,
    r`The two angles share an arm and do not overlap, so their sizes are added.¶$${a} + ${b} = ${a + b}$.`,
    deg,
  ],
);
mc(1, [
  [
    r`Hana wants a triangle with angles of $30^\circ$, $60^\circ$ and $90^\circ$, with compasses only. Which angles must she construct?`,
    [
      r`$30^\circ$ and $60^\circ$ at the ends of a side`,
      r`$30^\circ$ three times`,
      r`$60^\circ$ at both ends of a side`,
      r`$90^\circ$ at both ends of a side`,
    ],
    r`Two angles at the ends of a side fix the triangle, and the third one follows.¶$180 - 30 - 60 = 90$.`,
  ],
  [
    r`An equilateral triangle is cut along one of its lines of symmetry. What are the angles of each half?`,
    [
      r`$30^\circ$, $60^\circ$ and $90^\circ$`,
      r`$45^\circ$, $45^\circ$ and $90^\circ$`,
      r`$60^\circ$, $60^\circ$ and $60^\circ$`,
      r`$30^\circ$, $30^\circ$ and $120^\circ$`,
    ],
    r`The line halves one angle of $60^\circ$ and meets the opposite side at right angles.¶One angle of $60^\circ$ stays as it was.`,
  ],
  [
    r`Which of these angles can not be made by bisecting $60^\circ$ again and again?`,
    [r`$20^\circ$`, r`$30^\circ$`, r`$15^\circ$`, r`$7.5^\circ$`],
    r`Halve it again and again: $60$, $30$, $15$, $7.5$.¶Look for the angle that is not in this list. It would need three equal parts.`,
  ],
  [
    r`Adam uses a radius of $6$ cm for both arcs of his $60^\circ$ angle. Salma uses $4$ cm for both of hers. What is true?`,
    [
      'Both angles are correct',
      'Only the angle of Adam is correct',
      r`The angle of Salma is $40^\circ$`,
      'The angle of Adam is greater',
    ],
    r`The angle comes from an equilateral triangle, and every size of such a triangle has the same angles.¶Only the two radii in one drawing must be equal.`,
  ],
]);
num(
  2,
  [
    [2, 60, 180],
    [4, 30, 180],
    [3, 60, 360],
    [5, 30, 360],
  ],
  (n, a, t) => [
    `Mona draws $${n}$ angles of $${a}^\\circ$ next to each other ${t === 180 ? 'on a straight line' : 'round a point'}.¶How many degrees are left ${t === 180 ? 'on the line' : 'round the point'}?`,
    t - n * a,
    r`The angles ${t === 180 ? r`on a straight line add up to $180^\circ$` : r`round a point add up to $360^\circ$`}.¶The drawn ones take $${n} \times ${a} = ${n * a}$. Subtract.`,
    deg,
  ],
);

lesson('105:5-4-0b');
mc(1, [
  [
    r`How do you construct an angle of $45^\circ$?`,
    [
      r`Construct $90^\circ$ and bisect it`,
      r`Construct $60^\circ$ and bisect it`,
      r`Construct $30^\circ$ and bisect it`,
      r`Construct $60^\circ$ and take away a quarter`,
    ],
    r`Bisecting gives half of an angle.¶So look for the angle that is $2 \times 45$ degrees.`,
  ],
  [
    r`You want a right angle at the point $P$ on a line. What is the first step with compasses?`,
    [
      'Cut the line on both sides of $P$ with the same radius',
      'Draw an equilateral triangle at $P$',
      'Draw an arc from each end of the line',
      'Measure the middle of the line',
    ],
    r`A right angle at $P$ is the perpendicular bisector of a segment that has $P$ in its middle.¶So first make such a segment: two points equally far from $P$.`,
  ],
  [
    r`After you cut the line at two points $A$ and $B$, equally far from $P$, what is next?`,
    [
      'Arcs with a greater radius from $A$ and from $B$',
      'Arcs with the same radius from $P$',
      'A line from $A$ to $B$',
      'An arc with a smaller radius from $P$',
    ],
    r`You need a second point that is equally far from $A$ and $B$.¶The arcs cross above $P$ only when their radius is more than $PA$.`,
  ],
  [
    r`An angle of $45^\circ$ is bisected. What size is each part?`,
    [r`$22.5^\circ$`, r`$25^\circ$`, r`$20^\circ$`, r`$15^\circ$`],
    r`To bisect is to cut into two equal parts.¶Divide $45$ by $2$.`,
  ],
]);
num(
  1,
  [
    [45, 60],
    [45, 90],
    [45, 30],
    [45, 45],
  ],
  (a, b) => [
    `An angle of $${a}^\\circ$ and an angle of $${b}^\\circ$ are constructed next to each other, with one arm in common.¶What is the size of the whole angle?`,
    a + b,
    r`The two angles do not overlap, so add their sizes.¶$${a} + ${b} = ${a + b}$.`,
    deg,
  ],
);
mc(1, [
  [
    r`A right-angled triangle has an angle of $45^\circ$. What do you know about its sides?`,
    [
      'The two shorter sides are equal',
      'All three sides are equal',
      'All three sides are different',
      'The hypotenuse is twice the shortest side',
    ],
    r`Find the third angle: $180 - 90 - 45 = 45$.¶Two equal angles have equal sides opposite them.`,
  ],
  [
    r`A square is cut along a diagonal. Which angles does each triangle have?`,
    [
      r`$45^\circ$, $45^\circ$ and $90^\circ$`,
      r`$30^\circ$, $60^\circ$ and $90^\circ$`,
      r`$60^\circ$, $60^\circ$ and $60^\circ$`,
      r`$45^\circ$, $60^\circ$ and $75^\circ$`,
    ],
    r`The diagonal is a line of symmetry of the square, so it bisects two of its right angles.¶The other right angle stays whole.`,
  ],
  [
    r`Which construction gives $135^\circ$?`,
    [
      r`$90^\circ$ and then $45^\circ$ next to it`,
      r`$60^\circ$ and then $60^\circ$ next to it`,
      r`$90^\circ$ and then $30^\circ$ next to it`,
      r`$90^\circ$ and then $60^\circ$ next to it`,
    ],
    r`Angles next to each other are added.¶Look for two that make $135$. You can also leave $45^\circ$ free on a straight line.`,
  ],
  [
    r`Which construction gives $75^\circ$?`,
    [
      r`$45^\circ$ and then $30^\circ$ next to it`,
      r`$45^\circ$ and then $45^\circ$ next to it`,
      r`$60^\circ$ and then $30^\circ$ next to it`,
      r`$90^\circ$ bisected`,
    ],
    r`Angles next to each other are added.¶$30^\circ$ is half of $60^\circ$, and $45^\circ$ is half of $90^\circ$, so both can be made with compasses.`,
  ],
]);
num(
  2,
  [
    [180, 45, 90],
    [180, 60, 45],
    [360, 90, 45],
    [180, 30, 45],
  ],
  (t, a, b) => [
    `Angles of $${a}^\\circ$ and $${b}^\\circ$ are constructed next to each other ${t === 180 ? 'on a straight line' : 'round a point'}.¶How many degrees are left ${t === 180 ? 'on the line' : 'round the point'}?`,
    t - a - b,
    r`The angles ${t === 180 ? r`on a straight line add up to $180^\circ$` : r`round a point add up to $360^\circ$`}.¶$${a} + ${b} = ${a + b}$¶$${t} - ${a + b} = ${t - a - b}$.`,
    deg,
  ],
);
mc(1, [
  [
    'In a construction, why do you leave the arcs on the drawing?',
    [
      'They show how the angle was made',
      'They make the angle greater',
      'They measure the angle',
      'They are the arms of the angle',
    ],
    r`A drawing with a protractor and one with compasses can look the same.¶The arcs are the working: they show that only equal lengths were used.`,
  ],
  [
    r`Ziad bisects a right angle, but his two parts are $40^\circ$ and $50^\circ$. What went wrong?`,
    [
      'His last two arcs had different radii',
      'His first arc was too big',
      'A right angle cannot be bisected',
      'His ruler was too short',
    ],
    r`The bisector goes through a point that is equally far from the two cuts on the arms.¶This needs the same radius from both cuts.`,
  ],
  [
    r`How can you check a constructed angle of $45^\circ$?`,
    [
      'Measure it with a protractor',
      'Measure its arms with a ruler',
      'Draw it again with a greater radius',
      'Measure the radius of the arcs',
    ],
    r`The size of an angle does not depend on how long its arms are.¶So use the tool that measures angles.`,
  ],
  [
    r`How many angles of $45^\circ$ fit round a point?`,
    ['$8$', '$4$', '$6$', '$12$'],
    r`The angles round a point add up to $360^\circ$.¶Divide $360$ by $45$.`,
  ],
]);

lesson('105:5-4-0c');
num(1, [[6], [9], [10], [12]], (n) => [
  `A regular polygon with $${n}$ sides is drawn inside a circle, with its corners on the circle. Lines go from the centre to all its corners.¶What is the angle between two lines next to each other?`,
  360 / n,
  r`The lines cut the whole turn at the centre into equal angles, one for each side.¶$360 \div ${n} = ${360 / n}$.`,
  deg,
]);
mc(1, [
  [
    'How do you draw a regular hexagon in a circle with compasses only?',
    [
      'Mark the radius round the circle again and again',
      'Mark the diameter round the circle again and again',
      'Mark half of the radius round the circle',
      'Draw two diameters at right angles',
    ],
    r`The lines from the centre make six angles of $60^\circ$, so they make six equilateral triangles.¶So each side of the hexagon is as long as the radius.`,
  ],
  [
    'You have six equal marks round a circle. How do you get an equilateral triangle?',
    [
      'Join every second mark',
      'Join every mark',
      'Join every third mark',
      'Join two marks to the centre',
    ],
    r`A triangle needs three corners, equally spaced round the circle.¶There are six marks, so leave one out each time.`,
  ],
  [
    'Two diameters of a circle cross at right angles. Which shape do you get when you join their four ends in order?',
    [
      'A square',
      'A rectangle that is not a square',
      'A regular hexagon',
      'A kite that is not a square',
    ],
    r`The four ends are equally spaced round the circle, because the four angles at the centre are equal.¶So the shape has four equal sides and four equal angles.`,
  ],
  [
    'How can you make a regular octagon from a square in a circle?',
    [
      'Bisect the four angles at the centre',
      'Bisect the four sides and join the middles',
      'Double the radius',
      'Join the corners to the centre',
    ],
    r`An octagon needs eight equal angles at the centre, and the square gives four of $90^\circ$.¶So cut each of them into two equal parts.`,
  ],
]);
num(1, [[7], [4.5], [11], [6.2]], (rad) => [
  `A regular hexagon is drawn inside a circle with a radius of $${rad}$ cm, with its corners on the circle.¶Work out the perimeter of the hexagon, in cm.`,
  R(rad * 6),
  r`Lines from the centre to the corners make six equilateral triangles, so each side is as long as the radius.¶$6 \times ${rad} = ${R(rad * 6)}$.`,
  { units: ['cm'] },
]);

const right = (a, b, lengths) => ({
  kind: 'shape',
  unit: 'cm',
  scale: 'sketch',
  parts: [
    { shape: 'triangle', given: { base: a, left_angle: 90, left_side: b }, names: ['B', 'C', 'A'] },
  ],
  lengths,
  angles: [{ at: 'ABC', right: true }],
  names_shown: true,
});
lesson('105:5-5-0a');
num(
  2,
  [
    [6, 8, 10],
    [5, 12, 13],
    [9, 12, 15],
    [8, 15, 17],
  ],
  (a, b, c) => [
    'Work out the length of $AC$.',
    c,
    r`$AC$ is opposite the right angle, so it is the hypotenuse. Square the two shorter sides and add.¶$${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$.¶The length is the square root of this.`,
    { units: ['cm'] },
    {
      f: right(a, b, [{ of: 'BC' }, { of: 'AB' }, { of: 'CA', text: 'x' }]),
      c: { measure: 'length', of: 'CA' },
    },
  ],
);

lesson('105:5-5-0b');
num(
  2,
  [
    [6, 8, 10],
    [5, 12, 13],
    [12, 16, 20],
    [7, 24, 25],
  ],
  (a, b, c) => [
    'Work out the length of $AB$.',
    b,
    r`The hypotenuse $AC$ is known, so this time subtract the squares.¶$${c}^2 - ${a}^2 = ${c * c} - ${a * a} = ${b * b}$.¶The length is the square root of this. It must be less than the hypotenuse.`,
    { units: ['cm'] },
    {
      f: right(a, b, [{ of: 'BC' }, { of: 'CA' }, { of: 'AB', text: 'x' }]),
      c: { measure: 'length', of: 'AB' },
    },
  ],
);
mc(1, [
  [
    r`The hypotenuse of a right-angled triangle is $9$ cm and another side is $4$ cm. Which calculation gives the third side?`,
    [r`$\sqrt{9^2 - 4^2}$`, r`$\sqrt{9^2 + 4^2}$`, r`$9 - 4$`, r`$9^2 - 4^2$`],
    r`The squares of the two shorter sides add up to the square of the hypotenuse.¶So take the known square away from the square of the hypotenuse. Do not forget the root.`,
  ],
  [
    r`Lina finds a shorter side of a right-angled triangle. The hypotenuse is $10$ cm, and her answer is $11$ cm. How do you see that it is wrong?`,
    [
      'No side can be longer than the hypotenuse',
      'The answer must be even',
      'The answer must be less than $5$ cm',
      'The answer must be a decimal',
    ],
    r`The hypotenuse is opposite the right angle, the greatest angle of the triangle.¶So it is the longest side. She added the squares instead of subtracting them.`,
  ],
  [
    r`Which three lengths make a right-angled triangle?`,
    ['$9$, $40$ and $41$', '$9$, $10$ and $11$', '$5$, $6$ and $11$', '$8$, $9$ and $12$'],
    r`Square the two shorter lengths and add. Compare with the square of the longest one.¶$9^2 + 40^2 = 81 + 1600 = 1681 = 41^2$.`,
  ],
  [
    r`In a right-angled triangle $a^2 + b^2 = c^2$. Which formula gives $a$?`,
    [
      r`$a = \sqrt{c^2 - b^2}$`,
      r`$a = \sqrt{c^2 + b^2}$`,
      r`$a = c - b$`,
      r`$a = \sqrt{b^2 - c^2}$`,
    ],
    r`Get $a^2$ alone: subtract $b^2$ from both sides.¶Then take the square root of the whole right side. The root of a difference is not the difference of the roots.`,
  ],
]);
num(
  2,
  [
    [10, 6],
    [13, 5],
    [17, 15],
    [25, 20],
  ],
  (l, d) => [
    `A ladder is $${l}$ m long. Its foot is $${d}$ m from a vertical wall, on level ground.¶How high up the wall does it reach, in metres?`,
    Math.sqrt(l * l - d * d),
    r`The wall, the ground and the ladder make a right-angled triangle. The ladder is the hypotenuse.¶$${l}^2 - ${d}^2 = ${l * l} - ${d * d} = ${l * l - d * d}$.¶The height is the square root of this.`,
    { units: ['m', 'metres', 'meters'] },
  ],
);

lesson('106:6-1-0a');
mc(
  1,
  [
    [
      'Students in a big city travel longer to school than students in a village',
      'The travel time and the home area of each student',
      'The height and the home area of each student',
      'The number of schools in each place',
      'The travel time of one student in each place',
    ],
    [
      'People who drink more water have fewer headaches',
      'The water each person drinks and the number of headaches',
      'The kind of water each person drinks',
      'The number of headaches of doctors',
      'The price of water in each month',
    ],
    [
      'Taller players score more in basketball',
      'The height of each player and the points each one scores',
      'The height of each player only',
      'The points of each team',
      'The age of each player and the points each one scores',
    ],
    [
      'Younger drivers brake later than older drivers',
      'The age of each driver and the distance each needs to stop',
      'The colour and the speed of each car',
      'The age of each car',
      'The number of drivers of each age',
    ],
  ],
  (p, ...m) => [
    `A prediction says: "${p}." Which data do you need to test it?`,
    m,
    `A prediction like this names two things that may belong together.¶You need both of them for every person in the sample. One alone shows no link.`,
  ],
);
mc(
  1,
  [
    [
      'Adults sleep less than children',
      'Adults sleep $6.9$ hours and children $9.1$ hours on average',
      'true',
      'The results support it',
    ],
    [
      'Cats live longer than dogs',
      'Cats live $11.8$ years and dogs $12.4$ years on average',
      'false',
      'The results do not support it',
    ],
    [
      'More umbrellas are sold in winter',
      '$410$ were sold in winter and $95$ in summer',
      'true',
      'The results support it',
    ],
    [
      'Girls read more books than boys',
      'Girls read $3.1$ and boys $3.1$ books on average',
      'false',
      'The results do not support it',
    ],
  ],
  (p, d, t, a) => [
    `The prediction is: "${p}." The results of a large and fair sample are: ${d}.¶What can you say?`,
    [
      a,
      t === 'true' ? 'The results do not support it' : 'The results support it',
      'The prediction is proved for everybody',
      'The results have nothing to do with it',
    ],
    r`Compare the two numbers, and see whether they go the way that the prediction says.¶A sample can support a prediction or not. It never proves it for everybody.`,
  ],
);
mc(1, [
  [
    'Hesham tests a prediction with $5$ people. His friend tests it with $200$. Whose result can you trust more, if both choose at random?',
    [
      'The friend, because the sample is larger',
      'Hesham, because a small sample is easier',
      'Both the same',
      'Neither, because they did not ask everybody',
    ],
    r`In a small sample one unusual person changes the result a lot.¶With more people such chances even out.`,
  ],
  [
    'Which question can you test with data?',
    [
      'Do students who eat breakfast get better marks?',
      'Is breakfast nice?',
      'Should people be kinder?',
      'Is blue a better colour than red?',
    ],
    r`You need something that can be counted or measured.¶Marks and breakfasts can be. An opinion about what is nice or better has no measurement.`,
  ],
  [
    'You want to know how the time of day changes the traffic on a road. What should you keep the same?',
    ['The road where you count', 'The time of day', 'The number of cars', 'The colour of the cars'],
    r`Change only the thing that you want to test.¶If you also counted on another road, you could not say what made the difference.`,
  ],
  [
    'What is the first step of a statistical investigation?',
    ['Decide what question to answer', 'Draw a chart', 'Work out the mean', 'Write the conclusion'],
    r`Everything else depends on it: which data, from whom, and which chart.¶The mean, the chart and the conclusion come after the data.`,
  ],
]);
mc(
  1,
  [
    [
      'how long people wait for a bus',
      'The time of day',
      'The colour of the bus',
      'The name of the driver',
      'The number of wheels',
    ],
    [
      'how fast people type',
      'How often they use a computer',
      'The colour of the keys',
      'Their favourite food',
      'The price of the table',
    ],
    [
      'how many ice creams a shop sells',
      'The weather',
      'The colour of the door',
      'The name of the shop owner',
      'The number of pages in its menu',
    ],
    [
      'how much water a family uses',
      'The number of people in the family',
      'The colour of the house',
      'The name of the street',
      'The number of books at home',
    ],
  ],
  (t, ...m) => [
    `You investigate ${t}. Which factor is most likely to change the result?`,
    m,
    `A factor is something that can make the numbers greater or smaller.¶Ask for each one: if it changed, would the result change too?`,
  ],
);

lesson('106:6-2-0a');
mc(
  1,
  [
    [
      'A survey about sport asks people who leave a sports club.',
      'They like sport more than most people do',
      'They are too few',
      'They all live in different places',
      'They were asked too late',
      'a sports club',
    ],
    [
      'A survey about buses asks people in their cars at a petrol station.',
      'They may use buses less than most people do',
      'They know too much about buses',
      'They are all children',
      'Petrol is too expensive',
      'a petrol station',
    ],
    [
      'A survey about homework asks only the first ten students who finish a test.',
      'They may be faster workers than most students',
      'They are in different classes',
      'Ten is an even number',
      'The test was too long',
      'the front of the queue',
    ],
    [
      'A survey about the internet is sent out by email only.',
      'People who do not use the internet cannot answer',
      'Emails are free',
      'Too many people can answer',
      'The answers come too quickly',
      'email',
    ],
  ],
  (s, a, b, c, d) => [
    `${s} Why may the sample be biased?`,
    [a, b, c, d],
    `A sample is biased when some people have a greater chance to be in it, and they are different from the others.¶Think about who is there, and who is missing.`,
  ],
);
mc(1, [
  [
    'Which way gives the fairest sample of the students in a school?',
    [
      'Pick names at random from the list of all students',
      'Ask your friends',
      'Ask the students in the library',
      'Ask the first class you meet',
    ],
    r`In a fair sample every student has the same chance to be chosen.¶Friends, readers and one class are special groups.`,
  ],
  [
    'A town wants to know what people think of a new park. Which way is the least biased?',
    [
      'Choose addresses at random from all parts of the town',
      'Ask people who walk in the old park',
      'Ask the families next to the new park',
      'Ask people who call the town hall',
    ],
    r`The people who use a park, live beside it, or call about it may think differently from the others.¶Choosing by chance from everywhere gives each person the same chance.`,
  ],
  [
    'A sample is taken on a Monday morning in a shopping street. Who is likely to be missing?',
    [
      'People who are at work or at school',
      'People who like shopping',
      'People who live near the street',
      'Older people who do not work',
    ],
    r`Think about where people are at that time.¶On a working day in the morning many are not in the street.`,
  ],
  [
    'A bigger sample is taken in the same biased way. What happens to the bias?',
    ['It stays', 'It disappears', 'It becomes its opposite', 'It is halved'],
    r`The size of a sample helps against chance, not against an unfair way of choosing.¶The same kind of people are still missing.`,
  ],
]);

lesson('106:6-2-0b');
mc(
  1,
  [
    [
      'Do you agree that the boring old library should be closed?',
      'It tells people what to think',
      'It is too short',
      'It has too many answers',
      'It asks for a number',
    ],
    [
      "You do exercise every day, like all healthy people, don't you?",
      'It makes it hard to say no',
      'It is not about exercise',
      'It is too easy',
      'It asks about the past',
    ],
    [
      'How much do you love our wonderful new juice?',
      'It takes for granted that you love it',
      'It does not say which juice',
      'It is a question about price',
      'It can be answered with a number',
    ],
    [
      'Most people want more trees. Do you want more trees too?',
      'It tells you what most people think first',
      'It is about two things',
      'It uses long words',
      'It cannot be answered',
    ],
  ],
  (q, ...m) => [
    `Why is this question biased?¶"${q}"`,
    m,
    `A fair question does not push you to one answer.¶Look for a word or a sentence that praises, blames, or tells you what others think.`,
  ],
);
mc(
  1,
  [
    [
      'the food in the canteen',
      'What do you think of the food in the canteen?',
      "Don't you think the canteen food is awful?",
      'Do you agree that the canteen food is great?',
      'Why do you dislike the canteen food?',
    ],
    [
      'a new bus line',
      'Would you use the new bus line: yes, no or not sure?',
      "You would use the great new bus line, wouldn't you?",
      'Why is the new bus line a waste of money?',
      'Do you agree that everybody needs the new bus line?',
    ],
    [
      'school uniforms',
      'Are you for or against school uniforms, or do you have no opinion?',
      'Are you against ugly school uniforms?',
      "Don't you agree that uniforms look smart?",
      'How much do you hate wearing a uniform?',
    ],
    [
      'screen time',
      'How many hours did you look at a screen yesterday?',
      'Do you waste too many hours at a screen?',
      'You do not look at a screen all day, do you?',
      'Why do you look at a screen so much?',
    ],
  ],
  (t, ...m) => [
    `You want to know what people think or do about ${t}. Which question is fair?`,
    m,
    `A fair question leaves every answer open. It has no word that praises or blames.¶"Don't you agree", "waste" and "why do you" push people to one side.`,
  ],
);
mc(
  1,
  [
    [
      'How often do you read?¶A: never, B: once a week, C: twice a week',
      'There is no answer for people who read more often',
      'There are too many answers',
      'The question is biased by praise',
      'The answers overlap',
    ],
    [
      'How old are you?¶A: 10 to 15, B: 15 to 20, C: over 20',
      'A person aged $15$ fits two answers',
      'There is no answer for adults',
      'The question is too personal',
      'There are too few answers',
    ],
    [
      'How many hours do you sleep?¶A: a few, B: some, C: a lot',
      'People understand the answers differently',
      'The answers overlap with the question',
      'There are too many answers',
      'Nobody can answer it',
    ],
    [
      'Do you like tea and coffee?¶A: yes, B: no',
      'It asks about two things at once',
      'It has too few words',
      'It tells you what to think',
      'It asks for a number',
    ],
  ],
  (q, ...m) => [
    `What is wrong with this question of a survey?¶${q}`,
    m,
    `Try to answer it as different people: a child, an adult, somebody in the middle.¶Each person must find exactly one answer that fits, and understand it in the same way.`,
  ],
);
mc(1, [
  [
    'A maker of soap asks: "Is our soap better than the others?" and only its own workers answer. What is biased?',
    ['The sample and the question', 'Only the question', 'Only the sample', 'Neither of them'],
    r`Check the two things apart. Who answers, and how is it asked?¶Workers of the company are a special group. The question names only one good thing: its own soap.`,
  ],
  [
    'Why does a fair question often have the answer "no opinion"?',
    [
      'Nobody is forced to choose a side',
      'The survey becomes shorter',
      'More people say yes',
      'The results are easier to draw',
    ],
    r`Some people do not know or do not mind.¶Without such an answer they pick a side by chance, and the result is wrong.`,
  ],
  [
    'A question is asked face to face by a teacher: "Do you do your homework?" Why may the answers be biased?',
    [
      'Students may not tell the teacher the truth',
      'Teachers ask too quickly',
      'The question is too long',
      'Homework cannot be counted',
    ],
    r`People like to give the answer that looks good to the person who asks.¶A paper without names gives more honest answers.`,
  ],
  [
    'Which change makes the question "Do you eat too much sugar?" fairer?',
    [
      'Ask how many spoons of sugar people eat each day',
      'Ask why people eat too much sugar',
      'Ask only people who eat sugar',
      'Ask it twice',
    ],
    r`"Too much" blames, and everybody understands it differently.¶Ask for something that can be counted, and judge later.`,
  ],
]);
mc(1, [
  [
    'In a survey, $90\\%$ say yes to "Should we save our beautiful trees?" What can you conclude?',
    [
      'Little, because the question pushes people to say yes',
      'That $90\\%$ of all people love trees',
      'That $10\\%$ of people hate trees',
      'That the trees will be saved',
    ],
    r`The word "beautiful" and the word "save" praise one side.¶So some people said yes because of the words, and the number is not fair.`,
  ],
  [
    'The same question is asked in two ways. In one $40\\%$ say yes, in the other $75\\%$. What does this show?',
    [
      'The words of a question can change the result',
      'One group did not tell the truth',
      'The samples were too large',
      'The second question is always the fair one',
    ],
    r`Both groups were asked about the same thing.¶Only the words were different, so the words made the difference.`,
  ],
  [
    'Which word makes this question biased: "Should the dangerous road be closed?"',
    ['Dangerous', 'Should', 'Road', 'Closed'],
    r`Take out one word at a time, and read the question again.¶One of them tells you already what to think.`,
  ],
  [
    'Which pair of questions asks the same thing, the first biased and the second fair?',
    [
      '"Is it not sad that the shop closes?" and "What do you think about the shop closing?"',
      '"Do you like the shop?" and "Do you dislike the shop?"',
      '"When does the shop close?" and "Why does the shop close?"',
      '"How far is the shop?" and "How big is the shop?"',
    ],
    r`The first must push people to one side, and the second must leave the answer open.¶The word "sad" tells you what to feel.`,
  ],
]);

lesson('106:6-2-0c');
num(
  2,
  [
    [300, 200, 50, 'girls', 'boys'],
    [480, 320, 40, 'adults', 'children'],
    [90, 210, 30, 'cars', 'bikes'],
    [350, 150, 60, 'men', 'women'],
  ],
  (a, b, n, x, y) => [
    `There are $${a}$ ${x} and $${b}$ ${y} in a group. A sample of $${n}$ must have them in the same proportion.¶How many ${x} should be in the sample?`,
    (a / (a + b)) * n,
    r`First find the whole group: $${a} + ${b} = ${a + b}$.¶The fraction of ${x} is $${fr(a, a + b)}$. Multiply it by the size of the sample, $${n}$.`,
    { units: [x] },
  ],
);
num(
  1,
  [
    [40, 60],
    [35, 80],
    [15, 200],
    [64, 50],
  ],
  (p, n) => [
    `$${p}\\%$ of the people in a village are under $18$. A sample of $${n}$ people must have the same proportion.¶How many people under $18$ should be in it?`,
    (p * n) / 100,
    r`The sample is a small copy of the village, so the percentage is the same.¶Work out $${p}\%$ of $${n}$: $${p} \div 100 \times ${n}$.`,
    { units: ['people'] },
  ],
);
num(
  2,
  [
    [40, 28, 60],
    [25, 15, 75],
    [30, 24, 70],
    [45, 36, 55],
  ],
  (p, k, q) => [
    `In a big group of teachers, $${p}\\%$ are men and $${q}\\%$ are women. A sample in the same proportion has $${k}$ men.¶How many women are in it?`,
    (k / p) * q,
    r`$${p}\%$ of the sample is $${k}$ people, so $1\%$ is $${k} \div ${p} = ${k / p}$.¶The women are $${q}\%$, so multiply by $${q}$.`,
    { units: ['women'] },
  ],
);
num(
  3,
  [
    [120, 180, 300, 50],
    [60, 100, 40, 20],
    [250, 350, 400, 40],
    [72, 108, 180, 30],
  ],
  (a, b, c, n) => [
    `The table of a club shows $${a}$ children, $${b}$ teenagers and $${c}$ adults. A sample of $${n}$ members must have the same proportions.¶How many teenagers should be in the sample?`,
    (b / (a + b + c)) * n,
    r`Add the three groups: $${a} + ${b} + ${c} = ${a + b + c}$.¶The teenagers are $${fr(b, a + b + c)}$ of the club. Multiply by $${n}$.`,
    { units: ['teenagers'] },
  ],
);

const bars = (title, cats, values, min, max, step, label) => ({
  kind: 'bars',
  title,
  categories: cats,
  y: { min, max, step, label, ...(min > 0 ? { zigzag: false } : {}) },
  series: [{ values }],
});
lesson('106:6-2-0d');
mc(
  1,
  [
    [
      'Visitors',
      ['Museum A', 'Museum B'],
      [520, 540],
      500,
      550,
      10,
      'twice as many people visit museum B',
    ],
    [
      'Price of a ticket',
      ['2025', '2026'],
      [82, 88],
      80,
      90,
      2,
      'the price is four times as high in 2026',
    ],
    [
      'Points',
      ['Red team', 'Blue team'],
      [205, 215],
      200,
      220,
      5,
      'the blue team has three times as many points',
    ],
    [
      'Rain in mm',
      ['March', 'April'],
      [44, 48],
      42,
      50,
      2,
      'it rained three times as much in April',
    ],
  ],
  (t, c, v, lo, hi, s, claim) => [
    `The chart makes you think that ${claim}. Why is it misleading?`,
    [
      'The vertical axis does not start at $0$',
      'The bars have different widths',
      'There are too few bars',
      'The numbers on the axis are not equally spaced',
    ],
    r`Read the two values on the axis: $${v[0]}$ and $${v[1]}$. They are nearly equal.¶Look at the lowest number on the axis. Only the tops of the bars are drawn, so a small difference looks big.`,
    { f: bars(t, c, v, lo, hi, s, t), c: { axis_from_zero: false } },
  ],
);
mc(1, [
  [
    'An advert says: "$8$ out of $10$ people like our juice." Only $10$ people were asked. What is the problem?',
    [
      'The sample is too small',
      '$8$ out of $10$ is less than half',
      'Juice cannot be counted',
      'They must ask exactly $100$ people',
    ],
    r`With $10$ people, one person more or less changes the result by $10\%$.¶Ask more people, chosen by chance, before you trust it.`,
  ],
  [
    'Ice cream sales and the number of sunburns go up in the same months. Does ice cream cause sunburn?',
    [
      'No, hot sunny weather can explain both',
      'Yes, they go up together',
      'Yes, but only in summer',
      'No, the numbers must be wrong',
    ],
    r`Two things can go up together without one causing the other.¶Look for a third thing that changes both of them.`,
  ],
  [
    'A shop says: "Sales have doubled!" Last week it sold $2$ chairs, this week $4$. Why can this mislead?',
    [
      'The numbers are very small',
      '$4$ is not double $2$',
      'A week is too long',
      'Chairs are not sold in pairs',
    ],
    r`The sentence is true, but it sounds like a great success.¶Always ask how many it was before.`,
  ],
  [
    'A newspaper says: "Crime is up by $50\\%$." What must you know before you worry?',
    [
      'How many crimes there were before',
      'How many pages the newspaper has',
      'The name of the town',
      'How many people read it',
    ],
    r`A percentage alone does not show a size.¶From $2$ to $3$ and from $2000$ to $3000$ are both up by $50\%$.`,
  ],
]);
mc(1, [
  [
    'The mean pay in a firm is $20\\,000$ pounds. The owner gets $150\\,000$, and the ten workers get much less. Which average is fairer for a worker?',
    ['The median', 'The mean', 'The range', 'The greatest value'],
    r`One very large number pulls the mean up, and nobody else earns that much.¶The middle value is not changed by it.`,
  ],
  [
    '"Our team won more games than last year, so we are better." They played $40$ games this year and $20$ last year. What should they compare?',
    [
      'The percentage of games won',
      'The number of games played',
      'The number of games lost',
      'The number of players',
    ],
    r`With twice as many games it is easier to win more of them.¶A fair comparison uses a part of the whole.`,
  ],
  [
    'A pie chart shows that $70\\%$ said yes. What important fact is missing?',
    [
      'How many people were asked',
      'How many degrees the circle has',
      'The colour of the sectors',
      'The percentage that said yes',
    ],
    r`A pie chart shows only shares.¶$70\%$ of $10$ people and $70\%$ of $10\,000$ people look the same.`,
  ],
  [
    '"Sales in June were higher than in May, so the new advert works." Why is this weak?',
    [
      'Something else could have changed too',
      'June is shorter than May',
      'Adverts never work',
      'Sales cannot be compared',
    ],
    r`The numbers went up after the advert, but that does not show why.¶The weather, a holiday or a lower price could be the reason.`,
  ],
]);
mc(1, [
  [
    'A chart uses a picture of a bag for each year. In 2026 the bag is twice as high and twice as wide as in 2025. Sales doubled. Why does it mislead?',
    [
      'The picture is four times as large',
      'The picture should be smaller',
      'Bags are not sold by year',
      'The two years are too close',
    ],
    r`When a picture is twice as high and also twice as wide, its area grows by $2 \times 2$.¶The eye sees the area, not the height.`,
  ],
  [
    'The numbers on an axis are $0$, $10$, $20$, $50$, $100$, equally far apart. What is wrong?',
    [
      'Equal steps on the axis do not show equal amounts',
      'The axis must end at $50$',
      'The axis must not start at $0$',
      'There are too many numbers',
    ],
    r`The step from $0$ to $10$ is as long as the step from $50$ to $100$.¶So the growth at the top looks smaller than it is.`,
  ],
  [
    'A line graph shows only the two best months of a year. Why can it mislead?',
    [
      'The other months are hidden',
      'Two months are too many',
      'A line graph needs bars',
      'Months cannot be compared',
    ],
    r`Somebody chose what you can see.¶The ten months that are left out may tell another story.`,
  ],
  [
    'Which conclusion is fair, when $30$ of $60$ people in a random sample have a bike?',
    [
      'About half of the people in the town may have a bike',
      'Exactly half of all people have a bike',
      'Everybody should have a bike',
      'Most people have a bike',
    ],
    r`A sample gives an estimate for the whole group, not an exact number.¶$30$ of $60$ is a half, so "most" is wrong.`,
  ],
]);

lesson('112:12-1-0a');
num(
  1,
  [
    [0.35, 0.2],
    [0.15, 0.6],
    [0.42, 0.33],
    [0.08, 0.5],
  ],
  (a, b) => [
    `A team wins with a probability of $${a}$ and draws with a probability of $${b}$.¶Work out the probability that it does not lose.`,
    R(a + b),
    r`Not losing means winning or drawing. The two cannot happen together, so add their probabilities.¶$${a} + ${b} = ${R(a + b)}$.`,
  ],
);

lesson('112:12-2-0a');
mc(
  1,
  [
    ['A coin is flipped and a die is rolled.', 'Independent', 'The coin does not change the die.'],
    [
      'Two balls are taken from a bag, one after the other, and the first is not put back.',
      'Not independent',
      'After the first ball the bag holds other balls than before.',
    ],
    [
      'A card is taken, looked at and put back. Then a second card is taken.',
      'Independent',
      'The card is put back, so the pack is the same as before.',
    ],
    [
      'Two students are chosen from a class, one after the other.',
      'Not independent',
      'The first student cannot be chosen again, so the chances of the others change.',
    ],
  ],
  (s, a, why) => [
    `${s} Are the two results independent?`,
    [
      a === 'Independent'
        ? 'Yes, the first does not change the second'
        : 'No, the first changes the second',
      a === 'Independent'
        ? 'No, the first changes the second'
        : 'Yes, the first does not change the second',
      'Yes, because they happen at different times',
      'No, because they cannot both happen',
    ],
    `Two events are independent when the result of one does not change the probability of the other.¶${why}`,
  ],
);
num(
  1,
  [
    [4, 6],
    [3, 5],
    [7, 2],
    [5, 8],
  ],
  (a, b) => {
    const { a: v, k } = frac(a, a + b);
    return [
      `A bag holds $${a}$ red and $${b}$ blue balls. Farah takes a red ball and puts it back. Then she takes a ball again.¶Work out the probability that the second ball is red. Give your answer as a fraction.`,
      v,
      r`The first ball is put back, so the bag is the same as before. The two results are independent.¶There are $${a}$ red balls out of $${a + b}$.`,
      k,
    ];
  },
);
mc(1, [
  [
    'A fair coin shows heads five times in a row. What is the probability of heads on the next flip?',
    [r`$\frac{1}{2}$`, r`Less than $\frac{1}{2}$`, r`More than $\frac{1}{2}$`, '$0$'],
    r`The coin does not remember the flips before.¶Each flip is independent of the others.`,
  ],
  [
    'Two events cannot happen together, and each of them is possible. Are they independent?',
    [
      'No, when one happens the other is impossible',
      'Yes, they have nothing in common',
      'Yes, they never meet',
      'You need their probabilities',
    ],
    r`Ask whether one result changes the chance of the other.¶When the first happens, the probability of the second falls to $0$. That is a change.`,
  ],
  [
    'The probability of rain today is $0.3$. When it rains today, the probability of rain tomorrow is $0.6$, otherwise it is $0.2$. Are the two days independent?',
    [
      'No, rain today changes the chance for tomorrow',
      'Yes, they are different days',
      r`Yes, because $0.3 \times 2 = 0.6$`,
      'No, because both can have rain',
    ],
    r`Compare the chance for tomorrow in the two cases.¶It is $0.6$ in one and $0.2$ in the other.`,
  ],
  [
    'Which two events are independent?',
    [
      'You roll a six, and it is a Monday',
      'It rains, and the street is wet',
      'You miss the bus, and you are late',
      'You draw the last red ball, and you draw another red ball',
    ],
    r`Look for the pair in which one does not change the other.¶Rain makes the street wet, a missed bus makes you late, and no red ball is left after the last one.`,
  ],
]);
num(
  2,
  [
    [5, 6],
    [4, 4],
    [8, 3],
    [6, 9],
  ],
  (a, b) => {
    const { a: v, k } = frac(a - 1, a + b - 1);
    return [
      `A box holds $${a}$ dates and $${b}$ figs. Adel takes a date and eats it. Then he takes another fruit without looking.¶Work out the probability that it is a date too. Give your answer as a fraction.`,
      v,
      r`The first date is gone, so the results are not independent: there is one date fewer and one fruit fewer.¶Now there are $${a - 1}$ dates out of $${a + b - 1}$ pieces of fruit.`,
      k,
    ];
  },
);

lesson('112:12-4-0a');
num(
  1,
  [
    [40, 200, 0.2],
    [66, 120, 0.55],
    [18, 50, 0.36],
    [75, 300, 0.25],
  ],
  (k, n, v) => [
    `A drawing pin is thrown $${n}$ times. It lands point up $${k}$ times.¶Work out the relative frequency of "point up". Give your answer as a decimal.`,
    v,
    r`The relative frequency is the number of times it happened, divided by the number of tries.¶$${k} \div ${n} = ${v}$.`,
    { form: 'decimal' },
  ],
);
mc(1, [
  [
    'A fair die is rolled many times. What happens to the relative frequency of a six?',
    [
      r`It gets nearer to $\frac{1}{6}$`,
      'It gets nearer to $0$',
      'It gets nearer to $1$',
      r`It is exactly $\frac{1}{6}$ after $6$ rolls`,
    ],
    r`At first chance makes it jump up and down.¶After many rolls it settles near the probability. It need not be exact.`,
  ],
  [
    'Three students throw the same cup. Ali throws it $20$ times, Hana $50$ times and Omar $500$ times. Whose relative frequency is the best estimate?',
    ['Omar', 'Ali', 'Hana', 'All are equally good'],
    r`The more tries there are, the less chance can disturb the result.¶Compare the numbers of throws.`,
  ],
  [
    'A coin is flipped $1000$ times and shows heads $720$ times. What is the best conclusion?',
    [
      'The coin is probably not fair',
      'The coin is fair',
      'The next flip is tails',
      'The coin always shows heads',
    ],
    r`A fair coin should show heads about $500$ times.¶After so many flips, a difference of more than $200$ is hardly chance.`,
  ],
  [
    'A fair coin is flipped $10$ times and shows heads $7$ times. What can you say?',
    [
      'This can easily happen with a fair coin',
      'The coin is not fair',
      'The next three flips are tails',
      'The probability of heads is $0.7$',
    ],
    r`In ten flips the number of heads is often not exactly five.¶Only many more flips would show whether something is wrong.`,
  ],
]);
num(
  2,
  [
    [0.24, 50, 250],
    [0.35, 40, 200],
    [0.6, 25, 400],
    [0.15, 80, 600],
  ],
  (p, n, m) => [
    `In the first $${n}$ tries of an experiment the relative frequency of a win is $${p}$.¶About how many wins do you expect in $${m}$ tries?`,
    R(p * m),
    r`Use the relative frequency as an estimate of the probability.¶Multiply it by the number of tries: $${p} \times ${m} = ${R(p * m)}$.`,
    { units: ['wins'] },
  ],
);
