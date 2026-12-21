// Every number in the lesson, worked out here from the data and checked against what the voice
// says. If anything differs, the page throws and nothing is rendered.
(function (root) {
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const must = (ok, what) => {
    if (!ok) throw new Error(`data check failed: ${what}`);
  };
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  // Scene 1 and 2: goals scored this season by the 30 players (counted, discrete). Classes of 5.
  const goalsList = [
    12, 3, 7, 9, 10, 5, 16, 0, 8, 11, 6, 2, 14, 7, 19, 4, 9, 13, 5, 1, 6, 10, 15, 8, 3, 12, 6, 2,
    17, 11,
  ];
  const goalClasses = [
    [0, 4],
    [5, 9],
    [10, 14],
    [15, 19],
  ];
  const goalClassOf = (g) => goalClasses.findIndex(([a, b]) => g >= a && g <= b);
  const goalFreq = goalClasses.map((_, i) => goalsList.filter((g) => goalClassOf(g) === i).length);
  must(goalsList.length === 30, 'thirty players');
  must(
    goalsList.every((g) => Number.isInteger(g) && goalClassOf(g) >= 0),
    'every goal count fits a class',
  );
  must(Math.min(...goalsList) === 0 && Math.max(...goalsList) === 19, 'goals go from 0 to 19');
  must(
    goalClasses.every(([a, b]) => b - a + 1 === 5),
    'each class holds five values',
  );
  must(
    goalClasses.every(([a], i) => i === 0 || a === goalClasses[i - 1][1] + 1),
    'no value in two classes',
  );
  must(same(goalFreq, [7, 11, 8, 4]), 'frequencies seven, eleven, eight and four');
  must(sum(goalFreq) === 30, 'they add up to thirty');
  must(goalClassOf(9) === 1 && goalClassOf(10) === 2, 'nine in 5 to 9, ten in 10 to 14');
  must(same(goalsList.slice(0, 3), [12, 3, 7]), 'the first three tallied: 12, 3, 7');
  must(
    same(goalsList.slice(0, 3).map(goalClassOf), [2, 0, 1]),
    '12, 3 and 7 go in 10-14, 0-4, 5-9',
  );

  // Scene 3 and 4: hours on the phone last Saturday (measured, continuous): a <= t < b.
  const phoneList = [
    3.5, 0.5, 4.2, 2, 5.25, 6.3, 4, 1.2, 3.1, 4.75, 7.6, 2.5, 5.9, 3.75, 4.4, 6, 1.75, 5, 3.4, 4.6,
    2.25, 6.5, 5.5, 3.9, 1.9, 4.5, 3, 5.8, 7, 5.1,
  ];
  const phoneEdges = [0, 2, 4, 6, 8];
  const phoneClassOf = (h) =>
    phoneEdges.findIndex((a, i) => i < 4 && h >= a && h < phoneEdges[i + 1]);
  const phoneFreq = [0, 1, 2, 3].map((i) => phoneList.filter((h) => phoneClassOf(h) === i).length);
  must(
    phoneList.length === 30 && phoneList.every((h) => phoneClassOf(h) >= 0),
    'thirty phone times, each in a class',
  );
  must(
    phoneList.includes(2) && phoneList.includes(4),
    'exactly two and exactly four hours are in the data',
  );
  must(phoneClassOf(2) === 1 && phoneClassOf(4) === 2, '2 h goes in 2-4, 4 h in 4-6');
  must(same(phoneFreq, [4, 9, 12, 5]), 'frequencies four, nine, twelve and five');
  const phone = {
    edges: phoneEdges,
    freq: phoneFreq,
    total: sum(phoneFreq),
    most: phoneFreq.indexOf(Math.max(...phoneFreq)),
    moreThanFirst: phoneFreq[2] - phoneFreq[0],
    wrongAdd: phoneFreq[2] + phoneFreq[0],
    atLeast4: phoneFreq[2] + phoneFreq[3],
    bars: phoneFreq.length,
  };
  must(phone.total === 30, 'thirty players again');
  must(phone.most === 2 && phoneFreq[2] === 12, 'the tallest bar is 4 to 6, with twelve');
  must(phone.moreThanFirst === 8 && phone.wrongAdd === 16, 'twelve take away four is eight');
  must(phone.atLeast4 === 17, 'at least four hours: twelve add five, seventeen');
  must(phone.bars === 4 && phone.bars !== phone.total, 'four bars, not four players');
  must(phoneFreq[3] === 5, 'five players in 6 to 8');

  // Scene 5: the speed camera, 32 cars, classes a < s <= b. Youssef puts 80 in 80 < s <= 90.
  const speedList = [
    64, 52, 80, 72, 88, 61, 75, 57, 93, 68, 80, 78, 70, 60, 84, 71, 66, 74, 55, 63, 80, 77, 97, 69,
    73, 82, 59, 65, 79, 90, 67, 76,
  ];
  const speedEdges = [50, 60, 70, 80, 90, 100];
  const rightClass = (s) =>
    speedEdges.findIndex((a, i) => i < 5 && s > a && s <= speedEdges[i + 1]);
  const youssefClass = (s) => (s === 80 ? 3 : rightClass(s));
  const tallyBy = (f) => [0, 1, 2, 3, 4].map((i) => speedList.filter((s) => f(s) === i).length);
  const speedRight = tallyBy(rightClass);
  const speedYoussef = tallyBy(youssefClass);
  const LIMIT = 80;
  const over = (freq) => freq[3] + freq[4];
  must(
    speedList.length === 32 && speedList.every((s) => rightClass(s) >= 0),
    'thirty-two cars, each in a class',
  );
  must(speedList.filter((s) => s === 80).length === 3, 'three cars at exactly eighty');
  must(rightClass(80) === 2, '80 goes in 70 < s <= 80');
  must(same(speedRight, [5, 9, 12, 4, 2]), 'the right frequencies');
  must(same(speedYoussef, [5, 9, 9, 7, 2]), "Youssef's frequencies");
  must(
    speedEdges[3] === LIMIT && over(speedRight) === 6 && over(speedYoussef) === 9,
    'over eighty: six, not nine',
  );
  must(speedList.filter((s) => s > LIMIT).length === 6, 'six cars really were over eighty');

  // Scene 6: the exam question. Bus times, 40 students, a <= t < b minutes.
  const bus = { edges: [10, 20, 30, 40, 50], freq: [6, 14, 13, 7] };
  bus.total = sum(bus.freq);
  bus.lessThan30 = bus.freq[0] + bus.freq[1];
  bus.more = bus.freq[1] - bus.freq[3];
  must(bus.total === 40, 'forty students');
  must(bus.lessThan30 === 20, 'less than thirty: six add fourteen, twenty');
  must(bus.more === 7, 'fourteen take away seven, seven more');

  root.D = {
    goals: { list: goalsList, classes: goalClasses, freq: goalFreq, classOf: goalClassOf },
    phone: { ...phone, list: phoneList, classOf: phoneClassOf },
    speed: {
      list: speedList,
      edges: speedEdges,
      right: speedRight,
      youssef: speedYoussef,
      rightClass,
      youssefClass,
      limit: LIMIT,
      overRight: over(speedRight),
      overYoussef: over(speedYoussef),
    },
    bus,
    sum,
  };
})(typeof window !== 'undefined' ? window : globalThis);
