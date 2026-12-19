/* Ahmed, the teacher: the recurring adult presenter. A stylised cartoon drawn from the owner's
 * own description and reference photos (the photos are never stored in the repository). */
/* global Cast */
Cast.define({
  id: 'ahmed',
  name: 'Ahmed',
  role: 'teacher',
  height: 316,
  skin: '#D9A47F',
  head: { rx: 38, ry: 44 },
  eyes: { rx: 8.5, ry: 9.5, iris: 6.6, color: '#4A2E1E' },
  brows: { color: '#1E1A1A', w: 6.5 },
  hair: { style: 'swept', color: '#1E1A1A', volume: 12, puff: 6, line: 0.6, quiff: 1 },
  beard: { color: '#2A211E', opacity: 0.3 },
  glasses: null, // optional accessory: { color: '#6E737A' }
  body: {
    foot: 9,
    shin: 64,
    thigh: 62,
    torso: 92,
    neck: 10,
    neckW: 22,
    shoulders: 96,
    hips: 74,
    upperArm: 56,
    foreArm: 50,
    hand: 11,
    arm: 19,
    leg: 22,
  },
  outfit: {
    top: { kind: 'tee', color: '#0F2542' },
    bottom: { kind: 'shorts', color: '#5D7392' },
    socks: '#F5F7FA',
    shoes: { color: '#A9C8E8', sole: '#FFFFFF' },
  },
  outfits: {
    hoodie: {
      top: { kind: 'hoodie', color: '#8A929C' },
      bottom: { kind: 'shorts', color: '#2B3A55' },
      socks: '#F5F7FA',
      shoes: { color: '#A9C8E8', sole: '#FFFFFF' },
    },
  },
  palette: {
    skin: '#D9A47F',
    hair: '#1E1A1A',
    stubble: '#2A211E',
    eyes: '#4A2E1E',
    tee: '#0F2542',
    shorts: '#5D7392',
    trainers: '#A9C8E8',
    hoodie: '#8A929C',
    glasses: '#6E737A',
  },
});
