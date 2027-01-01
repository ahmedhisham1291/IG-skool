// More sets of values for the exams of Level 9 Chapters 5 and 6 (../more-sets.mjs).
const r = String.raw;
export const ANGLES_AND_SURVEYS_9 = {
  // Level 9 Chapter 5: angles.
  t176: [[128], [55]],
  t312: [
    [
      'Three identical regular polygons meet at a point with no gap. Which polygon is it?',
      'A hexagon',
      ['An equilateral triangle', 'A square', 'An octagon'],
      r`$360 \div 3 = 120$, so one interior angle is $120^\circ$. That is a regular hexagon. Four squares or six equilateral triangles fit around a point.`,
    ],
    [
      'Why does a regular pentagon not tessellate on its own?',
      r`$108^\circ$ does not divide $360^\circ$ exactly`,
      [
        'It has an odd number of sides',
        'Its angles are not equal',
        r`Its interior angle is greater than $90^\circ$`,
      ],
      r`One interior angle is $108^\circ$. Three of them make $324^\circ$ and leave a gap, and four are more than $360^\circ$. An equilateral triangle also has an odd number of sides, and it tessellates.`,
    ],
  ],
  t181: [[20], [18]],
  t317: [
    [38, 52, 42, 58, 66, 34],
    [65, 25, 55, 45, 37, 43],
  ],
  t185: [[12, 16]],
  t178: [[9, 1130]],
  t180: [[156]],
  t177: [[3, 4, 8]],
  t311: [[33], [44]],
  t179: [
    [9, 138],
    [10, 142],
  ],
  t318: [
    [10, 18, 24],
    [9, 35, 12],
  ],
  t187: [
    [15, 18, 8, 12, 20],
    [18, 24, 9, 12, 14],
  ],
  'own-105-5-2-0a-k1': [[13], [16]],
  'own-105-5-3-0a-k1': [[12], [36]],
  'own-105-5-3-0a-k2': [
    [
      r`Which of these cannot be the exterior angle of a regular polygon?`,
      [r`$80^\circ$`, r`$90^\circ$`, r`$72^\circ$`, r`$45^\circ$`],
      r`Divide $360$ by each angle. The answer is the number of sides, so it must be whole.¶$360 \div 80 = 4.5$.`,
    ],
    [
      r`In a regular polygon each interior angle is equal to the exterior angle. Which polygon is it?`,
      ['A square', 'An equilateral triangle', 'A hexagon', 'There is no such polygon'],
      r`The two angles make a straight line, so two equal ones are $90^\circ$ each.¶$360 \div 90 = 4$ sides.`,
    ],
  ],
  'own-105-5-5-0b-k2': [
    [
      r`Which three lengths make a right-angled triangle?`,
      ['$20$, $21$ and $29$', '$7$, $8$ and $15$', '$10$, $11$ and $12$', '$6$, $7$ and $9$'],
      r`Square the two shorter lengths and add. Compare with the square of the longest one.¶$20^2 + 21^2 = 400 + 441 = 841 = 29^2$.`,
    ],
    [
      r`A triangle has sides of $6$ cm, $7$ cm and $10$ cm. How do you know that it is not right-angled?`,
      [
        '$6^2 + 7^2$ is not equal to $10^2$',
        '$6 + 7$ is not equal to $10$',
        'Its sides are not all even',
        'It has no side of $5$ cm',
      ],
      r`In a right-angled triangle the squares of the two shorter sides add up to the square of the longest one.¶Here $36 + 49 = 85$, and $10^2 = 100$.`,
    ],
  ],
  'own-105-5-4-0b-k3': [
    [
      r`Which construction gives $105^\circ$?`,
      [
        r`$60^\circ$ and then $45^\circ$ next to it`,
        r`$90^\circ$ and then $30^\circ$ next to it`,
        r`$60^\circ$ and then $60^\circ$ next to it`,
        r`$45^\circ$ and then $45^\circ$ next to it`,
      ],
      r`Angles next to each other are added.¶Look for two that make $105$.`,
    ],
  ],
  'own-105-5-4-0c-k3': [[8]],
  'own-105-5-4-0b-k1': [
    [
      r`How do you construct an angle of $22.5^\circ$?`,
      [
        r`Construct $90^\circ$ and bisect it twice`,
        r`Construct $60^\circ$ and bisect it twice`,
        r`Construct $90^\circ$ and bisect it once`,
        r`Construct $60^\circ$ and bisect it once`,
      ],
      r`Each bisecting halves the angle.¶$22.5$ is half of $45$, and $45$ is half of $90$.`,
    ],
  ],
  'own-105-5-4-0b-k2': [[45, 120]],
  'own-105-5-4-0c-k1': [[15]],
  'own-105-5-4-0a-k2': [[90, 60]],
  'own-105-5-5-0b-k3': [[15, 9]],
  'own-105-5-4-0b-k4': [
    [360, 60, 90],
    [180, 15, 60],
  ],
  // Level 9 Chapter 6: statistical investigations.
  t366: [
    [
      'Laila predicts: "Students who live far from school are late more often."\n\nWhich data should she collect to test this?',
      'The distance from home and the number of late days of each student',
      [
        'Only the number of late days of each student',
        'Only the distance from home of each student',
        'The distance from home and the age of each student',
      ],
      'The prediction joins two things, distance and being late, so she needs both for each student. One alone shows no link.',
    ],
    [
      'Adam predicts: "Plants grow faster when they get more light."\n\nWhich data should he collect to test this?',
      'The hours of light and the growth of each plant',
      [
        'Only the growth of each plant',
        'The hours of light and the colour of each pot',
        'The height of the tallest plant',
      ],
      'He needs both quantities for plants with little light and plants with much light. One plant alone gives nothing to compare with.',
    ],
  ],
  t213: [
    [143, 148, 140],
    [62, 66, 60],
  ],
  t212: [
    [400, 600, 55],
    [540, 360, 70],
  ],
  'own-106-6-1-0a-k1': [
    [
      'Students who read more know more words',
      'The time each student reads and the number of words each one knows',
      'The number of books in the library',
      'The time each student reads only',
      'The favourite book of each student',
    ],
    [
      'Runners who train more are faster',
      'The hours each runner trains and the time each one needs for a race',
      'The hours each runner trains only',
      'The shoes of each runner',
      'The time of the fastest runner',
    ],
  ],
  'own-106-6-1-0a-k2': [
    [
      'Old cars use more petrol than new cars',
      'Old cars use $8.7$ litres and new cars $6.2$ litres for $100$ km on average',
      'true',
      'The results support it',
    ],
    [
      'Boys spend more money on clothes than girls',
      'Boys spend $310$ pounds and girls $420$ pounds a month on average',
      'false',
      'The results do not support it',
    ],
  ],
  'own-106-6-1-0a-k3': [
    [
      'Nour asks only her three best friends to test a prediction about all the students of her school. What is the main problem?',
      [
        'The sample is small and not chosen by chance',
        'Friends answer too slowly',
        'She must ask exactly ten friends',
        'There is no problem',
      ],
      r`Friends are often alike, and three people are very few.¶A larger sample, chosen by chance, shows better what all the students are like.`,
    ],
    [
      'The results of an investigation do not support the prediction. What should you do?',
      [
        'Say so in the conclusion',
        'Change the results',
        'Leave out the results that do not fit',
        'Write that the prediction is right',
      ],
      r`An investigation tests a prediction, and the answer may be no.¶The results stay as they are, and the conclusion follows them.`,
    ],
  ],
  'own-106-6-1-0a-k4': [
    [
      'how long the battery of a phone lasts in a day',
      'How much the phone is used',
      'The name of its owner',
      'The colour of its cover',
      'The number of letters in its name',
    ],
    [
      'how many people visit a beach',
      'The temperature',
      'The name of the beach',
      'The number of letters on its sign',
      'The colour of its gate',
    ],
  ],
  'own-106-6-2-0c-k2': [
    [45, 80],
    [12, 150],
  ],
  'own-106-6-2-0b-k5': [
    [
      'Which word makes this question biased: "How often do you use the ugly old bridge?"',
      ['Ugly', 'How', 'Use', 'Bridge'],
      r`Take out one word at a time, and read the question again.¶One of them tells you already what to think of the bridge.`,
    ],
    [
      'A survey asks: "Most people like the new bus. Do you like it too?" Why is the question biased?',
      [
        'It says first what other people think',
        'It is about a bus',
        'It can be answered with yes or no',
        'It is too short',
      ],
      r`Many people like to agree with the others.¶The first sentence pushes them to say yes. A fair question leaves it out.`,
    ],
  ],
  'own-106-6-2-0d-k2': [
    [
      'A poster says: "$100\\%$ of our students passed the test." What should you ask first?',
      [
        'How many students took the test',
        'What colour the poster is',
        'How high the building is',
        'What day it is today',
      ],
      r`$100\%$ of $3$ students and $100\%$ of $300$ students look the same on a poster.¶A percentage alone does not show a size.`,
    ],
    [
      'A company asks $500$ people who have bought its phone whether they like it. $95\\%$ say yes. Why can the result mislead?',
      [
        'The people asked had already chosen this phone',
        '$95\\%$ is less than half',
        'A phone cannot be liked',
        'They must ask exactly $100$ people',
      ],
      r`People who buy a phone mostly like it before they buy it.¶The sample leaves out everybody who chose another one.`,
    ],
  ],
  'own-106-6-2-0c-k1': [
    [270, 180, 50, 'teachers', 'parents'],
    [140, 260, 60, 'cats', 'dogs'],
  ],
  'own-106-6-2-0c-k3': [
    [35, 28, 65],
    [60, 27, 40],
  ],
  'own-106-6-2-0c-k4': [
    [90, 150, 210, 30],
    [80, 120, 200, 50],
  ],
};
