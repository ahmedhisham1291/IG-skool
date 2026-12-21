// Scene 4, with me: slide 4, the club choices of 8A and 8B (two sets, same categories): a dual
// bar chart; robotics 14 against 9. Slide 5, Hussein's mobile data by month, split into video,
// games and messages, with each month's total: a compound bar chart; March 6 + 3 + 1 = 10 GB.
(() => {
  const W = Work;
  const { P, H, by, ink, tabs, verdict } = St;
  const CL = D.clubs,
    DA = D.data;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tS4 = S.said('Slide four'),
        tTwoSets = S.said('Two sets of data, with'),
        tWhich1 = S.said('Which chart'),
        tDual = S.said('A dual bar chart'),
        tSide = S.said('Two bars side by side'),
        tMore = S.said('More eight B'),
        tS5 = S.said('Slide five'),
        tWants = S.said('He wants each part'),
        tWhich2 = S.said('Which chart', tWants),
        tComp = S.said('A compound bar chart'),
        tEach = S.said('Each month is one bar'),
        tMarch = S.said('In March'),
        tTen = S.said('Ten gigabytes'),
        tPie = S.said('A pie chart could');
      const poses = {
        hussein: by(t, [
          [0, P('stand', 'listening', 25)],
          [tS5, H('phone', 'determined', 20, { headTilt: 6 })],
          [tComp, P('present', 'explaining', 55)],
          [tPie, P('armsFolded', 'smug', 25)],
        ]),
        rehab: by(t, [
          [0, P('think', 'thinking', 15)],
          [tDual, P('point', 'explaining', 50)],
          [tMore, P('stand', 'listening', 15)],
          [tWhich2, P('think', 'thinking', 15)],
          [tComp, P('stand', 'listening', 15)],
        ]),
        omar: by(t, [
          [0, P('think', 'thinking', -20)],
          [tSide, P('stand', 'listening', -15)],
          [tMore, P('count', 'explaining', -20)],
          [tS5, P('armsFolded', 'listening', -20)],
          [tPie, P('shrug', 'deadpan', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.6, 1.4, -4.6], to: [-0.4, 1.45, -5.0] });
      s += W.sheet(1040, 40, 820, 880, W.fadeIn(t, 0.2, 0.5));
      const cur = t < tS5 ? 4 : 5;
      s += tabs(
        1080,
        70,
        t > tS4 - 0.2 ? cur : 0,
        W.fadeIn(t, 0.3),
        t < tS5 ? [1, 2, 3] : [1, 2, 3, 4],
      );
      s += HUD.banner(t, 0.3, 'Your go, with me', { size: 54, y: 120, x: 540, out: tS4 + 0.8 });
      // slide 4: dual bar chart
      const k1 = W.fadeIn(t, tS4, 0.5) * (1 - W.fadeIn(t, tS5 - 0.3, 0.4));
      if (k1 > 0) {
        const o = {
          x: 1160,
          y: 720,
          w: 640,
          h: 380,
          max: 15,
          tick: 3,
          yTitle: 'Number of students',
          labels: CL.names,
          yt: 54,
        };
        let a = HUD.T(1080, 170, 'Club for next term: 8A and 8B', {
          anchor: 'start',
          size: 32,
          fill: W.INK,
        });
        a += ink(t, tTwoSets, 1080, 214, 'Two sets of data, the same four clubs', {
          size: 26,
          fill: W.INK2,
        });
        a += HUD.timedPill(t, 1450, 470, 'Which chart?', tWhich1, {
          tone: 'sky',
          size: 40,
          out: tDual - 0.1,
        });
        const kc = W.fadeIn(t, tDual, 0.5);
        if (kc > 0) {
          a += Ch.axes(o, kc);
          const g = (base) => (i) => K.ease.io(K.prog(t, base + i * 0.3, 0.7));
          a += Ch.dual(o, CL.a, CL.b, g(tSide), g(tSide + 0.15));
          a += Ch.legend(1500, 270, ['8A', '8B'], kc, Ch.COL, 26);
          if (t > tMore) {
            const kk = W.fadeIn(t, tMore, 0.5),
              slot = o.w / 4,
              x0 = o.x + slot * 3 + slot / 2 - slot * 0.32;
            a += `<rect x="${x0 - 8}" y="${Ch.yOf(o, 14) - 50}" width="${slot * 0.64 + 16}" height="${o.y - Ch.yOf(o, 14) + 50}" rx="10" fill="none" stroke="${W.BRASS}" stroke-width="4" opacity="${kk.toFixed(3)}"/>`;
            a += ink(t, tMore + 0.2, x0 + slot * 0.16, Ch.yOf(o, 9) - 12, '9', {
              anchor: 'middle',
              fam: 'Jost',
              weight: 600,
              size: 30,
            });
            a += ink(t, tMore + 0.2, x0 + slot * 0.48, Ch.yOf(o, 14) - 14, '14', {
              anchor: 'middle',
              fam: 'Jost',
              weight: 600,
              size: 30,
            });
          }
        }
        a += verdict(t, tDual, 1080, 850, true, 'Dual bar chart: two sets, side by side', {
          size: 30,
        });
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // slide 5: compound bar chart
      const k2 = W.fadeIn(t, tS5, 0.5);
      if (k2 > 0) {
        const o = {
          x: 1180,
          y: 720,
          w: 600,
          h: 400,
          max: 12,
          tick: 2,
          yTitle: 'Mobile data (GB)',
          labels: DA.months,
          yt: 54,
        };
        let a = HUD.T(1080, 170, "Hussein's mobile data each month", {
          anchor: 'start',
          size: 32,
          fill: W.INK,
        });
        a += ink(t, tWants, 1080, 214, 'Each part, and the total for each month', {
          size: 26,
          fill: W.INK2,
        });
        a += HUD.timedPill(t, 1450, 470, 'Which chart?', tWhich2, {
          tone: 'sky',
          size: 40,
          out: tComp - 0.1,
        });
        const kc = W.fadeIn(t, tComp, 0.5);
        if (kc > 0) {
          a += Ch.axes(o, kc);
          a += Ch.compound(o, DA.gb, (i, j) =>
            K.ease.io(K.prog(t, tEach + i * 0.5 + j * 0.25, 0.5)),
          );
          a += Ch.legend(1240, 270, DA.parts, kc, Ch.COL, 24);
          const slot = o.w / 4,
            bw = slot * 0.5,
            x = o.x + slot * 2 + (slot - bw) / 2;
          if (t > tMarch) {
            const kk = W.fadeIn(t, tMarch, 0.5);
            const parts = DA.gb[2];
            let base = 0;
            parts.forEach((v, j) => {
              const yc = Ch.yOf(o, base + v / 2);
              a += ink(t, tMarch + 0.6 + j * 0.9, x + bw + 14, yc + 9, `${v} GB`, {
                size: 24,
                fill: W.INK,
              });
              base += v;
            });
            a += `<rect x="${x - 6}" y="${Ch.yOf(o, 10) - 6}" width="${bw + 12}" height="${o.y - Ch.yOf(o, 10) + 12}" fill="none" stroke="${W.BRASS}" stroke-width="4" opacity="${kk.toFixed(3)}"/>`;
          }
          if (t > tTen) {
            const kk = K.ease.io(K.prog(t, tTen, 0.8)),
              y = Ch.yOf(o, DA.totals[2]);
            a += `<path d="M ${x} ${y} H ${x - (x - o.x) * kk}" stroke="${W.BRASS_D}" stroke-width="3" stroke-dasharray="8 6"/>`;
            a += ink(
              t,
              tTen + 0.5,
              1080,
              800,
              `March: ${DA.gb[2].join(' + ')} = ${DA.totals[2]} GB in total`,
              { fam: 'Jost', weight: 600, size: 36 },
            );
          }
        }
        a += verdict(t, tComp, 1080, 862, true, 'Compound bar chart: parts and total', {
          size: 30,
        });
        // the pie chart could show one month only
        const kp = W.fadeIn(t, tPie, 0.5);
        if (kp > 0) {
          let p = `<rect x="1070" y="752" width="760" height="140" rx="14" fill="#FFFFFF" stroke="${W.LINE}" stroke-width="2"/>`;
          p += Ch.pie(1145, 822, 52, DA.gb[2]);
          p += HUD.T(1222, 810, 'A pie chart of March: one month only,', {
            anchor: 'start',
            fam: 'Inter',
            weight: 600,
            size: 26,
            fill: W.INK,
          });
          p += HUD.T(1222, 850, 'and no total.', {
            anchor: 'start',
            fam: 'Inter',
            weight: 600,
            size: 26,
            fill: W.RED_D,
          });
          a += `<g opacity="${kp.toFixed(3)}">${p}</g>`;
        }
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
