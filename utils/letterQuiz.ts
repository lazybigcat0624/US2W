import { LetterSlot, LetterTile, QuizQuestion } from "@/constants/types";
import { getLetterScore } from "@/utils/scrabbleScore";
import { balancedTwoRowLengths } from "@/utils/tileLayout";

export const FREE_CLUES_PER_QUESTION = 1;
/** One rewarded extra clue per question (closed-test rule). */
export const MAX_REWARDED_CLUES_PER_QUESTION = 1;
export const MAX_CLUES_PER_QUESTION =
  FREE_CLUES_PER_QUESTION + MAX_REWARDED_CLUES_PER_QUESTION;
export const UNLIMITED_CLUES_PER_QUESTION = 99;

/** Answers with at most this many letters stay on a single grid row. */
const MAX_SINGLE_ROW_LETTERS = 7;
/** Two-row splits with a row longer than this use three rows instead. */
const MAX_ANSWER_ROW_LETTERS = 9;

export function normalizeAnswer(answer: string): string {
  return answer.toUpperCase().replace(/[^A-Z]/g, "");
}

function parseAnswerWords(answer: string): string[] {
  return answer
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean);
}

function wordsToLetterGroups(words: string[]): string[][] {
  return words.map((word) => normalizeAnswer(word).split(""));
}

function explicitRowsToWordGroups(rows: string[]): string[][][] {
  return rows.map((row) => wordsToLetterGroups(row.trim().split(/\s+/).filter(Boolean)));
}

function rowLetterCount(words: string[]): number {
  return words.reduce((sum, word) => sum + normalizeAnswer(word).length, 0);
}

/**
 * Split words across at most two answer rows (word boundaries only).
 * When total length exceeds 7 letters, pick the split that balances row sizes.
 */
function partitionWordsIntoTwoRows(words: string[]): string[][] {
  const letterCounts = words.map((word) => normalizeAnswer(word).length);
  const totalLetters = letterCounts.reduce((sum, count) => sum + count, 0);

  let bestSplit = 1;
  let bestDiff = Number.POSITIVE_INFINITY;

  let leftLetters = 0;
  for (let i = 0; i < words.length - 1; i++) {
    leftLetters += letterCounts[i];
    const rightLetters = totalLetters - leftLetters;
    const diff = Math.abs(leftLetters - rightLetters);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i + 1;
    }
  }

  return [words.slice(0, bestSplit), words.slice(bestSplit)];
}

/**
 * Split words across three answer rows (word boundaries only).
 * Prefer balanced rows that stay within MAX_ANSWER_ROW_LETTERS.
 */
function partitionWordsIntoThreeRows(words: string[]): string[][] {
  if (words.length < 3) {
    return partitionWordsIntoTwoRows(words);
  }

  let bestRows: string[][] | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 0; i < words.length - 2; i++) {
    for (let j = i + 1; j < words.length - 1; j++) {
      const rows = [
        words.slice(0, i + 1),
        words.slice(i + 1, j + 1),
        words.slice(j + 1),
      ];
      const counts = rows.map(rowLetterCount);
      const overflow = counts.reduce(
        (sum, count) => sum + Math.max(0, count - MAX_ANSWER_ROW_LETTERS),
        0,
      );
      const maxCount = Math.max(...counts);
      const diff = maxCount - Math.min(...counts);
      const score = overflow * 1000 + maxCount * 10 + diff;

      if (score < bestScore) {
        bestScore = score;
        bestRows = rows;
      }
    }
  }

  return bestRows ?? [words];
}

function partitionWordsIntoAnswerRows(words: string[]): string[][] {
  const totalLetters = rowLetterCount(words);

  if (totalLetters <= MAX_SINGLE_ROW_LETTERS || words.length <= 1) {
    return [words];
  }

  const twoRows = partitionWordsIntoTwoRows(words);
  const twoRowMax = Math.max(...twoRows.map(rowLetterCount));

  if (twoRowMax > MAX_ANSWER_ROW_LETTERS && words.length >= 3) {
    return partitionWordsIntoThreeRows(words);
  }

  return twoRows;
}

function autoAnswerRowWordGroups(answer: string): string[][][] {
  const rowWords = partitionWordsIntoAnswerRows(parseAnswerWords(answer));
  return rowWords.map((row) => wordsToLetterGroups(row));
}

/** Answer grid rows as word groups — multiple words on one row get a visual gap. */
export function answerToRowWordGroups(
  answer: string,
  _screenWidth?: number,
  _screenHeight?: number,
  explicitRows?: string[],
): string[][][] {
  if (explicitRows?.length) {
    const fromRows = explicitRowsToWordGroups(explicitRows);
    // Ignore stale/mismatched answerRows so slots always match the tile bank.
    if (fromRows.flat(2).join("") === normalizeAnswer(answer)) {
      return fromRows;
    }
  }

  return autoAnswerRowWordGroups(answer);
}

function positionsFromRowLengths(lengths: number[]): { bankRow: number; bankCol: number }[] {
  const positions: { bankRow: number; bankCol: number }[] = [];
  for (let row = 0; row < lengths.length; row++) {
    for (let col = 0; col < lengths[row]; col++) {
      positions.push({ bankRow: row, bankCol: col });
    }
  }
  return positions;
}

function tileBankRowLengths(
  question: QuizQuestion,
  _screenWidth?: number,
  _screenHeight?: number,
): number[] {
  const answerLetterCount = normalizeAnswer(question.answer).length;
  const decoyCount = (question.decoyLetters ?? []).length;
  const totalCount = answerLetterCount + decoyCount;

  // Tile bank: max 2 rows — ≤7 tiles on one row, otherwise balanced (e.g. 15 → 8+7).
  return balancedTwoRowLengths(totalCount);
}

/** Lay out answer letters: pack words onto shared rows when they fit on screen. */
export function answerToRows(
  answer: string,
  screenWidth?: number,
  screenHeight?: number,
  explicitRows?: string[],
): string[][] {
  return answerToRowWordGroups(answer, screenWidth, screenHeight, explicitRows).map(
    (row) => row.flat(),
  );
}

export function countLockedCorrect(slots: LetterSlot[]): number {
  return slots.filter(
    (slot) => slot.locked && slot.letter === slot.expectedLetter,
  ).length;
}

export function isAnswerFullyCorrect(slots: LetterSlot[], answer: string): boolean {
  return (
    slots.length > 0 &&
    countLockedCorrect(slots) === normalizeAnswer(answer).length &&
    slots.every((slot) => slot.letter !== null)
  );
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildLetterTiles(
  question: QuizQuestion,
  screenWidth?: number,
  screenHeight?: number,
): LetterTile[] {
  const answerLetters = normalizeAnswer(question.answer).split("");
  const decoys = (question.decoyLetters ?? []).map((letter) => letter.toUpperCase());
  const allLetters = [...answerLetters, ...decoys];
  const positions = positionsFromRowLengths(
    tileBankRowLengths(question, screenWidth, screenHeight),
  );

  if (positions.length !== allLetters.length) {
    throw new Error(
      `Question ${question.id}: tile bank holds ${positions.length} tiles but ${allLetters.length} letters were provided.`,
    );
  }

  const shuffledLetters = shuffle(allLetters);

  return shuffledLetters.map((letter, index) => ({
    id: `${question.id}-${index}-${letter}`,
    letter,
    points: getLetterScore(letter),
    bankRow: positions[index].bankRow,
    bankCol: positions[index].bankCol,
  }));
}

/** Lock correct letters; eject wrong ones. Returns how many positions are now correct. */
export function applyAnswerCheck(slots: LetterSlot[]): {
  slots: LetterSlot[];
  newlyLocked: number;
  totalCorrect: number;
} {
  const next = slots.map((slot) => ({ ...slot }));
  let newlyLocked = 0;

  for (const slot of next) {
    if (slot.locked) continue;
    if (slot.letter === null) continue;

    if (slot.letter === slot.expectedLetter) {
      slot.locked = true;
      newlyLocked += 1;
    } else {
      slot.tileId = null;
      slot.letter = null;
    }
  }

  const totalCorrect = next.filter(
    (slot) => slot.locked && slot.letter === slot.expectedLetter,
  ).length;

  return { slots: next, newlyLocked, totalCorrect };
}

export function buildLetterSlots(
  question: QuizQuestion,
  screenWidth?: number,
  screenHeight?: number,
): LetterSlot[] {
  const rows = answerToRows(
    question.answer,
    screenWidth,
    screenHeight,
    question.answerRows,
  );
  let index = 0;

  return rows.flatMap((row) =>
    row.map((expectedLetter) => {
      const slot: LetterSlot = {
        index,
        expectedLetter,
        tileId: null,
        letter: null,
      };
      index += 1;
      return slot;
    }),
  );
}

export function slotsToAnswer(slots: LetterSlot[]): string {
  return slots.map((slot) => slot.letter ?? "").join("");
}

export function isSlotsComplete(slots: LetterSlot[]): boolean {
  return slots.every((slot) => slot.letter !== null);
}

export function isSlotsCorrect(slots: LetterSlot[], answer: string): boolean {
  return slotsToAnswer(slots) === normalizeAnswer(answer);
}

export function getAvailableTiles(tiles: LetterTile[], slots: LetterSlot[]): LetterTile[] {
  const usedTileIds = new Set(slots.map((slot) => slot.tileId).filter(Boolean));
  return tiles.filter((tile) => !usedTileIds.has(tile.id));
}

export function findFirstEmptySlotIndex(slots: LetterSlot[]): number | null {
  const empty = slots.find((slot) => slot.letter === null);
  return empty ? empty.index : null;
}
