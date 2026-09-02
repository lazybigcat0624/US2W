import { LetterSlot, LetterTile } from "@/constants/types";
import { normalizeAnswer } from "@/utils/letterQuiz";

export type PowerUpId =
  | "plus_2"
  | "paired"
  | "plus_3"
  | "plus_4"
  | "word_reveal"
  | "next_word"
  | "random_word"
  | "last_word"
  | "vowels";

export type PowerUpDef = {
  id: PowerUpId;
  label: string;
  description: string;
  /** Lifetime points required before the button appears (still costs 1 token). */
  unlockAt: number;
};

/** Unlock ladder. +1 Letter at 0 pts remains the free CLUE — not a power-up. */
export const POWER_UP_DEFS: PowerUpDef[] = [
  { id: "plus_2", label: "+2 Letters", description: "Reveal next 2 empty letters", unlockAt: 250 },
  { id: "paired", label: "Paired Letters", description: "Reveal 2 letters sitting together", unlockAt: 500 },
  { id: "plus_3", label: "+3 Letters", description: "Reveal next 3 empty letters", unlockAt: 1000 },
  { id: "plus_4", label: "+4 Letters", description: "Reveal next 4 empty letters", unlockAt: 1750 },
  { id: "word_reveal", label: "Word Reveal", description: "Finish first unfinished word", unlockAt: 2500 },
  { id: "next_word", label: "Next Word", description: "Finish next unfinished word", unlockAt: 3500 },
  { id: "random_word", label: "Random Word", description: "Finish one random unfinished word", unlockAt: 5000 },
  { id: "last_word", label: "Last Word", description: "Finish the last word only", unlockAt: 6500 },
  { id: "vowels", label: "Vowels Reveal", description: "Fill all remaining vowels", unlockAt: 8000 },
];

const VOWELS = new Set(["A", "E", "I", "O", "U"]);

export type WordRange = {
  wordIndex: number;
  start: number;
  end: number;
  length: number;
};

export type PowerUpContext = {
  answer: string;
  answerRows?: string[];
};

function parseAnswerWords(answer: string, answerRows?: string[]): string[] {
  if (answerRows?.length) {
    return answerRows.flatMap((row) => row.trim().split(/\s+/).filter(Boolean));
  }
  return answer.trim().split(/\s+/).filter(Boolean);
}

/** Word boundaries aligned with `buildLetterSlots` / `answerRows`. */
export function getWordRanges(answer: string, answerRows?: string[]): WordRange[] {
  const words = parseAnswerWords(answer, answerRows)
    .map((word) => normalizeAnswer(word))
    .filter(Boolean);

  const ranges: WordRange[] = [];
  let cursor = 0;
  words.forEach((word, wordIndex) => {
    ranges.push({
      wordIndex,
      start: cursor,
      end: cursor + word.length - 1,
      length: word.length,
    });
    cursor += word.length;
  });
  return ranges;
}

export function isPowerUpUnlocked(id: PowerUpId, lifetimePoints: number): boolean {
  const def = POWER_UP_DEFS.find((item) => item.id === id);
  return Boolean(def && lifetimePoints >= def.unlockAt);
}

export function getUnlockedPowerUps(lifetimePoints: number): PowerUpDef[] {
  return POWER_UP_DEFS.filter((def) => lifetimePoints >= def.unlockAt);
}

/** Power-ups that crossed their unlock threshold when lifetime went from `before` → `after`. */
export function getNewlyUnlockedPowerUps(before: number, after: number): PowerUpDef[] {
  if (after <= before) return [];
  return POWER_UP_DEFS.filter((def) => before < def.unlockAt && after >= def.unlockAt);
}

function isEmptyUnlocked(slot: LetterSlot | undefined): boolean {
  return Boolean(slot && !slot.locked && slot.letter === null);
}

function isLockedCorrect(slot: LetterSlot | undefined): boolean {
  return Boolean(slot?.locked && slot.letter === slot.expectedLetter);
}

function wordNeedsHelp(slots: LetterSlot[], range: WordRange): boolean {
  for (let i = range.start; i <= range.end; i++) {
    if (!isLockedCorrect(slots[i])) return true;
  }
  return false;
}

export function getUnfinishedWordRanges(
  slots: LetterSlot[],
  answer: string,
  answerRows?: string[],
): WordRange[] {
  return getWordRanges(answer, answerRows).filter((range) => wordNeedsHelp(slots, range));
}

export function findEmptyUnlockedIndices(slots: LetterSlot[]): number[] {
  return slots
    .filter((slot) => isEmptyUnlocked(slot))
    .map((slot) => slot.index);
}

/** Slot indices in a word that still need to be filled or corrected. */
function indicesToFillInWord(slots: LetterSlot[], range: WordRange): number[] {
  const indices: number[] = [];
  for (let i = range.start; i <= range.end; i++) {
    if (!isLockedCorrect(slots[i])) {
      indices.push(i);
    }
  }
  return indices;
}

function pickRandomUnfinishedWord(
  slots: LetterSlot[],
  answer: string,
  answerRows?: string[],
): WordRange | null {
  const unfinished = getUnfinishedWordRanges(slots, answer, answerRows);
  if (unfinished.length === 0) return null;
  return unfinished[Math.floor(Math.random() * unfinished.length)];
}

function remainingVowelIndices(slots: LetterSlot[]): number[] {
  return slots
    .filter((slot) => {
      if (isLockedCorrect(slot)) return false;
      return VOWELS.has(slot.expectedLetter.toUpperCase());
    })
    .map((slot) => slot.index);
}

/** Indices a power-up would reveal, or [] if it cannot run. */
export function getPowerUpTargetIndices(
  id: PowerUpId,
  slots: LetterSlot[],
  context: PowerUpContext,
): number[] {
  const { answer, answerRows } = context;

  switch (id) {
    case "plus_2":
      return findEmptyUnlockedIndices(slots).slice(0, 2);
    case "plus_3":
      return findEmptyUnlockedIndices(slots).slice(0, 3);
    case "plus_4":
      return findEmptyUnlockedIndices(slots).slice(0, 4);
    case "paired": {
      const empties = findEmptyUnlockedIndices(slots);
      const ranges = getWordRanges(answer, answerRows);
      for (const index of empties) {
        const pair = index + 1;
        if (!empties.includes(pair)) continue;
        const sameWord = ranges.some(
          (range) => index >= range.start && pair <= range.end,
        );
        if (sameWord) return [index, pair];
      }
      return [];
    }
    case "word_reveal": {
      const unfinished = getUnfinishedWordRanges(slots, answer, answerRows);
      const first = unfinished[0];
      return first ? indicesToFillInWord(slots, first) : [];
    }
    case "next_word": {
      const unfinished = getUnfinishedWordRanges(slots, answer, answerRows);
      const next = unfinished[1];
      return next ? indicesToFillInWord(slots, next) : [];
    }
    case "random_word": {
      const pick = pickRandomUnfinishedWord(slots, answer, answerRows);
      return pick ? indicesToFillInWord(slots, pick) : [];
    }
    case "last_word": {
      const ranges = getWordRanges(answer, answerRows);
      const last = ranges[ranges.length - 1];
      if (!last || !wordNeedsHelp(slots, last)) return [];
      return indicesToFillInWord(slots, last);
    }
    case "vowels":
      return remainingVowelIndices(slots);
    default:
      return [];
  }
}

export function canApplyPowerUp(
  id: PowerUpId,
  slots: LetterSlot[],
  context: PowerUpContext,
  lifetimePoints: number,
): boolean {
  if (!isPowerUpUnlocked(id, lifetimePoints)) return false;

  const { answer, answerRows } = context;

  // Random word picks at apply-time; only require at least one unfinished word.
  if (id === "random_word") {
    return getUnfinishedWordRanges(slots, answer, answerRows).length > 0;
  }

  const targets = getPowerUpTargetIndices(id, slots, context);
  if (id === "plus_2") return targets.length === 2;
  if (id === "plus_3") return targets.length === 3;
  if (id === "plus_4") return targets.length === 4;
  if (id === "paired") return targets.length === 2;
  return targets.length > 0;
}

/**
 * Lock expected letters at the given indices, pulling matching tiles from the
 * bank or from misplaced unlocked slots (same pattern as free CLUE).
 */
export function applyLockedReveals(
  slots: LetterSlot[],
  indices: number[],
  tiles: LetterTile[],
): LetterSlot[] {
  if (indices.length === 0) return slots;

  const next = slots.map((slot) => ({ ...slot }));
  const usedTileIds = new Set(
    next.map((slot) => slot.tileId).filter((id): id is string => Boolean(id)),
  );
  const revealSet = new Set(indices);

  for (const targetIndex of indices) {
    const target = next[targetIndex];
    if (!target || isLockedCorrect(target)) continue;

    const expected = target.expectedLetter;

    if (target.tileId) {
      usedTileIds.delete(target.tileId);
    }

    let matchingTile = tiles.find(
      (tile) => tile.letter === expected && !usedTileIds.has(tile.id),
    );

    if (!matchingTile) {
      const misplacedIndex = next.findIndex(
        (slot) =>
          !slot.locked &&
          slot.tileId &&
          slot.index !== targetIndex &&
          !revealSet.has(slot.index) &&
          tiles.find((tile) => tile.id === slot.tileId)?.letter === expected,
      );
      if (misplacedIndex >= 0) {
        const misplaced = next[misplacedIndex];
        matchingTile = tiles.find((tile) => tile.id === misplaced.tileId);
        if (misplaced.tileId) usedTileIds.delete(misplaced.tileId);
        next[misplacedIndex] = {
          ...misplaced,
          tileId: null,
          letter: null,
        };
      }
    }

    if (matchingTile) {
      usedTileIds.add(matchingTile.id);
    }

    next[targetIndex] = {
      ...target,
      letter: expected,
      tileId: matchingTile?.id ?? null,
      locked: true,
    };
  }

  return next;
}
