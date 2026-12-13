import {
  QUIZ_1950_PIVOTS,
  QUIZ_1950_SETBACKS,
  QUIZ_1950_WINS,
} from "@/constants/quiz1950Bonuses";
import {
  QUIZ_1954_PIVOTS,
  QUIZ_1954_SETBACKS,
  QUIZ_1954_WINS,
} from "@/constants/quiz1954Bonuses";
import {
  QUIZ_1966_PIVOTS,
  QUIZ_1966_SETBACKS,
  QUIZ_1966_WINS,
} from "@/constants/quiz1966Bonuses";
import { QuizPackId, QuizQuestion } from "@/constants/types";
import { getDisplayLevel } from "@/utils/wcLevels";

/**
 * Bonus quizzes — three per level (Setbacks, Pivots & Tactics, Wins), each
 * unlocked once that level's main quiz is complete.
 *
 * ADDING A LEVEL'S BONUS QUIZZES
 * 1. Create `constants/quiz<YEAR>Bonuses.ts` exporting the three question
 *    arrays (copy `quiz1966Bonuses.ts`; put images under
 *    `assets/images/quiz/<YEAR>/{setbacks,pivots,wins}/`).
 * 2. Add the year to `BONUS_QUIZZES` below.
 * That's all — the bonus hub, unlock rule, scores and Daily Challenge pool
 * pick it up automatically. A level may ship with only some of its packs.
 */

export type BonusPackId = Exclude<QuizPackId, "main">;

export const BONUS_PACK_IDS: BonusPackId[] = ["setbacks", "pivots", "wins"];

export type BonusPackCopy = {
  /** Full title, e.g. on the in-quiz header. */
  title: string;
  /** Card title in the bonus hub. */
  cardTitle: string;
  /** Short name used in Daily Challenge labels, e.g. "1950 Pivots". */
  shortTitle: string;
  emoji: string;
};

export const BONUS_PACK_COPY: Record<BonusPackId, BonusPackCopy> = {
  setbacks: {
    title: "Bonus Quiz – Setbacks",
    cardTitle: "Setbacks & Controversies",
    shortTitle: "Setbacks",
    emoji: "⚡",
  },
  pivots: {
    title: "Bonus Quiz – Pivots & Tactics",
    cardTitle: "Pivots & Tactics",
    shortTitle: "Pivots",
    emoji: "🧭",
  },
  wins: {
    title: "Bonus Quiz – Wins & Celebrations",
    cardTitle: "Wins & Celebrations",
    shortTitle: "Wins",
    emoji: "🏅",
  },
};

const BONUS_QUIZZES: Record<number, Partial<Record<BonusPackId, QuizQuestion[]>>> = {
  1966: {
    setbacks: QUIZ_1966_SETBACKS,
    pivots: QUIZ_1966_PIVOTS,
    wins: QUIZ_1966_WINS,
  },
  1950: {
    setbacks: QUIZ_1950_SETBACKS,
    pivots: QUIZ_1950_PIVOTS,
    wins: QUIZ_1950_WINS,
  }, // Level 2
  1954: {
    setbacks: QUIZ_1954_SETBACKS,
    pivots: QUIZ_1954_PIVOTS,
    wins: QUIZ_1954_WINS,
  }, // Level 3
};

export function isBonusPackId(pack: QuizPackId): pack is BonusPackId {
  return pack !== "main";
}

export function getBonusQuestions(year: number, pack: BonusPackId): QuizQuestion[] {
  return BONUS_QUIZZES[year]?.[pack] ?? [];
}

/** Bonus packs authored for this level, in display order. */
export function getBonusPackIds(year: number): BonusPackId[] {
  return BONUS_PACK_IDS.filter((pack) => getBonusQuestions(year, pack).length > 0);
}

export function hasBonusPacks(year: number): boolean {
  return getBonusPackIds(year).length > 0;
}

/** Years with at least one bonus pack, in level order (1966 = Level 1). */
export function getBonusYears(): number[] {
  return Object.keys(BONUS_QUIZZES)
    .map(Number)
    .filter(hasBonusPacks)
    .sort((a, b) => getDisplayLevel(a) - getDisplayLevel(b));
}

/** e.g. "1950 Pivots" */
export function bonusPackLabel(year: number, pack: BonusPackId): string {
  return `${year} ${BONUS_PACK_COPY[pack].shortTitle}`;
}
