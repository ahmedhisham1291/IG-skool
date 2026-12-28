// The one-topic lesson plan of the course, book by book (docs/adr/0112).
// Section numbers and titles are the books' own; lesson titles, ideas and splits are ours.
// `from` names the old lesson folder (under content/year-8) whose video already teaches the
// idea: its questions and notes feed the lesson, and its video is the recap item of the group.
// `rich` names the branch of a pilot rich video of that one idea (not yet in content/).

const L = (letter, title, idea, extra = {}) => ({ letter, title, idea, ...extra });

const F11 = '01-integers/1-1-factors-multiples-primes';
const F12 = '01-integers/1-2-multiplying-dividing-integers';
const F13 = '01-integers/1-3-square-cube-roots';
const F14 = '01-integers/1-4-indices';
const F21 = '02-expressions-formulae-and-equations/2-1-constructing-expressions';
const F210 = '02-expressions-formulae-and-equations/2-10-constructing-and-solving-equations';
const F212 = '02-expressions-formulae-and-equations/2-12-inequalities';
const F212b = '02-expressions-formulae-and-equations/2-12-inequalities-part-2';
const F42 = '04-decimals/4-2-multiplying-decimals';
const F43 = '04-decimals/4-3-dividing-by-decimals';
const F56 = '05-angles-and-constructions/5-6-constructions';
const F56b = '05-angles-and-constructions/5-6-constructions-part-2';
const F61 = '06-collecting-data/6-1-data-collection';
const F62 = '06-collecting-data/6-2-sampling';
const F63 = '06-collecting-data/6-3-sampling-part-2';
const F71 = '07-fractions/7-1-fractions-and-recurring-decimals';
const F79 = '07-fractions/7-9-making-fraction-calculations-easier';
const F79b = '07-fractions/7-9-making-fraction-calculations-easier-part-2';
const F81 = '08-shapes-and-symmetry/8-1-quadrilaterals-and-polygons';
const F82 = '08-shapes-and-symmetry/8-2-circumference-of-a-circle';
const F83 = '08-shapes-and-symmetry/8-3-area-of-a-circle';
const F84 = '08-shapes-and-symmetry/8-4-3d-shapes';
const F91 = '09-sequences-and-functions/9-1-generating-sequences';
const F93 = '09-sequences-and-functions/9-3-using-the-nth-term';
const F93b = '09-sequences-and-functions/9-3-using-the-nth-term-part-2';
const F94 = '09-sequences-and-functions/9-4-representing-functions';
const G1 = '11-graphs/11-1-functions';
const G2 = '11-graphs/11-2-plotting-graphs';
const G3 = '11-graphs/11-3-gradient-and-intercept';
const G4 = '11-graphs/11-4-interpreting-graphs';
const P1 = '14-position-and-transformation/14-1-bearings';
const P9 = '14-position-and-transformation/14-9-enlarging-shapes';
const V4 = '15-distance-area-and-volume/15-4-calculating-the-volume-of-prisms';
const V4b = '15-distance-area-and-volume/15-4-calculating-the-volume-of-prisms-part-2';
const V5 =
  '15-distance-area-and-volume/15-5-calculating-the-surface-area-of-triangular-prisms-pyramids-and-cylinders';
const D9 = '16-interpreting-and-discussing-results/16-9-representing-data';

export const OLD = {
  F11,
  F12,
  F13,
  F14,
  F21,
  F210,
  F212,
  F212b,
  F42,
  F43,
  F56,
  F56b,
  F61,
  F62,
  F63,
  F71,
  F79,
  F79b,
  F81,
  F82,
  F83,
  F84,
  F91,
  F93,
  F93b,
  F94,
  G1,
  G2,
  G3,
  G4,
  P1,
  P9,
  V4,
  V4b,
  V5,
  D9,
};

const one = (letter, title, idea, from) => [L(letter, title, idea, from ? { from } : {})];

// Learner 7: no old lessons, so no recaps and no questions yet. Perimeter is used throughout the
// book (2.2 formulae, 8 shapes, 15 area) but has no numbered section; by the owner's decision of
// 20 Dec its one-topic lesson opens chapter 15, "Shapes, area and volume" (`section: '15.0'`).
const LEARNER_7 = {
  book: 'Learner 7',
  units: [
    {
      number: 1,
      title: 'Integers',
      sections: [
        {
          number: '1.1',
          title: 'Adding and subtracting integers',
          lessons: one(
            'a',
            'Adding and subtracting integers',
            'Add and subtract positive and negative integers on a number line.',
          ),
        },
        {
          number: '1.2',
          title: 'Multiplying and dividing integers',
          lessons: one(
            'a',
            'Multiplying and dividing integers',
            'Multiply and divide an integer by a positive or negative integer.',
          ),
        },
        {
          number: '1.3',
          title: 'Lowest common multiples',
          lessons: one(
            'a',
            'Lowest common multiples',
            'Find the lowest common multiple of two numbers by listing.',
          ),
        },
        {
          number: '1.4',
          title: 'Highest common factors',
          lessons: one(
            'a',
            'Highest common factors',
            'Find the highest common factor of two numbers by listing.',
          ),
        },
        {
          number: '1.5',
          title: 'Tests for divisibility',
          lessons: one(
            'a',
            'Tests for divisibility',
            'Use divisibility tests to find factors of large numbers.',
          ),
        },
        {
          number: '1.6',
          title: 'Square roots and cube roots',
          lessons: [
            L(
              'a',
              'Square numbers and square roots',
              'Know square numbers and their square roots.',
            ),
            L('b', 'Cube numbers and cube roots', 'Know cube numbers and their cube roots.'),
          ],
        },
      ],
    },
    {
      number: 2,
      title: 'Expressions, formulae and equations',
      sections: [
        {
          number: '2.1',
          title: 'Constructing expressions',
          lessons: one(
            'a',
            'Writing expressions',
            'Use a letter for an unknown and write an expression.',
          ),
        },
        {
          number: '2.2',
          title: 'Using expressions and formulae',
          lessons: [
            L(
              'a',
              'Substituting into expressions',
              'Put numbers into an expression and work it out.',
            ),
            L('b', 'Writing and using formulae', 'Write a formula from words and use it.'),
          ],
        },
        {
          number: '2.3',
          title: 'Collecting like terms',
          lessons: one(
            'a',
            'Collecting like terms',
            'Simplify an expression by collecting like terms.',
          ),
        },
        {
          number: '2.4',
          title: 'Expanding brackets',
          lessons: one(
            'a',
            'Expanding brackets',
            'Multiply every term in a bracket by the term outside.',
          ),
        },
        {
          number: '2.5',
          title: 'Constructing and solving equations',
          lessons: one(
            'a',
            'Solving simple equations',
            'Write and solve a one-step or two-step equation.',
          ),
        },
        {
          number: '2.6',
          title: 'Inequalities',
          lessons: one(
            'a',
            'Inequalities',
            'Use a letter and an inequality sign for a range of numbers.',
          ),
        },
      ],
    },
    {
      number: 3,
      title: 'Place value and rounding',
      sections: [
        {
          number: '3.1',
          title: 'Multiplying and dividing by powers of 10',
          lessons: one(
            'a',
            'Powers of 10',
            'Multiply and divide whole numbers and decimals by 10, 100 and 1000.',
          ),
        },
        {
          number: '3.2',
          title: 'Rounding',
          lessons: one(
            'a',
            'Rounding to decimal places',
            'Round a number to a given number of decimal places.',
          ),
        },
      ],
    },
    {
      number: 4,
      title: 'Decimals',
      sections: [
        {
          number: '4.1',
          title: 'Ordering decimals',
          lessons: one('a', 'Ordering decimals', 'Compare and order decimals.'),
        },
        {
          number: '4.2',
          title: 'Adding and subtracting decimals',
          lessons: one(
            'a',
            'Adding and subtracting decimals',
            'Add and subtract decimals mentally and on paper.',
          ),
        },
        {
          number: '4.3',
          title: 'Multiplying decimals',
          lessons: one(
            'a',
            'Multiplying a decimal by a whole number',
            'Multiply a decimal by a whole number.',
          ),
        },
        {
          number: '4.4',
          title: 'Dividing decimals',
          lessons: one(
            'a',
            'Dividing a decimal by a whole number',
            'Divide a decimal by a whole number with short division.',
          ),
        },
        {
          number: '4.5',
          title: 'Making decimal calculations easier',
          lessons: one(
            'a',
            'Making decimal calculations easier',
            'Choose a method that makes a decimal calculation easier.',
          ),
        },
      ],
    },
    {
      number: 5,
      title: 'Angles and constructions',
      sections: [
        {
          number: '5.1',
          title: 'A sum of 360°',
          lessons: [
            L(
              'a',
              'Angles around a point',
              'Use the fact that angles around a point add up to 360°.',
            ),
            L(
              'b',
              'Angles in a quadrilateral',
              'Use the fact that the angles of a quadrilateral add up to 360°.',
            ),
          ],
        },
        {
          number: '5.2',
          title: 'Intersecting lines',
          lessons: one(
            'a',
            'Intersecting and parallel lines',
            'Find angles where lines cross and on parallel lines.',
          ),
        },
        {
          number: '5.3',
          title: 'Drawing lines and quadrilaterals',
          lessons: one(
            'a',
            'Drawing lines and quadrilaterals',
            'Draw perpendicular and parallel lines and quadrilaterals accurately.',
          ),
        },
      ],
    },
    {
      number: 6,
      title: 'Collecting data',
      sections: [
        {
          number: '6.1',
          title: 'Conducting an investigation',
          lessons: one(
            'a',
            'Statistical questions',
            'Plan how to collect data to answer a statistical question.',
          ),
        },
        {
          number: '6.2',
          title: 'Taking a sample',
          lessons: one('a', 'Taking a sample', 'Take a sample and see how its size matters.'),
        },
      ],
    },
    {
      number: 7,
      title: 'Fractions',
      sections: [
        {
          number: '7.1',
          title: 'Ordering fractions',
          lessons: one('a', 'Ordering fractions', 'Compare and order fractions.'),
        },
        {
          number: '7.2',
          title: 'Adding mixed numbers',
          lessons: one('a', 'Adding mixed numbers', 'Add two mixed numbers.'),
        },
        {
          number: '7.3',
          title: 'Multiplying fractions',
          lessons: one('a', 'Multiplying fractions', 'Multiply two proper fractions.'),
        },
        {
          number: '7.4',
          title: 'Dividing fractions',
          lessons: one('a', 'Dividing fractions', 'Divide one proper fraction by another.'),
        },
        {
          number: '7.5',
          title: 'Making fraction calculations easier',
          lessons: one(
            'a',
            'Making fraction calculations easier',
            'Choose a method that makes a fraction calculation easier.',
          ),
        },
      ],
    },
    {
      number: 8,
      title: 'Shapes and symmetry',
      sections: [
        {
          number: '8.1',
          title: 'Identifying the symmetry of 2D shapes',
          lessons: [
            L('a', 'Line symmetry', 'Find the lines of symmetry of a shape.'),
            L('b', 'Rotational symmetry', 'Find the order of rotational symmetry of a shape.'),
          ],
        },
        {
          number: '8.2',
          title: 'Circles and polygons',
          lessons: [
            L('a', 'Parts of a circle', 'Name the parts of a circle.'),
            L('b', 'Regular polygons', 'Recognise, describe and sketch regular polygons.'),
          ],
        },
        {
          number: '8.3',
          title: 'Recognising congruent shapes',
          lessons: one('a', 'Congruent shapes', 'Tell whether two shapes are congruent.'),
        },
        {
          number: '8.4',
          title: '3D shapes',
          lessons: one(
            'a',
            '3D shapes and their views',
            'Describe a 3D shape and draw its front, side and top views.',
          ),
        },
      ],
    },
    {
      number: 9,
      title: 'Sequences and functions',
      sections: [
        {
          number: '9.1',
          title: 'Generating sequences (1)',
          lessons: one('a', 'Term-to-term rules', 'Use a term-to-term rule to make a sequence.'),
        },
        {
          number: '9.2',
          title: 'Generating sequences (2)',
          lessons: one(
            'a',
            'Sequences of patterns',
            'Find the term-to-term rule of a sequence of patterns.',
          ),
        },
        {
          number: '9.3',
          title: 'Using the nth term',
          lessons: one('a', 'The nth term', 'Use algebra to describe the nth term of a sequence.'),
        },
        {
          number: '9.4',
          title: 'Representing simple functions',
          lessons: one(
            'a',
            'Function machines',
            'Work out inputs and outputs of a function machine.',
          ),
        },
      ],
    },
    {
      number: 10,
      title: 'Percentages',
      sections: [
        {
          number: '10.1',
          title: 'Fractions, decimals and percentages',
          lessons: one(
            'a',
            'Fractions, decimals and percentages',
            'Change between fractions, decimals and percentages.',
          ),
        },
        {
          number: '10.2',
          title: 'Percentages large and small',
          lessons: one(
            'a',
            'Percentages large and small',
            'Use percentages below 1% and above 100%.',
          ),
        },
      ],
    },
    {
      number: 11,
      title: 'Graphs',
      sections: [
        {
          number: '11.1',
          title: 'Functions',
          lessons: one(
            'a',
            'Linear functions',
            'Describe a situation in words or as a linear function.',
          ),
        },
        {
          number: '11.2',
          title: 'Graphs of functions',
          lessons: one(
            'a',
            'Plotting a linear graph',
            'Plot the graph of a linear function from a table.',
          ),
        },
        {
          number: '11.3',
          title: 'Lines parallel to the axes',
          lessons: one(
            'a',
            'Lines parallel to the axes',
            'Recognise lines such as x = 2 and y = −1.',
          ),
        },
        {
          number: '11.4',
          title: 'Interpreting graphs',
          lessons: one('a', 'Rates of change', 'Read a graph that shows a rate of change.'),
        },
      ],
    },
    {
      number: 12,
      title: 'Ratio and proportion',
      sections: [
        {
          number: '12.1',
          title: 'Simplifying ratios',
          lessons: one('a', 'Simplifying ratios', 'Simplify and compare ratios.'),
        },
        {
          number: '12.2',
          title: 'Sharing in a ratio',
          lessons: one(
            'a',
            'Sharing in a ratio',
            'Divide an amount in two parts in a given ratio.',
          ),
        },
        {
          number: '12.3',
          title: 'Using direct proportion',
          lessons: one(
            'a',
            'The unitary method',
            'Solve a direct proportion problem by finding one unit first.',
          ),
        },
      ],
    },
    {
      number: 13,
      title: 'Probability',
      sections: [
        {
          number: '13.1',
          title: 'The probability scale',
          lessons: one('a', 'The probability scale', 'Place a probability on a scale from 0 to 1.'),
        },
        {
          number: '13.2',
          title: 'Mutually exclusive outcomes',
          lessons: one(
            'a',
            'Equally likely outcomes',
            'Find a theoretical probability from equally likely outcomes.',
          ),
        },
        {
          number: '13.3',
          title: 'Experimental probabilities',
          lessons: one(
            'a',
            'Experimental probabilities',
            'Estimate a probability from an experiment.',
          ),
        },
      ],
    },
    {
      number: 14,
      title: 'Position and transformation',
      sections: [
        {
          number: '14.1',
          title: 'Maps and plans',
          lessons: one(
            'a',
            'Scales on maps and plans',
            'Use a scale to change between drawing and real lengths.',
          ),
        },
        {
          number: '14.2',
          title: 'The distance between two points',
          lessons: one(
            'a',
            'Distance between two points',
            'Find the distance between two points on a horizontal or vertical line.',
          ),
        },
        {
          number: '14.3',
          title: 'Translating 2D shapes',
          lessons: one('a', 'Translations', 'Find the coordinates of a shape after a translation.'),
        },
        {
          number: '14.4',
          title: 'Reflecting shapes',
          lessons: one(
            'a',
            'Reflections in the axes',
            'Reflect a shape in the x-axis or the y-axis.',
          ),
        },
        {
          number: '14.5',
          title: 'Rotating shapes',
          lessons: one('a', 'Rotations', 'Rotate a shape 90° or 180° about a centre.'),
        },
        {
          number: '14.6',
          title: 'Enlarging shapes',
          lessons: one('a', 'Enlargements', 'Enlarge a shape by a whole-number scale factor.'),
        },
      ],
    },
    {
      number: 15,
      title: 'Shapes, area and volume',
      sections: [
        {
          number: '15.0',
          title: 'Perimeter',
          lessons: [
            L('a', 'Perimeter', 'Find the perimeter: the distance all the way round a shape.', {
              rich: 'w185-perimeter-rich',
            }),
          ],
        },
        {
          number: '15.1',
          title: 'Converting between units for area',
          lessons: one('a', 'Units of area', 'Convert between mm², cm² and m².'),
        },
        {
          number: '15.2',
          title: 'Using hectares',
          lessons: one('a', 'Hectares', 'Convert between hectares and square metres.'),
        },
        {
          number: '15.3',
          title: 'The area of a triangle',
          lessons: one(
            'a',
            'Area of a triangle',
            'Work out the area of a triangle as half base times height.',
          ),
        },
        {
          number: '15.4',
          title: 'Calculating the volume of cubes and cuboids',
          lessons: one('a', 'Volume of a cuboid', 'Work out the volume of a cube or cuboid.'),
        },
        {
          number: '15.5',
          title: 'Calculating the surface area of cubes and cuboids',
          lessons: one(
            'a',
            'Surface area of a cuboid',
            'Work out the surface area of a cube or cuboid.',
          ),
        },
      ],
    },
    {
      number: 16,
      title: 'Interpreting results',
      sections: [
        {
          number: '16.1',
          title: 'Two-way tables',
          lessons: one('a', 'Two-way tables', 'Draw and read a two-way table.'),
        },
        {
          number: '16.2',
          title: 'Dual and compound bar charts',
          lessons: one(
            'a',
            'Dual and compound bar charts',
            'Draw and read dual and compound bar charts.',
          ),
        },
        {
          number: '16.3',
          title: 'Pie charts and waffle diagrams',
          lessons: one(
            'a',
            'Pie charts and waffle diagrams',
            'Draw and read pie charts and waffle diagrams.',
          ),
        },
        {
          number: '16.4',
          title: 'Infographics',
          lessons: one('a', 'Infographics', 'Read and draw an infographic.'),
        },
        {
          number: '16.5',
          title: 'Representing data',
          lessons: one('a', 'Choosing a diagram', 'Choose how to represent a set of data.'),
        },
        {
          number: '16.6',
          title: 'Using statistics',
          lessons: one(
            'a',
            'Averages and range',
            'Describe data with the mode, median, mean and range.',
          ),
        },
      ],
    },
  ],
};

export const BOOKS = [
  LEARNER_7,
  {
    book: 'Learner 8',
    units: [
      {
        number: 1,
        title: 'Integers',
        sections: [
          {
            number: '1.1',
            title: 'Factors, multiples and primes',
            lessons: [
              L('a', 'Factors', 'Find every factor of a number, in pairs.', { from: F11 }),
              L(
                'b',
                'Multiples',
                'List the multiples of a number and test whether a number is one.',
                { from: F11 },
              ),
              L(
                'c',
                'Prime numbers',
                'Tell whether a number is prime: it has exactly two factors.',
                { from: F11 },
              ),
              L('d', 'Prime factors', 'Write a number as a product of primes, in index form.', {
                from: F11,
              }),
              L(
                'e',
                'Highest common factor',
                'Find the HCF of two numbers from their prime factors.',
                { from: F11 },
              ),
              L(
                'f',
                'Lowest common multiple',
                'Find the LCM of two numbers from their prime factors.',
                { from: F11 },
              ),
            ],
          },
          {
            number: '1.2',
            title: 'Multiplying and dividing integers',
            lessons: [
              L(
                'a',
                'Multiplying integers',
                'Multiply two integers, including two negatives, with the sign rules.',
                { from: F12 },
              ),
              L('b', 'Dividing integers', 'Divide integers as the inverse of multiplying.', {
                from: F12,
              }),
              L(
                'c',
                'Order of operations with integers',
                'Work out a calculation with negatives, brackets and indices in the right order.',
                { from: F12 },
              ),
            ],
          },
          {
            number: '1.3',
            title: 'Square roots and cube roots',
            lessons: [
              L(
                'a',
                'Squares and square roots',
                'Square an integer and find both square roots of a number.',
                { from: F13 },
              ),
              L(
                'b',
                'Cubes and cube roots',
                'Cube an integer and find a cube root, positive or negative.',
                { from: F13 },
              ),
              L(
                'c',
                'Types of number',
                'Sort numbers into natural numbers, integers and rational numbers.',
                { from: F13 },
              ),
            ],
          },
          {
            number: '1.4',
            title: 'Indices',
            lessons: [
              L(
                'a',
                'Powers and the zero index',
                'Write a number as a power and know that a number to the power zero is 1.',
                { from: F14 },
              ),
              L(
                'b',
                'Multiplying powers',
                'Multiply powers of the same number by adding the indices.',
                { from: F14 },
              ),
              L(
                'c',
                'Dividing powers',
                'Divide powers of the same number by subtracting the indices.',
                { from: F14 },
              ),
            ],
          },
        ],
      },
      {
        number: 2,
        title: 'Expressions, formulae and equations',
        sections: [
          {
            number: '2.1',
            title: 'Constructing expressions',
            lessons: [
              L(
                'a',
                'Writing expressions',
                'Write an expression from words, with a letter for the unknown.',
                { from: F21 },
              ),
              L(
                'b',
                'Order of operations in expressions',
                'Use brackets and the order of operations correctly in an expression.',
                { from: F21 },
              ),
            ],
          },
          {
            number: '2.2',
            title: 'Using expressions and formulae',
            lessons: [
              L(
                'a',
                'Substituting into formulae',
                'Put numbers into a formula and work out its value.',
              ),
              L('b', 'Writing a formula', 'Write a formula for a situation given in words.'),
              L(
                'c',
                'Changing the subject',
                'Rearrange a formula to make another letter the subject.',
              ),
            ],
          },
          {
            number: '2.3',
            title: 'Expanding brackets',
            lessons: [
              L(
                'a',
                'Expanding a bracket',
                'Multiply every term inside a bracket by the term outside.',
              ),
              L(
                'b',
                'Expanding and simplifying',
                'Expand brackets in one expression and collect like terms.',
              ),
            ],
          },
          {
            number: '2.4',
            title: 'Factorising',
            lessons: one('a', 'Factorising', 'Take the highest common factor outside a bracket.'),
          },
          {
            number: '2.5',
            title: 'Constructing and solving equations',
            lessons: [
              L(
                'a',
                'Solving equations',
                'Solve a two-step equation by doing the same to both sides.',
                { from: F210, rich: 'w188-equations-rich' },
              ),
              L(
                'b',
                'Equations with brackets',
                'Solve an equation with a bracket, expanding first or dividing first.',
                { from: F210 },
              ),
              L(
                'c',
                'Writing equations',
                'Write an equation from a problem or a shape and solve it.',
                { from: F210 },
              ),
            ],
          },
          {
            number: '2.6',
            title: 'Inequalities',
            lessons: [
              L(
                'a',
                'Inequalities on a number line',
                'Read and draw an inequality with open and closed circles.',
                { from: F212 },
              ),
              L(
                'b',
                'Two-sided inequalities',
                'List the integers that satisfy a two-sided inequality.',
                { from: F212 },
              ),
              L(
                'c',
                'Joining inequalities',
                'Write two inequalities as one, or as an equivalent one.',
                { from: F212 },
              ),
            ],
          },
        ],
      },
      {
        number: 3,
        title: 'Place value and rounding',
        sections: [
          {
            number: '3.1',
            title: 'Multiplying and dividing by 0.1 and 0.01',
            lessons: [
              L(
                'a',
                'Multiplying by 0.1 and 0.01',
                'Multiply by 0.1 or 0.01 as dividing by 10 or 100.',
              ),
              L(
                'b',
                'Dividing by 0.1 and 0.01',
                'Divide by 0.1 or 0.01 as multiplying by 10 or 100.',
              ),
            ],
          },
          {
            number: '3.2',
            title: 'Rounding',
            lessons: one(
              'a',
              'Significant figures',
              'Round a number to a given number of significant figures.',
            ),
          },
        ],
      },
      {
        number: 4,
        title: 'Decimals',
        sections: [
          {
            number: '4.1',
            title: 'Ordering decimals',
            lessons: one(
              'a',
              'Ordering decimals',
              'Put decimals in order by comparing place by place.',
            ),
          },
          {
            number: '4.2',
            title: 'Multiplying decimals',
            lessons: [
              L(
                'a',
                'Multiplying decimals',
                'Multiply as whole numbers, then place the point by counting decimal places.',
                { from: F42, rich: 'w186-multiplying-rich' },
              ),
              L('b', 'Using a known product', 'Use one product to work out related products.', {
                from: F42,
              }),
            ],
          },
          {
            number: '4.3',
            title: 'Dividing by decimals',
            lessons: [
              L(
                'a',
                'Dividing by a decimal',
                'Change a division by a decimal into an equal division by a whole number.',
                { from: F43 },
              ),
              L(
                'b',
                'Bigger or smaller after dividing',
                'Say whether dividing by a decimal makes a number bigger or smaller.',
                { from: F43 },
              ),
            ],
          },
          {
            number: '4.4',
            title: 'Making decimal calculations easier',
            lessons: one(
              'a',
              'Making decimal calculations easier',
              'Choose a strategy that makes a decimal calculation easier.',
            ),
          },
        ],
      },
      {
        number: 5,
        title: 'Angles and constructions',
        sections: [
          {
            number: '5.1',
            title: 'Parallel lines',
            lessons: [
              L(
                'a',
                'Vertically opposite angles',
                'Use the fact that vertically opposite angles are equal.',
              ),
              L(
                'b',
                'Angles and parallel lines',
                'Find corresponding and alternate angles on parallel lines.',
              ),
            ],
          },
          {
            number: '5.2',
            title: 'The exterior angle of a triangle',
            lessons: one(
              'a',
              'The exterior angle of a triangle',
              'Use the fact that an exterior angle equals the two opposite interior angles.',
            ),
          },
          {
            number: '5.3',
            title: 'Constructions',
            lessons: [
              L(
                'a',
                'The perpendicular bisector',
                'Construct the perpendicular bisector of a line with compasses.',
                { from: F56 },
              ),
              L('b', 'The angle bisector', 'Construct the bisector of an angle with compasses.', {
                from: F56,
              }),
              L(
                'c',
                'Triangles from three sides',
                'Construct a triangle when you know its three sides.',
                { from: F56 },
              ),
              L(
                'd',
                'Triangles from sides and angles',
                'Construct a triangle from two sides and an angle, or two angles and a side.',
                { from: F56 },
              ),
              L(
                'e',
                'Right-angled triangles',
                'Construct a right-angled triangle from its hypotenuse and one side.',
                { from: F56b },
              ),
            ],
          },
        ],
      },
      {
        number: 6,
        title: 'Collecting data',
        sections: [
          {
            number: '6.1',
            title: 'Data collection',
            lessons: [
              L(
                'a',
                'Planning an investigation',
                'Decide which data answers a set of linked questions.',
                { from: F61 },
              ),
              L('b', 'Types of data', 'Tell discrete, continuous and categorical data apart.', {
                from: F61,
              }),
              L('c', 'Collecting the data', 'Choose a method and design a data collection sheet.', {
                from: F61,
              }),
              L('d', 'Grouping data', 'Group data in classes with clear boundaries.', {
                from: F61,
              }),
            ],
          },
          {
            number: '6.2',
            title: 'Sampling',
            lessons: [
              L(
                'a',
                'Population and sample',
                'Say what the population is and what makes a sample representative.',
                { from: F62 },
              ),
              L(
                'b',
                'Choosing a sample',
                'Describe ways to choose a sample, with advantages and disadvantages.',
                { from: F62 },
              ),
              L(
                'c',
                'Systematic samples',
                'Choose a systematic sample by taking every kth member.',
                { from: F62 },
              ),
              L(
                'd',
                'Comparing sampling methods',
                'Weigh the advantages and disadvantages of a sampling method.',
                { from: F62 },
              ),
              L(
                'e',
                'Does the sample support the conjecture?',
                'Say whether the results of a sample support a conjecture, and why samples differ.',
              ),
            ],
          },
        ],
      },
      {
        number: 7,
        title: 'Fractions',
        sections: [
          {
            number: '7.1',
            title: 'Fractions and recurring decimals',
            lessons: [
              L('a', 'Fractions to decimals', 'Change a fraction to a decimal by dividing.', {
                from: F71,
              }),
              L('b', 'Recurring decimals', 'Write a recurring decimal with dot notation.', {
                from: F71,
              }),
            ],
          },
          {
            number: '7.2',
            title: 'Ordering fractions',
            lessons: one('a', 'Ordering fractions', 'Order positive and negative fractions.'),
          },
          {
            number: '7.3',
            title: 'Subtracting mixed numbers',
            lessons: one(
              'a',
              'Subtracting mixed numbers',
              'Subtract one mixed number from another.',
            ),
          },
          {
            number: '7.4',
            title: 'Multiplying an integer by a mixed number',
            lessons: one(
              'a',
              'Multiplying by a mixed number',
              'Multiply an integer by a mixed number by partitioning.',
            ),
          },
          {
            number: '7.5',
            title: 'Dividing an integer by a fraction',
            lessons: one(
              'a',
              'Dividing by a fraction',
              'Divide an integer by a proper fraction.',
              F79,
            ),
          },
          {
            number: '7.6',
            title: 'Making fraction calculations easier',
            lessons: [
              L(
                'a',
                'Adding and subtracting fractions mentally',
                'Add or subtract fractions quickly with a common denominator.',
                { from: F79 },
              ),
              L(
                'b',
                'Reordering to make wholes',
                'Reorder a calculation so that fractions make whole numbers.',
                { from: F79 },
              ),
              L(
                'c',
                'The distributive law with fractions',
                'Take out a common factor to make a fraction calculation easier.',
                { from: F79 },
              ),
            ],
          },
        ],
      },
      {
        number: 8,
        title: 'Shapes and symmetry',
        sections: [
          {
            number: '8.1',
            title: 'Quadrilaterals and polygons',
            lessons: [
              L(
                'a',
                'Symmetry of regular polygons',
                'Find the lines and order of rotational symmetry of a regular polygon.',
                { from: F81 },
              ),
              L(
                'b',
                'Properties of quadrilaterals',
                'Name a quadrilateral from its sides, angles and diagonals.',
                { from: F81 },
              ),
              L('c', 'The family of quadrilaterals', 'Place quadrilaterals in a family tree.', {
                from: F81,
              }),
            ],
          },
          {
            number: '8.2',
            title: 'The circumference of a circle',
            lessons: [
              L(
                'a',
                'Parts of a circle and pi',
                'Name the parts of a circle and know pi as circumference over diameter.',
                { from: F82 },
              ),
              L('b', 'The circumference formula', 'Work out a circumference with C = πd.', {
                from: F82,
              }),
              L(
                'c',
                'Diameter from circumference',
                'Work backwards from a circumference to the diameter or radius.',
                { from: F82 },
              ),
              L(
                'd',
                'Perimeter of part of a circle',
                'Work out the perimeter of a semicircle or a quarter circle.',
                { from: F82 },
              ),
            ],
          },
          {
            number: '8.3',
            title: '3D shapes',
            lessons: [
              L(
                'a',
                'Faces, edges and vertices',
                'Count faces, edges and vertices and use F + V − E = 2.',
                { from: F84 },
              ),
              L('b', 'Plans and elevations', 'Draw the top, front and side views of a 3D shape.', {
                from: F84,
              }),
              L('c', 'Views to scale', 'Draw plans and elevations to scale.', { from: F84 }),
            ],
          },
        ],
      },
      {
        number: 9,
        title: 'Sequences and functions',
        sections: [
          {
            number: '9.1',
            title: 'Generating sequences',
            lessons: [
              L(
                'a',
                'Term-to-term rules',
                'Make a sequence from its first term and a term-to-term rule.',
                { from: F91 },
              ),
              L('b', 'Two-step rules', 'Make a sequence from a two-step term-to-term rule.', {
                from: F91,
              }),
            ],
          },
          {
            number: '9.2',
            title: 'Finding rules for sequences',
            lessons: one(
              'a',
              'Sequences from patterns',
              'Find the rule of a sequence of patterns.',
              F91,
            ),
          },
          {
            number: '9.3',
            title: 'Using the nth term',
            lessons: [
              L('a', 'Using the nth term', 'Work out any term from the nth term rule.', {
                from: F93,
              }),
              L('b', 'Finding the nth term', 'Find the nth term of a linear sequence.', {
                from: F93,
              }),
              L('c', 'Is it a term?', 'Decide whether a number is in a linear sequence.', {
                from: F93,
              }),
            ],
          },
          {
            number: '9.4',
            title: 'Representing simple functions',
            lessons: [
              L(
                'a',
                'Function machines',
                'Find outputs from inputs with a function machine, table or mapping.',
                { from: F94 },
              ),
              L('b', 'Inverse functions', 'Run a function backwards to find the input.', {
                from: F94,
              }),
              L(
                'c',
                'Finding the function',
                'Find the function from a table of inputs and outputs.',
                { from: F94 },
              ),
            ],
          },
        ],
      },
      {
        number: 10,
        title: 'Percentages',
        sections: [
          {
            number: '10.1',
            title: 'Percentage increases and decreases',
            lessons: [
              L(
                'a',
                'Percentage increase and decrease',
                'Increase or decrease an amount by a percentage.',
              ),
              L(
                'b',
                'A change as a percentage',
                'Write a change in value as a percentage of the original.',
              ),
            ],
          },
          {
            number: '10.2',
            title: 'Using a multiplier',
            lessons: one(
              'a',
              'Using a multiplier',
              'Use one multiplier for a percentage increase or decrease.',
            ),
          },
        ],
      },
      {
        number: 11,
        title: 'Graphs',
        sections: [
          {
            number: '11.1',
            title: 'Functions',
            lessons: [
              L('a', 'Writing a function', 'Write a function for a situation in words.', {
                from: G1,
              }),
              L(
                'b',
                'Using a function',
                'Use a function forwards and backwards to answer a question.',
                { from: G1 },
              ),
            ],
          },
          {
            number: '11.2',
            title: 'Plotting graphs',
            lessons: [
              L(
                'a',
                'Plotting a straight-line graph',
                'Make a table of values and plot the line.',
                { from: G2 },
              ),
              L(
                'b',
                'Horizontal and vertical lines',
                'Draw and name horizontal and vertical lines, such as x = 3.',
                { from: G2 },
              ),
              L(
                'c',
                'Graphs from real life',
                'Plot and read a real-life graph such as a conversion graph.',
                { from: G2 },
              ),
            ],
          },
          {
            number: '11.3',
            title: 'Gradient and intercept',
            lessons: [
              L('a', 'Gradient', 'Find the gradient of a line, positive or negative.', {
                from: G3,
              }),
              L('b', 'y = mx + c', 'Read the gradient and the y-intercept from y = mx + c.', {
                from: G3,
              }),
            ],
          },
          {
            number: '11.4',
            title: 'Interpreting graphs',
            lessons: [
              L('a', 'Graphs with several parts', 'Read a graph made of several parts.', {
                from: G4,
              }),
              L(
                'b',
                'Speed from a distance-time graph',
                'Find a speed as the gradient of a distance-time graph.',
                { from: G4 },
              ),
              L(
                'c',
                'A fixed charge and a rate',
                'Read a fixed charge and a rate from a cost graph.',
                { from: G4 },
              ),
              L(
                'd',
                'The shape of a graph',
                'Match the shape of a graph to a story, such as filling a container.',
                { from: G4 },
              ),
            ],
          },
        ],
      },
      {
        number: 12,
        title: 'Ratio and proportion',
        sections: [
          {
            number: '12.1',
            title: 'Simplifying ratios',
            lessons: [
              L('a', 'Simplifying ratios', 'Simplify a ratio with two or three numbers.', {}),
              L(
                'b',
                'Ratios with different units',
                'Simplify and compare ratios when the quantities have different units.',
                {},
              ),
              L('c', 'Ratios with decimal numbers', 'Simplify a ratio with decimal numbers.', {}),
            ],
          },
          {
            number: '12.2',
            title: 'Sharing in a ratio',
            lessons: [
              L('a', 'Sharing in a ratio', 'Share an amount in a given ratio.', {}),
              L(
                'b',
                'Sharing in the same ratio',
                'Write a ratio from what people paid, their ages or their hours, then share an amount in the same ratio.',
                {},
              ),
            ],
          },
          {
            number: '12.3',
            title: 'Ratio and direct proportion',
            lessons: [
              L(
                'a',
                'Changing a ratio into a fraction',
                'Change a ratio into fractions of the whole, find how many of each, and change a fraction back into a ratio.',
                {},
              ),
              L(
                'b',
                'Comparing proportions',
                'Compare the proportions in two mixes or groups and justify the choice.',
                {},
              ),
            ],
          },
        ],
      },
      {
        number: 13,
        title: 'Probability',
        sections: [
          {
            number: '13.1',
            title: 'Calculating probabilities',
            lessons: [
              L('a', 'Complementary events', 'Find the probability that an event does not happen.'),
              L(
                'b',
                'Equally likely outcomes',
                'Show the outcomes of two objects in a grid or a table and find probabilities.',
              ),
              L(
                'c',
                'Lists and tree diagrams',
                'List all the outcomes in order, or draw a tree diagram, and find probabilities.',
              ),
            ],
          },
          {
            number: '13.2',
            title: 'Experimental and theoretical probabilities',
            lessons: one(
              'a',
              'Experimental probability',
              'Work out an experimental probability and compare it with the theoretical one.',
            ),
          },
        ],
      },
      {
        number: 14,
        title: 'Position and transformation',
        sections: [
          {
            number: '14.1',
            title: 'Bearings',
            lessons: [
              L(
                'a',
                'Three-figure bearings',
                'Measure and draw a bearing from north, clockwise, in three figures.',
                { from: P1 },
              ),
              L(
                'b',
                'Back bearings',
                'Work out the bearing of A from B from the bearing of B from A.',
                { from: P1 },
              ),
            ],
          },
          {
            number: '14.2',
            title: 'The midpoint of a line segment',
            lessons: one(
              'a',
              'The midpoint of a line segment',
              'Find the midpoint of a line segment from its end points.',
            ),
          },
          {
            number: '14.3',
            title: 'Translating 2D shapes',
            lessons: one('a', 'Translating shapes', 'Translate a shape by a column vector.'),
          },
          {
            number: '14.4',
            title: 'Reflecting shapes',
            lessons: one('a', 'Reflecting shapes', 'Reflect a shape in a line such as y = x.'),
          },
          {
            number: '14.5',
            title: 'Rotating shapes',
            lessons: one('a', 'Rotating shapes', 'Rotate a shape about a centre.'),
          },
          {
            number: '14.6',
            title: 'Enlarging shapes',
            lessons: one(
              'a',
              'Enlarging from a centre',
              'Enlarge a shape by a whole-number scale factor from a centre.',
              P9,
            ),
          },
        ],
      },
      {
        number: 15,
        title: 'Distance, area and volume',
        sections: [
          {
            number: '15.1',
            title: 'Converting between miles and kilometres',
            lessons: one('a', 'Miles and kilometres', 'Convert between miles and kilometres.'),
          },
          {
            number: '15.2',
            title: 'The area of a parallelogram and a trapezium',
            lessons: [
              L(
                'a',
                'Area of a parallelogram',
                'Work out the area of a parallelogram as base times height.',
              ),
              L('b', 'Area of a trapezium', 'Work out the area of a trapezium with its formula.'),
              L(
                'c',
                'Trapezium: easy order, estimates and units',
                'Choose the easy order, estimate first and use the same units for the area of a trapezium.',
              ),
            ],
          },
          {
            number: '15.3',
            title: 'Calculating the volume of triangular prisms',
            lessons: [
              L(
                'a',
                'Volume of a triangular prism',
                'Work out a volume as area of cross-section times length.',
                { from: V4 },
              ),
              L(
                'b',
                'A missing length from a volume',
                'Work backwards from a volume to a missing length.',
                { from: V4 },
              ),
              L(
                'c',
                'Compound prisms and equal volumes',
                'Work out the volume of a compound prism, and compare prisms with the same volume.',
              ),
            ],
          },
          {
            number: '15.4',
            title: 'Calculating the surface area of triangular prisms and pyramids',
            lessons: [
              L(
                'a',
                'Surface area of a triangular prism',
                'Add the areas of the faces of a triangular prism from its net.',
                { from: V5 },
              ),
              L(
                'b',
                'Surface area of a pyramid',
                'Add the areas of the faces of a pyramid from its net.',
                { from: V5 },
              ),
            ],
          },
        ],
      },
      {
        number: 16,
        title: 'Interpreting and discussing results',
        sections: [
          {
            number: '16.1',
            title: 'Interpreting and drawing frequency diagrams',
            lessons: [
              L(
                'a',
                'Frequency diagrams: counted data',
                'Group counted data in equal classes, then draw and read its frequency diagram.',
                { from: D9 },
              ),
              L(
                'b',
                'Frequency diagrams: measured data',
                'Group measured data in classes that meet, then draw and read its frequency diagram.',
                { from: D9 },
              ),
            ],
          },
          {
            number: '16.2',
            title: 'Time series graphs',
            lessons: [
              L(
                'a',
                'Time series graphs: draw and read',
                'Draw and read a time series graph and its trend.',
                { from: D9 },
              ),
              L(
                'b',
                'Time series graphs: compare and estimate',
                'Compare two sets of data on one graph, estimate between points and use a trend to decide.',
                { from: D9 },
              ),
            ],
          },
          {
            number: '16.3',
            title: 'Stem-and-leaf diagrams',
            lessons: [
              L(
                'a',
                'Stem-and-leaf diagrams: build and read',
                'Build an ordered stem-and-leaf diagram, and read the mode, median and range from it.',
                { from: D9 },
              ),
              L(
                'b',
                'Stem-and-leaf diagrams: the best average',
                'Find the mean from a stem-and-leaf diagram, choose the best average, and find a percentage of the values.',
                { from: D9 },
              ),
            ],
          },
          {
            number: '16.4',
            title: 'Pie charts',
            lessons: [
              L(
                'a',
                'Pie charts: proportion and number',
                'Compare two pie charts: the proportions, and the numbers behind them.',
                { from: D9 },
              ),
              L(
                'b',
                'Pie charts: find the total',
                'Work back from one sector to the total, compare two charts with the same number, and read percentages.',
                { from: D9 },
              ),
            ],
          },
          {
            number: '16.5',
            title: 'Representing data',
            lessons: [
              L(
                'a',
                'Choosing a chart: comparing and sharing',
                'Choose a bar, dual bar, compound bar or pie chart, and justify the choice.',
                { from: D9 },
              ),
              L(
                'c',
                'Choosing a chart: change, links and groups',
                'Choose a time series graph, scatter graph, frequency diagram or stem-and-leaf diagram.',
                { from: D9 },
              ),
              L('b', 'Misleading graphs', 'Spot what makes a graph misleading.', { from: D9 }),
            ],
          },
          {
            number: '16.6',
            title: 'Using statistics',
            lessons: [
              L(
                'a',
                'Using statistics: the mean and the range',
                'Compare two sets of data with the mean and the range.',
              ),
              L(
                'b',
                'Using statistics: choose the average',
                'Find the mode, median and mean, also from a frequency table, and choose the best average.',
              ),
            ],
          },
        ],
      },
    ],
  },
  {
    book: 'Learner 9',
    units: [
      {
        number: 1,
        title: 'Number and calculation',
        sections: [
          {
            number: '1.1',
            title: 'Irrational numbers',
            lessons: [
              L(
                'a',
                'Rational and irrational numbers',
                'Tell a rational number from an irrational one.',
              ),
              L(
                'b',
                'Estimating roots',
                'Estimate a square or cube root between two whole numbers.',
                { from: F13 },
              ),
            ],
          },
          {
            number: '1.2',
            title: 'Standard form',
            lessons: [
              L('a', 'Standard form for large numbers', 'Write a large number in standard form.'),
              L('b', 'Standard form for small numbers', 'Write a small number in standard form.'),
            ],
          },
          {
            number: '1.3',
            title: 'Indices',
            lessons: [
              L('a', 'Negative indices', 'Understand a negative index as one over a power.'),
              L(
                'b',
                'Powers of negative numbers',
                'Work out powers of negative numbers and their signs, and see how brackets change the answer.',
                {
                  from: F14,
                },
              ),
            ],
          },
        ],
      },
      {
        number: 2,
        title: 'Expressions and formulae',
        sections: [
          {
            number: '2.1',
            title: 'Substituting into expressions',
            lessons: one(
              'a',
              'Substituting into expressions',
              'Substitute numbers, including negatives, into an expression.',
            ),
          },
          {
            number: '2.2',
            title: 'Constructing expressions',
            lessons: one(
              'a',
              'Expressions with powers and several letters',
              'Write an expression with powers or several unknowns, and say whether it is linear.',
              F21,
            ),
          },
          {
            number: '2.3',
            title: 'Expressions and indices',
            lessons: one('a', 'Index laws in algebra', 'Use the index laws with letters.', F14),
          },
          {
            number: '2.4',
            title: 'Expanding the product of two linear expressions',
            lessons: one('a', 'Expanding two brackets', 'Multiply out two brackets and simplify.'),
          },
          {
            number: '2.5',
            title: 'Simplifying algebraic fractions',
            lessons: one('a', 'Algebraic fractions', 'Simplify an algebraic fraction.'),
          },
          {
            number: '2.6',
            title: 'Deriving and using formulae',
            lessons: [
              L('a', 'Deriving formulae', 'Write your own formula for a situation.'),
              L('b', 'Rearranging formulae', 'Rearrange a formula, including one with powers.'),
            ],
          },
        ],
      },
      {
        number: 3,
        title: 'Decimals, percentages and rounding',
        sections: [
          {
            number: '3.1',
            title: 'Multiplying and dividing by powers of 10',
            lessons: one(
              'a',
              'Powers of 10',
              'Multiply and divide by 10 to any power, positive or negative.',
            ),
          },
          {
            number: '3.2',
            title: 'Multiplying and dividing decimals',
            lessons: [
              L(
                'a',
                'Estimating with decimals',
                'Estimate a product or quotient of decimals to check an answer.',
                { from: F42 },
              ),
              L(
                'b',
                'Decimals and negative numbers',
                'Multiply and divide decimals when a number is negative.',
                { from: F43 },
              ),
            ],
          },
          {
            number: '3.3',
            title: 'Understanding compound percentages',
            lessons: one(
              'a',
              'Compound percentages',
              'Apply a percentage change again and again with a multiplier.',
            ),
          },
          {
            number: '3.4',
            title: 'Understanding upper and lower bounds',
            lessons: one('a', 'Upper and lower bounds', 'Find the bounds of a rounded number.'),
          },
        ],
      },
      {
        number: 4,
        title: 'Equations and inequalities',
        sections: [
          {
            number: '4.1',
            title: 'Constructing and solving equations',
            lessons: [
              L(
                'a',
                'The unknown on both sides',
                'Solve an equation with the unknown on both sides.',
                { from: F210 },
              ),
              L('b', 'Equations with fractions', 'Solve an equation that has a fraction in it.', {
                from: F210,
              }),
            ],
          },
          {
            number: '4.2',
            title: 'Simultaneous equations',
            lessons: one(
              'a',
              'Simultaneous equations',
              'Solve two equations with two unknowns together.',
            ),
          },
          {
            number: '4.3',
            title: 'Inequalities',
            lessons: [
              L('a', 'Solving inequalities', 'Solve a linear inequality like an equation.', {
                from: F212b,
              }),
              L(
                'b',
                'Multiplying by a negative',
                'Reverse the sign when multiplying or dividing by a negative number.',
                { from: F212b },
              ),
              L(
                'c',
                'Solving two-sided inequalities',
                'Solve a two-sided inequality and show it on a number line.',
                { from: F212b },
              ),
            ],
          },
        ],
      },
      {
        number: 5,
        title: 'Angles',
        sections: [
          {
            number: '5.1',
            title: 'Calculating angles',
            lessons: one(
              'a',
              'Calculating angles',
              'Use several angle facts together to find an angle.',
            ),
          },
          {
            number: '5.2',
            title: 'Interior angles of polygons',
            lessons: one(
              'a',
              'Interior angles of polygons',
              'Find the sum of the interior angles of a polygon.',
            ),
          },
          {
            number: '5.3',
            title: 'Exterior angles of polygons',
            lessons: one(
              'a',
              'Exterior angles of polygons',
              'Use the fact that the exterior angles add up to 360°.',
            ),
          },
          {
            number: '5.4',
            title: 'Constructions',
            lessons: [
              L(
                'a',
                'Constructing 60° and 30°',
                'Construct angles of 60° and 30° with compasses.',
                { from: F56b },
              ),
              L('b', 'Constructing 45°', 'Construct an angle of 45° with compasses.', {
                from: F56b,
              }),
              L('c', 'Regular polygons in a circle', 'Draw a regular polygon inside a circle.', {
                from: F56b,
              }),
            ],
          },
          {
            number: '5.5',
            title: "Pythagoras' theorem",
            lessons: [
              L('a', 'Finding the hypotenuse', "Use Pythagoras' theorem to find the longest side."),
              L('b', 'Finding a shorter side', "Use Pythagoras' theorem to find a shorter side."),
            ],
          },
        ],
      },
      {
        number: 6,
        title: 'Statistical investigations',
        sections: [
          {
            number: '6.1',
            title: 'Data collection and sampling',
            lessons: one(
              'a',
              'Testing predictions',
              'Plan data to test predictions and draw an inference.',
              F61,
            ),
          },
          {
            number: '6.2',
            title: 'Bias',
            lessons: [
              L(
                'a',
                'Biased samples',
                'Spot a sample that is biased by place, time or who answers.',
                { from: F63 },
              ),
              L('b', 'Biased questions', 'Spot and fix a biased question.', { from: F63 }),
              L(
                'c',
                'A sample in proportion',
                'Choose a sample in proportion to the groups of a population.',
                { from: F63 },
              ),
              L('d', 'Misleading conclusions', 'Spot a misleading graph or conclusion.', {
                from: F63,
              }),
            ],
          },
        ],
      },
      {
        number: 7,
        title: 'Shapes and measurements',
        sections: [
          {
            number: '7.1',
            title: 'Circumference and area of a circle',
            lessons: [
              L('a', 'The area of a circle', 'Work out the area of a circle with A = πr².', {
                from: F83,
                rich: 'w187-circle-area-rich',
              }),
              L(
                'b',
                'Exact answers and working backwards',
                'Give a circle answer in terms of π, or find the radius from the area.',
                { from: F83 },
              ),
              L(
                'c',
                'Area of part of a circle',
                'Work out the area of a semicircle or a quarter circle.',
                { from: F83 },
              ),
            ],
          },
          {
            number: '7.2',
            title: 'Areas of compound shapes',
            lessons: [
              L(
                'a',
                'Areas of compound shapes',
                'Split a compound shape with circle parts into simple shapes.',
                { from: F83 },
              ),
              L(
                'b',
                'Shaded areas in terms of π',
                'Write a shaded area in terms of π, factorise it, and find a rule with r.',
              ),
            ],
          },
          {
            number: '7.3',
            title: 'Large and small units',
            lessons: [
              L(
                'a',
                'Large and small units',
                'Use very large and very small units of length, capacity and mass.',
              ),
              L(
                'b',
                'Converting large and small units',
                'Change large and small units to the base unit and back, and use light years and bytes.',
              ),
            ],
          },
        ],
      },
      {
        number: 8,
        title: 'Fractions',
        sections: [
          {
            number: '8.1',
            title: 'Fractions and recurring decimals',
            lessons: [
              L(
                'a',
                'Terminating or recurring',
                'Tell from the denominator whether a fraction terminates or recurs.',
                { from: F71 },
              ),
              L(
                'b',
                'Recurring decimals to fractions',
                'Write a recurring decimal as a fraction.',
                { from: F71 },
              ),
            ],
          },
          {
            number: '8.2',
            title: 'Fractions and the correct order of operations',
            lessons: one(
              'a',
              'Fractions and the order of operations',
              'Work out a calculation with fractions, brackets and indices in order.',
              F79b,
            ),
          },
          {
            number: '8.3',
            title: 'Multiplying fractions',
            lessons: one(
              'a',
              'Cancelling before multiplying',
              'Cancel common factors before multiplying fractions.',
            ),
          },
          {
            number: '8.4',
            title: 'Dividing fractions',
            lessons: one(
              'a',
              'Cancelling before dividing',
              'Cancel common factors before dividing fractions.',
            ),
          },
          {
            number: '8.5',
            title: 'Making calculations easier',
            lessons: [
              L(
                'a',
                'Decimals as fractions',
                'Change a decimal to a fraction to make a calculation easier.',
                { from: F79b },
              ),
              L(
                'b',
                'Decimal or fraction?',
                'Choose decimals or fractions for the easiest calculation.',
                { from: F79b },
              ),
            ],
          },
        ],
      },
      {
        number: 9,
        title: 'Sequences and functions',
        sections: [
          {
            number: '9.1',
            title: 'Generating sequences',
            lessons: [
              L(
                'a',
                'Linear and non-linear sequences',
                'Tell a linear sequence from a non-linear one.',
                { from: F91 },
              ),
              L(
                'b',
                'Sequences with squares',
                'Make a sequence from a rule with squares, forwards or backwards.',
                { from: F91 },
              ),
            ],
          },
          {
            number: '9.2',
            title: 'Using the nth term',
            lessons: [
              L(
                'a',
                'Sequences that go down',
                'Find the nth term of a decreasing or fractional linear sequence.',
                { from: F93 },
              ),
              L('b', 'Second differences', 'Use second differences to find an nth term with n².', {
                from: F93b,
              }),
              L(
                'c',
                'Other nth terms',
                'Use nth terms with n² and n³, and test whether a number is a term.',
                { from: F93b },
              ),
            ],
          },
          {
            number: '9.3',
            title: 'Representing functions',
            lessons: [
              L(
                'a',
                'Functions with indices',
                'Work out outputs and inputs of a function machine with a power.',
                { from: F94 },
              ),
              L('b', 'A function as an equation', 'Write a function machine as an equation.', {
                from: F94,
              }),
            ],
          },
        ],
      },
      {
        number: 10,
        title: 'Graphs',
        sections: [
          {
            number: '10.1',
            title: 'Functions',
            lessons: one(
              'a',
              'Functions with two unknowns',
              'Describe a situation with a function of two unknowns.',
              G1,
            ),
          },
          {
            number: '10.2',
            title: 'Plotting graphs',
            lessons: [
              L(
                'a',
                'Lines from two intercepts',
                'Plot a line such as 2x + 3y = 12 from where it crosses the axes.',
                { from: G2 },
              ),
              L('b', 'Plotting curves', 'Plot a simple curve from a table of values.', {
                from: G2,
              }),
            ],
          },
          {
            number: '10.3',
            title: 'Gradient and intercept',
            lessons: one(
              'a',
              'Rearranging to y = mx + c',
              'Rearrange an equation to read its gradient and intercept.',
              G3,
            ),
          },
          {
            number: '10.4',
            title: 'Interpreting graphs',
            lessons: [
              L('a', 'Where two lines cross', 'Read and explain where two graphs cross.', {
                from: G4,
              }),
              L('b', 'Speed-time graphs', 'Read a speed-time graph.', { from: G4 }),
            ],
          },
        ],
      },
      {
        number: 11,
        title: 'Ratio and proportion',
        sections: [
          {
            number: '11.1',
            title: 'Using ratios',
            lessons: one('a', 'Using ratios', 'Use ratios to solve problems in context.'),
          },
          {
            number: '11.2',
            title: 'Direct and inverse proportion',
            lessons: [
              L('a', 'Direct proportion', 'Solve a direct proportion problem.'),
              L('b', 'Inverse proportion', 'Solve an inverse proportion problem.'),
            ],
          },
        ],
      },
      {
        number: 12,
        title: 'Probability',
        sections: [
          {
            number: '12.1',
            title: 'Mutually exclusive events',
            lessons: one(
              'a',
              'Mutually exclusive events',
              'Add the probabilities of events that cannot happen together.',
            ),
          },
          {
            number: '12.2',
            title: 'Independent events',
            lessons: one('a', 'Independent events', 'Decide whether two events are independent.'),
          },
          {
            number: '12.3',
            title: 'Combined events',
            lessons: one(
              'a',
              'Tree diagrams',
              'Find the probability of two independent events with a tree diagram.',
            ),
          },
          {
            number: '12.4',
            title: 'Chance experiments',
            lessons: one(
              'a',
              'Chance experiments',
              'Compare relative frequency with probability as samples grow.',
            ),
          },
        ],
      },
      {
        number: 13,
        title: 'Position and transformation',
        sections: [
          {
            number: '13.1',
            title: 'Bearings and scale drawings',
            lessons: [
              L(
                'a',
                'Bearings on a scale drawing',
                'Use bearings and a scale to draw a journey and find a position.',
                { from: P1 },
              ),
              L(
                'b',
                'Finding a position from two bearings',
                'Use a bearing from each of two places to find a position on a scale drawing.',
              ),
              L(
                'c',
                'The return journey',
                'Find the distance and the bearing of the straight way back by measuring a scale drawing.',
              ),
            ],
          },
          {
            number: '13.2',
            title: 'Points on a line segment',
            lessons: one(
              'a',
              'Points on a line segment',
              'Find a point a given fraction along a line segment.',
            ),
          },
          {
            number: '13.3',
            title: 'Transformations',
            lessons: [
              L(
                'a',
                'Combining transformations',
                'Transform shapes by a combination of reflections, translations and rotations.',
              ),
              L(
                'b',
                'Describing transformations',
                'Identify a transformation and describe it fully.',
              ),
            ],
          },
          {
            number: '13.4',
            title: 'Enlarging shapes',
            lessons: [
              L(
                'c',
                'Enlarging from a centre inside a shape',
                'Enlarge a shape with a whole number scale factor from a centre inside it.',
              ),
              L(
                'a',
                'Describing an enlargement',
                'Find the scale factor and the centre of an enlargement.',
                { from: P9 },
              ),
              L(
                'b',
                'Perimeter and area after enlarging',
                'Say how perimeter and area change when a shape is enlarged.',
                { from: P9 },
              ),
            ],
          },
        ],
      },
      {
        number: 14,
        title: 'Volume, surface area and symmetry',
        sections: [
          {
            number: '14.1',
            title: 'Calculating the volume of prisms',
            lessons: [
              L(
                'a',
                'Volume of any prism',
                'Work out the volume of a prism with any cross-section.',
                { from: V4 },
              ),
              L('b', 'Volume of a cylinder', 'Work out the volume of a cylinder with V = πr²h.', {
                from: V4b,
              }),
            ],
          },
          {
            number: '14.2',
            title: 'Calculating the surface area of triangular prisms, pyramids and cylinders',
            lessons: [
              L(
                'a',
                'Surface area of a cylinder',
                'Work out the surface area of a cylinder from its net.',
                { from: V5 },
              ),
              L(
                'b',
                'Surface area of a triangular prism',
                "Find a missing side with Pythagoras' theorem, then the surface area of a triangular prism.",
              ),
              L(
                'c',
                'Surface area of a pyramid',
                'Work out the surface area of a pyramid from its net and compare it with a cylinder.',
              ),
            ],
          },
          {
            number: '14.3',
            title: 'Symmetry in three-dimensional shapes',
            lessons: one(
              'a',
              'Planes of symmetry',
              'Find the planes of symmetry of a 3D shape.',
              F84,
            ),
          },
        ],
      },
      {
        number: 15,
        title: 'Interpreting and discussing results',
        sections: [
          {
            number: '15.1',
            title: 'Interpreting and drawing frequency polygons',
            lessons: one('a', 'Frequency polygons', 'Draw and read a frequency polygon.'),
          },
          {
            number: '15.2',
            title: 'Scatter graphs',
            lessons: one(
              'a',
              'Scatter graphs',
              'Draw a scatter graph and describe the correlation.',
              D9,
            ),
          },
          {
            number: '15.3',
            title: 'Back-to-back stem-and-leaf diagrams',
            lessons: one(
              'a',
              'Back-to-back stem-and-leaf diagrams',
              'Compare two sets of data in a back-to-back stem-and-leaf diagram.',
            ),
          },
          {
            number: '15.4',
            title: 'Calculating statistics for grouped data',
            lessons: one(
              'a',
              'Statistics for grouped data',
              'Estimate the mean and find the modal class of grouped data.',
            ),
          },
          {
            number: '15.5',
            title: 'Representing data',
            lessons: one(
              'a',
              'Comparing two sets of data',
              'Choose and draw a chart that compares two sets of data.',
              D9,
            ),
          },
        ],
      },
    ],
  },
];

// Old videos by the book they teach (docs/two books plan, 19 Dec). A mixed video is a recap
// under Learner 9 only, by the owner's rule of 20 Dec; whether it may also serve Learner 8 is
// the owner's call, on the classification in RECAP_L8_CHECK (rules.mjs).
export const OLD_BOOK = {
  [F11]: 'L8',
  [F12]: 'L8',
  [F13]: 'L8',
  [F14]: 'L8',
  [F212]: 'L8',
  [F56]: 'L8',
  [F62]: 'L8',
  [F79]: 'L8',
  [F81]: 'L8',
  [F82]: 'L8',
  [F212b]: 'L9',
  [F63]: 'L9',
  [F79b]: 'L9',
  [F83]: 'L9',
  [F93b]: 'L9',
  [V4b]: 'L9',
  [F21]: 'mixed',
  [F210]: 'mixed',
  [F42]: 'mixed',
  [F43]: 'mixed',
  [F56b]: 'mixed',
  [F61]: 'mixed',
  [F71]: 'mixed',
  [F84]: 'mixed',
  [F91]: 'mixed',
  [F93]: 'mixed',
  [F94]: 'mixed',
  [G1]: 'mixed',
  [G2]: 'mixed',
  [G3]: 'mixed',
  [G4]: 'mixed',
  [P1]: 'mixed',
  [P9]: 'mixed',
  [V4]: 'mixed',
  [V5]: 'mixed',
  [D9]: 'mixed',
};

export const UNPLACED_PILOTS = [];
