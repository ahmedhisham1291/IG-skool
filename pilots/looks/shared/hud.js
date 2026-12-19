// The distance card shared by both looks: the brass arc, the running total and the sums.
(() => {
  const { ease, prog } = TL;
  const panel = document.getElementById('panel');
  const pop = (t, a, d = 0.45) => (t < a ? 0 : ease.back(prog(t, a, d)));

  function ring(frac, t) {
    const r = 48,
      cx = 60,
      cy = 60,
      a0 = -Math.PI / 2,
      a1 = a0 + 2 * Math.PI * frac;
    const pt = (a) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
    const large = frac > 0.5 ? 1 : 0;
    const arc =
      frac <= 0
        ? ''
        : frac >= 0.999
          ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#C9A35B" stroke-width="7"/>`
          : `<path d="M ${pt(a0)} A ${r} ${r} 0 ${large} 1 ${pt(a1)}" fill="none" stroke="#C9A35B" stroke-width="7" stroke-linecap="round"/>`;
    const end =
      frac > 0
        ? `<circle cx="${cx + r * Math.cos(a1)}" cy="${cy + r * Math.sin(a1)}" r="9" fill="#C9A35B"/>`
        : '';
    const pct = Math.round(frac * 100);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#24476F" stroke-width="7"/>${arc}${end}
      <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-family="Jost" font-weight="600" font-size="28" fill="#fff">${pct}%</text>`;
  }

  function hud(t) {
    const r = TL.runner(t);
    const run = r.run;
    document.getElementById('ring').innerHTML = ring(run / TL.total, t);
    const done = TL.sides.filter((s) => t >= s.t + s.dur).length;
    const num = document.getElementById('num');
    num.textContent = `${Math.round(run)} m`;
    const big = pop(t, TL.tTotal, 0.6);
    num.style.color = t >= TL.tTotal ? '#C9A35B' : '#fff';
    num.style.transform = `scale(${t >= TL.tTotal ? 0.8 + 0.2 * big : 1})`;
    num.style.transformOrigin = '0 70%';
    const terms = TL.sides
      .map((s, i) => {
        const k = pop(t, s.t + s.dur, 0.45);
        return i < done
          ? `${i ? '<span style="color:#B9C6D8">&nbsp;+&nbsp;</span>' : ''}<span style="transform:scale(${k})">${s.len}</span>`
          : '';
      })
      .join('');
    const k = pop(t, TL.tTotal, 0.5);
    document.getElementById('eq').innerHTML =
      terms +
      (t >= TL.tTotal
        ? `<span style="transform:scale(${k});color:#C9A35B">&nbsp;= 160 m</span>`
        : '');
    const k2 = pop(t, TL.tFormula, 0.5);
    document.getElementById('f2').innerHTML =
      t >= TL.tFormula
        ? `<span style="display:inline-block;transform:scale(${k2});transform-origin:0 50%">or 2 × (50 + 30) = 160</span>`
        : '';
    const inP = ease.out(prog(t, 0.6, 0.7));
    panel.style.opacity = inP;
    panel.style.transform = `translateY(${(1 - inP) * -40}px)`;
  }

  window.HUD = hud;
})();
