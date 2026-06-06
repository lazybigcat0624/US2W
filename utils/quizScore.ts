import { scoreAnswer } from "@/utils/scrabbleScore";

export const QUESTION_BASE_POINTS = 50;
export const STREAK_BONUS_PER = 10;
export const SPEED_BONUS_MS = 45_000;
export const SPEED_BONUS_POINTS = 25;

export type QuestionScoreInput = {
  answer: string;
  attemptNumber: number;
  elapsedMs: number;
  streakBefore: number;
};

export type QuestionScoreBreakdown = {
  base: number;
  letters: number;
  streak: number;
  speed: number;
  total: number;
};

export function scoreQuestion(input: QuestionScoreInput): QuestionScoreBreakdown {
  const base = QUESTION_BASE_POINTS;
  const letters = scoreAnswer(input.answer);
  const streak =
    input.streakBefore > 0 ? input.streakBefore * STREAK_BONUS_PER : 0;
  const speed =
    input.attemptNumber === 1 && input.elapsedMs <= SPEED_BONUS_MS
      ? SPEED_BONUS_POINTS
      : 0;

  return {
    base,
    letters,
    streak,
    speed,
    total: base + letters + streak + speed,
  };
}
