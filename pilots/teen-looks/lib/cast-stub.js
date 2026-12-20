// The look samples read the shared cast's per-kid data files (pilots/cast/characters) without
// its cartoon rig: Cast.define only stores each kid's data.
window.Cast = { kids: {}, define: (d) => (window.Cast.kids[d.id] = d) };
