// The board's ink colours and the one timed fade every drawing uses.
window.Work = {
  INK: '#0F2542',
  INK2: '#4A5D78', // muted ink on white (AA on #FFFFFF)
  LINE: '#DCE2EA',
  BRASS: '#C9A35B',
  BRASS_D: '#8A6A24',
  BRASS_L: '#FBF4E6',
  SKY_D: '#1C6FB7',
  SKY_L: '#E8F2FA',
  RED_D: '#B23434',
  GREEN_D: '#0E7A5B',
  fadeIn: (t, a, d = 0.4) => (a == null ? 0 : K.ease.out(K.prog(t, a, d))),
};
