import { LetterSlot, LetterTile, QuizQuestion } from "@/constants/types";
import { getLetterScore } from "@/utils/scrabbleScore";
import { balancedRowLengths } from "@/utils/tileLayout";

export const FREE_CLUES_PER_QUESTION = 1;
export const MAX_REWARDED_CLUES_PER_QUESTION = 2;
export const MAX_CLUES_PER_QUESTION =
  FREE_CLUES_PER_QUESTION + MAX_REWARDED_CLUES_PER_QUESTION;
export const UNLIMITED_CLUES_PER_QUESTION = 99;

const MIN_SLOT_SIZE = 24;
const MAX_SLOT_SIZE = 44;
const SLOT_GAP = 6;
const HORIZONTAL_PADDING = 48;
const HORIZONTAL_PADDING_SMALL = 28;
/** Single-row answers need tiles at least this wide to stay on one line. */
const MIN_COMFORTABLE_SLOT_SIZE = 36;
const MIN_COMFORTABLE_SLOT_SIZE_SMALL = 32;

export function normalizeAnswer(answer: string): string {
  return answer.toUpperCase().replace(/[^A-Z]/g, "");
}

function horizontalPaddingForWidth(screenWidth: number): number {
  return screenWidth <= 375 ? HORIZONTAL_PADDING_SMALL : HORIZONTAL_PADDING;
}

function minComfortableSlotSize(screenWidth: number): number {
  return screenWidth <= 375 ? MIN_COMFORTABLE_SLOT_SIZE_SMALL : MIN_COMFORTABLE_SLOT_SIZE;
}

function computeSlotSize(letterCount: number, screenWidth: number): number {
  if (letterCount <= 0) return MAX_SLOT_SIZE;
  const maxSlot = screenWidth <= 375 ? 36 : MAX_SLOT_SIZE;
  const minSlot = screenWidth <= 375 ? MIN_SLOT_SIZE : 30;
  return Math.min(
    maxSlot,
    Math.max(
      minSlot,
      Math.floor((screenWidth - horizontalPaddingForWidth(screenWidth)) / letterCount) - SLOT_GAP,
    ),
  );
}

function isSmallLayout(screenWidth: number, screenHeight?: number): boolean {
  return screenWidth <= 375 || (screenHeight ?? 900) <= 700;
}

function layoutSlotSize(
  rowLength: number,
  screenWidth: number,
  screenHeight?: number,
): number {
  const isSmall = isSmallLayout(screenWidth, screenHeight);
  const horizontalPadding = isSmall ? HORIZONTAL_PADDING_SMALL : HORIZONTAL_PADDING;
  const tileBankPadding = isSmall ? 4 : 8;
  const slotGap = isSmall ? 4 : SLOT_GAP;
  const maxSlot = isSmall ? 36 : MAX_SLOT_SIZE;
  const minSlot = isSmall ? MIN_SLOT_SIZE : 30;

  return Math.min(
    maxSlot,
    Math.max(
      minSlot,
      Math.floor(
        (screenWidth - horizontalPadding - tileBankPadding - (rowLength - 1) * slotGap) /
          rowLength,
      ),
    ),
  );
}

function rowFitsOnScreen(
  letterCount: number,
  screenWidth: number,
  screenHeight?: number,
): boolean {
  const minComfortable = isSmallLayout(screenWidth, screenHeight)
    ? MIN_COMFORTABLE_SLOT_SIZE_SMALL
    : MIN_COMFORTABLE_SLOT_SIZE;
  return layoutSlotSize(letterCount, screenWidth, screenHeight) >= minComfortable;
}

function packWordsIntoRows(
  words: string[],
  screenWidth: number,
  screenHeight?: number,
): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];

  for (const word of words) {
    const letters = normalizeAnswer(word).split("");
    const nextLen = currentRow.length + letters.length;

    if (
      currentRow.length === 0 ||
      rowFitsOnScreen(nextLen, screenWidth, screenHeight) ||
      nextLen <= 8
    ) {
      currentRow.push(...letters);
      continue;
    }

    rows.push(currentRow);
    currentRow = [...letters];
  }

  if (currentRow.length > 0) {
    rows.push(currentRow);
  }

  return rows;
}

function wordRowsFromAnswer(
  answer: string,
  screenWidth: number,
  screenHeight?: number,
): string[][] | null {
  const words = answer
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length <= 1) return null;

  return packWordsIntoRows(words, screenWidth, screenHeight);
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
  screenWidth?: number,
  screenHeight?: number,
): number[] {
  const width = screenWidth ?? 390;
  const answerRows = answerToRows(question.answer, width, screenHeight);
  const answerLetterCount = normalizeAnswer(question.answer).length;

  if (question.tileBankRowLengths?.length) {
    const explicit = question.tileBankRowLengths;
    const explicitCount = explicit.reduce((sum, rowLen) => sum + rowLen, 0);
    const decoyCount = (question.decoyLetters ?? []).length;

    if (decoyCount === 0 && explicitCount === answerLetterCount) {
      return answerRows.map((row) => row.length);
    }

    return explicit;
  }

  const decoyCount = (question.decoyLetters ?? []).length;
  if (decoyCount === 0) {
    return answerRows.map((row) => row.length);
  }
  const letterCount =
    answerRows.reduce((sum, row) => sum + row.length, 0) + decoyCount;
  return balancedRowLengths(letterCount);
}
function splitLettersIntoBalancedRows(letters: string[], screenWidth: number): string[][] {
  const count = letters.length;
  if (count <= 1) return [letters];

  const topLen = Math.ceil(count / 2);
  const bottomLen = count - topLen;
  if (
    rowFitsOnScreen(topLen, screenWidth) &&
    rowFitsOnScreen(bottomLen, screenWidth)
  ) {
    return [letters.slice(0, topLen), letters.slice(topLen)];
  }

  const lengths = balancedRowLengths(count);
  const rows: string[][] = [];
  let offset = 0;
  for (const len of lengths) {
    rows.push(letters.slice(offset, offset + len));
    offset += len;
  }
  return rows;
}

/** Lay out answer letters: pack words onto shared rows when they fit on screen. */
export function answerToRows(
  answer: string,
  screenWidth?: number,
  screenHeight?: number,
): string[][] {
  const width = screenWidth ?? 390;
  const wordRows = wordRowsFromAnswer(answer, width, screenHeight);
  if (wordRows) return wordRows;

  const allLetters = normalizeAnswer(answer).split("");

  if (rowFitsOnScreen(allLetters.length, width)) {
    return [allLetters];
  }

  return splitLettersIntoBalancedRows(allLetters, width);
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
  const rows = answerToRows(question.answer, screenWidth, screenHeight);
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
