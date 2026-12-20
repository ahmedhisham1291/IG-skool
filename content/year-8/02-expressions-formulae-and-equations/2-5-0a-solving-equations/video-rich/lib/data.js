// Every number in the lesson comes from here, and is worked out and checked on load: if an answer
// or a pan load changes, the page throws and nothing renders.
// An equation a·x + b = c (b may be negative) is solved by undoing the steps, last one first.
(function (root) {
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  // Solve a·x + b = c the way the lesson does: undo "+ b" (or "− b"), then undo "× a".
  function solve({ a, b, c }) {
    const afterUndo = c - b;
    const x = afterUndo / a;
    return { afterUndo, x, check: a * x + b };
  }
  const D = {
    // scenes 1 to 3: three bags of dates and a 4 kg weight balance 19 kg (weights 5, 5, 5 and 4)
    dates: { a: 3, b: 4, c: 19, right: [5, 5, 5, 4] },
    // scene 4: the number machine, times 2 then take away 5, gives 9
    machine: { a: 2, b: -5, c: 9 },
    // scene 5: Omar's mistake on 4x + 8 = 32 (weights 10, 10, 4 and 8 on the right)
    oranges: { a: 4, b: 8, c: 32, right: [10, 10, 4, 8] },
    // scene 6: your turn, 5x + 3 = 38 (weights 10, 10, 10, 5 and 3 on the right)
    turn: { a: 5, b: 3, c: 38, right: [10, 10, 10, 5, 3] },
  };
  D.sum = sum;
  D.solve = solve;
  for (const k of ['dates', 'machine', 'oranges', 'turn']) Object.assign(D[k], solve(D[k]));
  // Omar subtracts 8 from the left side only: 4x = 32, so x = 8, and the check gives 40.
  D.wrong = { x: D.oranges.c / D.oranges.a };
  D.wrong.check = D.oranges.a * D.wrong.x + D.oranges.b;
  D.wrong.leftOnly = D.oranges.a * D.oranges.x; // what the left pan holds after the 8 kg goes

  const expect = {
    datesRight: [sum(D.dates.right), D.dates.c],
    datesUndo: [D.dates.afterUndo, 15],
    datesX: [D.dates.x, 5],
    datesCheck: [D.dates.check, 19],
    datesTimes: [D.dates.a * D.dates.x, 15],
    datesFives: [D.dates.right.filter((w) => w === D.dates.x).length, D.dates.a],
    datesFour: [D.dates.right.includes(D.dates.b), true],
    machineUndo: [D.machine.afterUndo, 14],
    machineX: [D.machine.x, 7],
    machineTimes: [D.machine.a * D.machine.x, 14],
    machineCheck: [D.machine.check, 9],
    orangesRight: [sum(D.oranges.right), D.oranges.c],
    orangesUndo: [D.oranges.afterUndo, 24],
    orangesX: [D.oranges.x, 6],
    orangesCheck: [D.oranges.check, 32],
    orangesEight: [D.oranges.right.includes(D.oranges.b), true],
    wrongX: [D.wrong.x, 8],
    wrongCheck: [D.wrong.check, 40],
    turnRight: [sum(D.turn.right), D.turn.c],
    turnUndo: [D.turn.afterUndo, 35],
    turnX: [D.turn.x, 7],
    turnCheck: [D.turn.check, 38],
    turnThree: [D.turn.right.includes(D.turn.b), true],
  };
  for (const [k, [got, want]] of Object.entries(expect))
    if (got !== want) throw new Error(`number check failed: ${k} is ${got}, expected ${want}`);
  for (const k of ['dates', 'machine', 'oranges', 'turn'])
    if (!Number.isInteger(D[k].x)) throw new Error(`${k}: answer is not a whole number`);
  D.checked = Object.keys(expect);
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
