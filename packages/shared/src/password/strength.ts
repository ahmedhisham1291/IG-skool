// How hard a password is to guess (docs/adr/0122): a small estimator of our own in the manner of
// zxcvbn, so that it runs in Node, Deno and React Native without a dictionary of megabytes.
// It cuts the password into the parts a guesser would try (a common word, a year, a run such as
// "1234" or "qwerty", a repeat, single characters) and adds up the cheapest way to build it, in
// powers of ten of guesses. Leaked passwords are the server's job (Supabase Auth).

/** Words, names and places found in guessable passwords, in lower case and without digits. */
const COMMON_WORDS = new Set(
  (
    'password passw pass word login welcome admin administrator user guest master secret access ' +
    'hello love iloveyou lovely baby angel princess prince king queen sunshine summer winter spring ' +
    'autumn flower star moon dragon monkey tiger lion shadow hunter soccer football baseball ' +
    'basketball hockey sport champion winner super batman superman pokemon minecraft roblox fortnite ' +
    'computer internet google facebook instagram whatsapp youtube apple samsung iphone android ' +
    'mobile phone test testing demo sample temp change changeme letmein trustno default school ' +
    'student teacher math maths english science class family mother father mama baba mum mummy dad ' +
    'daddy brother sister friend forever happy smile money bank power magic freedom whatever ' +
    'january february march april may june july august september october november december monday ' +
    'tuesday wednesday thursday friday saturday sunday egypt cairo giza alexandria masr misr ahly ' +
    'zamalek liverpool chelsea arsenal barcelona madrid messi ronaldo salah habibi habibti allah ' +
    'bismillah inshallah islam ramadan mohamed mohammed muhammad mohammad ahmed ahmad mahmoud ' +
    'mostafa mustafa omar ali hassan hussein ibrahim youssef yousef khaled karim kareem amr tarek ' +
    'sara sarah mariam maryam fatma fatima nour noor aya heba mona dina yasmin yasmine salma hana ' +
    'layla laila malak farida adam michael daniel jessica ashley jordan charlie thomas robert igskool'
  ).split(' '),
);
const LONGEST_WORD = Math.max(...Array.from(COMMON_WORDS, (word) => word.length));

/** The rows of a keyboard and the alphabet, read both ways. */
const RUNS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'abcdefghijklmnopqrstuvwxyz', '01234567890'];
const ALL_RUNS = [...RUNS, ...RUNS.map((run) => Array.from(run).reverse().join(''))];

const LOOKALIKES: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  $: 's',
  '!': 'i',
};

// Costs in powers of ten of guesses.
const COST = {
  word: 1.8,
  year: 1.5,
  run: 1.3,
  /** Each further copy of the character or the block before. */
  repeat: 0.3,
  /** A letter in a word: far fewer than 26 ways, because words follow patterns. */
  letter: 0.8,
  /** A capital inside a word. */
  capital: 1.3,
  digit: 1,
  other: 1.5,
  /** Where one kind of part ends and the next begins. */
  join: 0.5,
} as const;

type Kind = 'letter' | 'digit' | 'other';

function kindOf(char: string): Kind {
  if (/[\p{L}\p{M}]/u.test(char)) return 'letter';
  return /\p{N}/u.test(char) ? 'digit' : 'other';
}

function charCost(chars: string[], at: number): number {
  const char = chars[at] ?? '';
  const kind = kindOf(char);
  if (kind !== 'letter') return COST[kind];
  const inside = at > 0 && kindOf(chars[at - 1] ?? '') === 'letter';
  return inside && /\p{Lu}/u.test(char) ? COST.capital : COST.letter;
}

/** The cost of `part` as one thing a guesser tries, or null when it is not one. */
function partCost(part: string, plain: string): number | null {
  if (/^(19|20)\d\d$/.test(part)) return COST.year;
  if (part.length >= 3 && COMMON_WORDS.has(part)) return COST.word;
  if (part.length >= 3 && COMMON_WORDS.has(plain)) return COST.word + 0.3;
  if (part.length >= 3 && ALL_RUNS.some((run) => run.includes(part))) return COST.run;
  return null;
}

/** Powers of ten of guesses for the cheapest way to build the password. */
export function guessesLog10(password: string): number {
  // The policy ends at 72 bytes; more characters cannot make the answer different.
  const chars = Array.from(password.normalize('NFKC')).slice(0, 72);
  const lower = chars.map((char) => char.toLowerCase());
  const plain = lower.map((char) => LOOKALIKES[char] ?? char);
  const best: number[] = [0];
  for (let end = 1; end <= chars.length; end++) {
    const last = end - 1;
    const joins = last > 0 && kindOf(chars[last] ?? '') !== kindOf(chars[last - 1] ?? '');
    let cost = (best[last] ?? 0) + charCost(chars, last) + (joins ? COST.join : 0);
    for (let size = 1; size <= Math.max(LONGEST_WORD, end / 2) && size <= end; size++) {
      const start = end - size;
      const before = best[start] ?? 0;
      const part = lower.slice(start, end).join('');
      if (start >= size && lower.slice(start - size, start).join('') === part) {
        cost = Math.min(cost, before + COST.repeat);
      }
      const known = partCost(part, plain.slice(start, end).join(''));
      if (known !== null) cost = Math.min(cost, before + known + (start > 0 ? COST.join : 0));
    }
    best.push(cost);
  }
  return best[chars.length] ?? 0;
}

/** 0 and 1 too weak, 2 weak, 3 good, 4 very good. */
export type PasswordStrength = 0 | 1 | 2 | 3 | 4;
/** The least score a new password needs: only good and very good ones are accepted. */
export const PASSWORD_MIN_STRENGTH = 3;

/** The score of a password on its own, without the rules of the policy. */
export function strengthScore(password: string): PasswordStrength {
  const guesses = guessesLog10(password);
  return guesses >= 12 ? 4 : guesses >= 9 ? 3 : guesses >= 6 ? 2 : guesses >= 3 ? 1 : 0;
}
