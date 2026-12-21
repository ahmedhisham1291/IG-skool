// Every number in the Comparing with averages and range lesson, worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in
// Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const sorted = (a) => [...a].sort((x, y) => x - y);
  function stats(values) {
    const o = sorted(values),
      n = values.length;
    const median = n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2;
    const count = {};
    values.forEach((v) => (count[v] = (count[v] || 0) + 1));
    const top = Math.max(...Object.values(count));
    const modes = Object.keys(count)
      .filter((k) => count[k] === top)
      .map(Number);
    return {
      values,
      ordered: o,
      n,
      total: sum(values),
      mean: sum(values) / n,
      median,
      modes,
      modeCount: top,
      range: o[n - 1] - o[0],
      max: o[n - 1],
      min: o[0],
    };
  }
  const hadeer = stats([12, 15, 12, 14, 12]);
  const eslam = stats([4, 20, 9, 18, 6, 22, 5]);
  const teamX = stats([1, 3, 2, 4, 0]);
  const teamY = stats([3, 2, 4, 3, 3, 3]);

  if (hadeer.n !== 5 || hadeer.total !== 65 || hadeer.mean !== 13) fail('Hadeer 65 / 5 = 13');
  if (hadeer.ordered.join() !== '12,12,12,14,15' || hadeer.median !== 12) fail('Hadeer median 12');
  if (hadeer.modes.join() !== '12' || hadeer.modeCount !== 3) fail('Hadeer mode 12, three times');
  if (hadeer.range !== 3) fail('Hadeer range 15 - 12 = 3');
  if (eslam.n !== 7 || eslam.total !== 84 || eslam.mean !== 12) fail('Eslam 84 / 7 = 12');
  if (eslam.max !== 22 || eslam.min !== 4 || eslam.range !== 18) fail('Eslam 22 - 4 = 18');
  if (eslam.ordered.join() !== '4,5,6,9,18,20,22' || eslam.median !== 9)
    fail('Eslam median 9 (4th of 7)');
  if (hadeer.mean - eslam.mean !== 1) fail('Hadeer one point more per game');
  if (eslam.mean <= eslam.median) fail('Eslam mean above median');
  if (!(eslam.total > hadeer.total && eslam.mean < hadeer.mean))
    fail('totals and means point opposite ways');
  if (teamX.total !== 10 || teamX.mean !== 2 || teamX.range !== 4)
    fail('Team X 10 / 5 = 2, range 4 - 0 = 4');
  if (
    teamY.total !== 18 ||
    teamY.mean !== 3 ||
    teamY.range !== 2 ||
    teamY.max !== 4 ||
    teamY.min !== 2
  )
    fail('Team Y 18 / 6 = 3, range 4 - 2 = 2');
  if (teamY.mean - teamX.mean !== 1 || !(teamY.range < teamX.range))
    fail('Y higher on average and more consistent');
  root.D = { hadeer, eslam, teamX, teamY };
})(typeof window !== 'undefined' ? window : globalThis);
