/** UK Scrabble letter values (Collins / standard English). */
const LETTER_VALUES: Record<string, number> = {
  A: 1,
  B: 3,
  C: 3,
  D: 2,
  E: 1,
  F: 4,
  G: 2,
  H: 4,
  I: 1,
  J: 8,
  K: 5,
  L: 1,
  M: 3,
  N: 1,
  O: 1,
  P: 3,
  Q: 10,
  R: 1,
  S: 1,
  T: 1,
  U: 1,
  V: 4,
  W: 4,
  X: 8,
  Y: 4,
  Z: 10,
};

export function getLetterScore(letter: string): number {
  return LETTER_VALUES[letter.toUpperCase()] ?? 0;
}

/** Sum Scrabble values for every letter in an answer (spaces ignored). */
export function scoreAnswer(answer: string): number {
  return answer
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .split("")
    .reduce((sum, letter) => sum + getLetterScore(letter), 0);
}

export function maxLetterScore(answers: string[]): number {
  return answers.reduce((sum, answer) => sum + scoreAnswer(answer), 0);
}
