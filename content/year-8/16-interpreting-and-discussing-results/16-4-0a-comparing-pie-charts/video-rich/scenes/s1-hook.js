// Scene 1, the hook: the school trip vote. Mohamed must book buses, so he needs numbers, but he
// has two pie charts. Nadeen: the Sokhna sector is bigger for Year 9 (135° against 120°), so
// more Year 9 students want Sokhna. Hana: Year 9 is a smaller year group. A pie chart shows
// proportions, not actual amounts.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's1',
    lines: [
      'Monday. The student council has the results of the school trip vote.',
      'Year 8 and Year 9 each chose between Ain Sokhna, Alexandria and Fayoum.',
      'Mohamed has to book the buses, so he needs numbers of students.',
      { text: 'What he has is two pie charts.', hold: 0.4 },
      'Nadeen takes one look. The Sokhna sector is bigger for Year 9.',
      { text: 'So more Year 9 students want Sokhna. Book the big bus.', hold: 0.5 },
      { text: 'Hana is not so sure. Year 9 is a much smaller year group.', hold: 0.4 },
      {
        text: 'A pie chart shows proportions, not actual amounts. To compare numbers, you need the totals too.',
        hold: 0.8,
      },
    ],
    draw(t, S) {
      const tVote = S.said('Year 8 and Year 9'),
        tBook = S.said('Mohamed has to'),
        tPies = S.said('What he has'),
        tNad = S.said('Nadeen takes'),
        tBig = S.said('Book the big'),
        tHana = S.said('Hana is not'),
        tProp = S.said('A pie chart shows');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.4, 1.75, -7.4], [-0.7, 1.65, -6.6], k1),
        tgt: [-0.7, 1.2, 3],
        fov: 42,
        cx: 480,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const mPose =
        t < tNad
          ? { ...Kids.holding('clipboard'), face: t < tBook ? 'listening' : 'determined', turn: 15 }
          : { ...Kids.holding('clipboard'), face: t < tHana ? 'thinking' : 'listening', turn: -10 };
      const nPose =
        t < tNad
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: -25 }
          : t < tHana
            ? { ...Cast.pose('point'), face: 'smug', turn: -30 }
            : { ...Cast.pose('handsOnHips'), face: 'deadpan', turn: -25 };
      const hPose =
        t < tHana
          ? { ...Cast.pose('stand'), face: 'listening', turn: 25 }
          : { ...Cast.pose('think'), face: 'thinking', turn: 25 };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'hana', -2.2, 0.6, t, hPose),
          Kids.at(C, 'mohamed', -0.8, 0.3, t, mPose),
          Kids.at(C, 'nadeen', 0.7, 0.7, t, nPose),
        ]);
      const kb = Work.fadeIn(t, tPies - 0.3, 0.6);
      s += Work.sheet(1040, 40, 840, 860, kb);
      if (kb > 0) {
        s += Work.head(1080, 96, 'Student council', 'School trip vote', kb, { size: 36 });
        s += PIE.pie(t, {
          cx: 1250,
          cy: 400,
          r: 150,
          angles: D.y8.angles,
          at: { draw: tPies + 0.2, labels: tNad },
          title: 'Year 8',
          hl: { i: 0, a: tNad + 1.2, col: Work.INK2 },
        });
        s += PIE.pie(t, {
          cx: 1670,
          cy: 400,
          r: 150,
          angles: D.y9.angles,
          at: { draw: tPies + 0.6, labels: tNad },
          title: 'Year 9',
          hl: { i: 0, a: tNad + 1.0, col: Work.RED_D },
        });
        s += PIE.legend(t, { a: tPies + 1.6, names: D.places, x: 1100, y: 640, gap: 250 });
        s += `<g opacity="${Work.fadeIn(t, tHana + 1.2).toFixed(3)}">${HUD.T(1250, 760, '240 students', { fam: 'Inter', weight: 600, size: 32 })}${HUD.T(1670, 760, '160 students', { fam: 'Inter', weight: 600, size: 32, fill: Work.RED_D })}</g>`;
      }
      s += HUD.bubble(t, tBig - 0.2, 'Book the big bus.', 640, 170, 820, 330, {
        size: 38,
        out: tHana + 0.6,
      });
      s += HUD.banner(t, tProp + 1.4, 'Comparing pie charts', { size: 66, y: 120, x: 540 });
      return s;
    },
  });
})();
