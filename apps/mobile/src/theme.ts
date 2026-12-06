// Design tokens from CLAUDE.md. Structured so a dark theme can follow.
export const colors = {
  navy: '#0F2542',
  blue: '#3498DB',
  lightBlue: '#8FD0FF',
  yellow: '#FFC857',
  mint: '#6EE7B7',
  red: '#FF8585',
  slate50: '#F8FAFC',
  slate600: '#475569',
  white: '#FFFFFF',
} as const;

/** 4-point spacing grid. */
export const space = (steps: number) => steps * 4;

export const radius = { card: 12, button: 10 } as const;
