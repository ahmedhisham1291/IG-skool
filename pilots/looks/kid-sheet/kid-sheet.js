// Youssef's mini sheet (pilot): front, three-quarter, four expressions and the run pose.
(() => {
  const { T, fig, headOnly, section } = Sheet;
  let s = T(70, 96, 'Youssef, a pupil', {
    anchor: 'start',
    font: 'Jost',
    w: 600,
    size: 66,
    fill: '#0F2542',
  });
  s += T(70, 136, 'IG Skool cast · member 2 · same rig as Ahmed, a different description file', {
    anchor: 'start',
    size: 28,
  });
  s += section(50, 170, 1000, 1130, 'Turnaround');
  s +=
    fig('youssef', { ...Cast.pose('stand'), face: 'happy' }, 300, 1190, 3.2) +
    T(300, 1250, 'Front');
  s +=
    fig('youssef', { ...Cast.pose('wave'), face: 'happy', turn: 35 }, 780, 1190, 3.2) +
    T(780, 1250, 'Three-quarter, waving');
  s += section(1090, 170, 1260, 560, 'Expressions');
  ['happy', 'surprised', 'tired', 'laughing'].forEach((f, i) => {
    s += headOnly('youssef', f, 1250 + i * 310, 460, 2.6) + T(1250 + i * 310, 690, f);
  });
  s += section(1090, 760, 1260, 540, 'Running');
  [0.3, 1.9, 3.5].forEach((ph, i) => {
    s += fig('youssef', { ...Cast.run(ph), face: 'happy' }, 1340 + i * 380, 1210, 1.55);
  });
  s += T(1720, 1260, 'Run cycle: three frames of one stride');
  document.getElementById('v').innerHTML = s;
  window.__scenes = [1];
  window.__setTime = () => true;
  document.fonts
    .load('600 40px Jost')
    .then(() => document.fonts.load('500 40px Inter'))
    .then(() => {
      window.__ready = true;
    });
})();
