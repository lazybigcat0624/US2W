import {
  BONUS_PACK_COPY,
  getBonusPackIds,
  getBonusQuestions,
  isBonusPackId,
} from "@/constants/bonusPacks";
import { LEVEL1_YEAR } from "@/constants/game";
import { QUIZ_2012_QUESTIONS } from "@/constants/quiz2012";
import { QuizPackId, QuizQuestion } from "@/constants/types";
import { getDisplayLevel } from "@/utils/wcLevels";

export type QuizPackMeta = {
  id: QuizPackId;
  title: string;
  subtitle: string;
  emoji: string;
};

/**
 * Main quizzes by Games year. Only these are playable from the level map;
 * every other Games shows as "Coming soon".
 *
 * ADDING A LEVEL: create `constants/quiz<YEAR>.ts` (copy `quiz2012.ts`) and
 * add it here.
 */
const MAIN_QUIZZES: Record<number, QuizQuestion[]> = {
  [LEVEL1_YEAR]: QUIZ_2012_QUESTIONS,
};

/** Years with hand-authored main quizzes (playable from the level map). */
export const AUTHORED_QUIZ_YEARS = new Set(Object.keys(MAIN_QUIZZES).map(Number));

export function getQuizQuestions(year: number, pack: QuizPackId = "main"): QuizQuestion[] {
  if (isBonusPackId(pack)) return getBonusQuestions(year, pack);
  return MAIN_QUIZZES[year] ?? [];
}

export function hasQuizForYear(year: number): boolean {
  return AUTHORED_QUIZ_YEARS.has(year);
}

function bonusPackMeta(year: number, pack: Exclude<QuizPackId, "main">): QuizPackMeta {
  const copy = BONUS_PACK_COPY[pack];
  const count = getBonusQuestions(year, pack).length;
  return {
    id: pack,
    title: copy.title,
    subtitle: `${count} questions · ${copy.cardTitle.toLowerCase()}`,
    emoji: copy.emoji,
  };
}

/** Bonus packs authored for a level (empty when it has none yet). */
export function getBonusPacks(year: number): QuizPackMeta[] {
  return getBonusPackIds(year).map((pack) => bonusPackMeta(year, pack));
}

export function getQuizPackMeta(year: number, pack: QuizPackId): QuizPackMeta {
  if (isBonusPackId(pack)) {
    return bonusPackMeta(year, pack);
  }
  const count = getQuizQuestions(year).length;
  return {
    id: "main",
    title: year === LEVEL1_YEAR ? "Main quiz" : `Level ${getDisplayLevel(year)} · ${year}`,
    subtitle: `${count} questions · full ${year} Games`,
    emoji: "🏅",
  };
}

export function parseQuizPack(value: string | string[] | undefined): QuizPackId {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "setbacks" || raw === "pivots" || raw === "wins") return raw;
  return "main";
}
