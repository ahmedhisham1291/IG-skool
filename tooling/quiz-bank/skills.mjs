// What the lessons that get their first quiz from the bank teach, where that changes the marking
// (docs/adr/0147): in an `arithmetic` lesson the final number is asked, never a sum. Any other
// lesson has none.
const ARITHMETIC = [
  '01-integers/1-1-0f-lowest-common-multiple',
  '101-number-and-calculation/1-3-0a-negative-indices',
  '03-place-value-and-rounding/3-1-0a-multiplying-by-0-1-and-0-01',
  '03-place-value-and-rounding/3-1-0b-dividing-by-0-1-and-0-01',
  '03-place-value-and-rounding/3-2-0a-significant-figures',
  '103-decimals-percentages-and-rounding/3-1-0a-powers-of-10',
  '103-decimals-percentages-and-rounding/3-3-0a-compound-percentages',
  '103-decimals-percentages-and-rounding/3-4-0a-upper-and-lower-bounds',
  '04-decimals/4-3-0b-bigger-or-smaller-after-dividing',
  '04-decimals/4-4-0a-making-decimal-calculations-easier',
  '104-equations-and-inequalities/4-2-0a-simultaneous-equations',
  '104-equations-and-inequalities/4-3-0c-solving-two-sided-inequalities',
  '07-fractions/7-3-0a-subtracting-mixed-numbers',
  '07-fractions/7-4-0a-multiplying-by-a-mixed-number',
  '07-fractions/7-5-0a-dividing-by-a-fraction',
  '108-fractions/8-3-0a-cancelling-before-multiplying',
  '108-fractions/8-4-0a-cancelling-before-dividing',
  '10-percentages/10-1-0a-percentage-increase-and-decrease',
  '10-percentages/10-1-0b-a-change-as-a-percentage',
  '10-percentages/10-2-0a-using-a-multiplier',
  '111-ratio-and-proportion/11-1-0a-using-ratios',
  '111-ratio-and-proportion/11-2-0a-direct-proportion',
  '111-ratio-and-proportion/11-2-0b-inverse-proportion',
];
export const SKILLS = Object.fromEntries(ARITHMETIC.map((key) => [key, ['arithmetic']]));
