import { LetterSlot, LetterTile, QuizQuestion } from "@/constants/types";
import { getLetterScore } from "@/utils/scrabbleScore";

export function normalizeAnswer(answer: string): string {
  return answer.toUpperCase().replace(/[^A-Z]/g, "");
}

export function answerToRows(answer: string): string[][] {
  return answer
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .map((word) => word.split(""));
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

export function buildLetterTiles(question: QuizQuestion): LetterTile[] {
  const answerLetters = normalizeAnswer(question.answer).split("");
  const decoys = (question.decoyLetters ?? []).map((l) => l.toUpperCase());
  const combined = shuffle([...answerLetters, ...decoys]);

  return combined.map((letter, index) => ({
    id: `${question.id}-${index}-${letter}`,
    letter,
    points: getLetterScore(letter),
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

export function buildLetterSlots(question: QuizQuestion): LetterSlot[] {
  const rows = answerToRows(question.answer);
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
