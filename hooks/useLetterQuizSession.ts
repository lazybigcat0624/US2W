import { LetterSlot, LetterTile, QuizQuestion } from "@/constants/types";
import {
  applyAnswerCheck,
  buildLetterSlots,
  buildLetterTiles,
  countLockedCorrect,
  FREE_CLUES_PER_QUESTION,
  findFirstEmptySlotIndex,
  isAnswerFullyCorrect,
  isSlotsComplete,
  MAX_REWARDED_CLUES_PER_QUESTION,
  UNLIMITED_CLUES_PER_QUESTION,
} from "@/utils/letterQuiz";
import {
  applyLockedReveals,
  canApplyPowerUp,
  getPowerUpTargetIndices,
  PowerUpContext,
  PowerUpId,
} from "@/utils/powerUps";
import { scoreQuestion, type QuestionScoreBreakdown } from "@/utils/quizScore";
import {
  clearQuizSessionProgress,
  getQuizSessionProgress,
  saveQuizSessionProgress,
} from "@/utils/quizProgress";
import { scoreAnswer } from "@/utils/scrabbleScore";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dimensions } from "react-native";

type PreparedQuestion = QuizQuestion & {
  letterPoints: number;
  tiles: LetterTile[];
  slots: LetterSlot[];
};

type QuizSessionOptions = {
  unlimitedClues?: boolean;
  persistenceKey?: string;
  /** Fired once per correct answer with the points just earned. */
  onScoreAwarded?: (points: number) => void;
};

function prepareQuestion(question: QuizQuestion): PreparedQuestion {
  const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
  return {
    ...question,
    letterPoints: scoreAnswer(question.answer),
    tiles: buildLetterTiles(question, screenWidth, screenHeight),
    slots: buildLetterSlots(question, screenWidth, screenHeight),
  };
}

function prepareQuestions(questions: QuizQuestion[]): PreparedQuestion[] {
  return questions.map(prepareQuestion);
}

function cloneSlots(slots: LetterSlot[]): LetterSlot[] {
  return slots.map((slot) => ({ ...slot }));
}

/** Fill every slot with its correct letter using this session's own tiles. */
function buildSolvedSlots(question: PreparedQuestion): LetterSlot[] {
  const usedTileIds = new Set<string>();
  return question.slots.map((slot) => {
    const tile = question.tiles.find(
      (item) => item.letter === slot.expectedLetter && !usedTileIds.has(item.id),
    );
    if (tile) usedTileIds.add(tile.id);
    return {
      ...slot,
      tileId: tile?.id ?? null,
      letter: slot.expectedLetter,
      locked: true,
    };
  });
}

export function useLetterQuizSession(
  questions: QuizQuestion[],
  options: QuizSessionOptions = {},
) {
  const unlimitedClues = options.unlimitedClues ?? false;
  const persistenceKey = options.persistenceKey;
  const onScoreAwarded = options.onScoreAwarded;
  const [sessionQuestions, setSessionQuestions] = useState(() => prepareQuestions(questions));
  const [index, setIndex] = useState(0);
  const [slots, setSlots] = useState<LetterSlot[]>(() => cloneSlots(sessionQuestions[0]?.slots ?? []));
  const [revealed, setRevealed] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [checkFeedback, setCheckFeedback] = useState<string | null>(null);
  const [lastScoreBreakdown, setLastScoreBreakdown] =
    useState<QuestionScoreBreakdown | null>(null);
  const [streak, setStreak] = useState(0);
  const [attemptsOnQuestion, setAttemptsOnQuestion] = useState(0);
  const [cluesUsed, setCluesUsed] = useState(0);
  const [rewardedCluesGranted, setRewardedCluesGranted] = useState(0);
  /** Max 1 power-up per question (separate from free CLUE). */
  const [powerUpUsed, setPowerUpUsed] = useState(false);
  const [hasHydratedProgress, setHasHydratedProgress] = useState(!persistenceKey);
  const sessionQuestionsRef = useRef(sessionQuestions);
  sessionQuestionsRef.current = sessionQuestions;

  const questionStartedAt = useRef(Date.now());
  /** Prevents double-counting when Check is tapped twice before `revealed` commits. */
  const scoredQuestionIndexRef = useRef<number | null>(null);
  const rewardedCluesGrantedRef = useRef(0);
  const onScoreAwardedRef = useRef(onScoreAwarded);
  onScoreAwardedRef.current = onScoreAwarded;

  const currentQuestion = sessionQuestions[index];
  const totalQuestions = sessionQuestions.length;
  const progress = totalQuestions > 0 ? (index + 1) / totalQuestions : 0;

  const powerUpContext = useMemo<PowerUpContext>(
    () => ({
      answer: currentQuestion?.answer ?? "",
      answerRows: currentQuestion?.answerRows,
    }),
    [currentQuestion?.answer, currentQuestion?.answerRows],
  );

  const maxCluesThisQuestion = unlimitedClues
    ? UNLIMITED_CLUES_PER_QUESTION
    : FREE_CLUES_PER_QUESTION + rewardedCluesGranted;

  const availableTiles = useMemo(() => {
    if (!currentQuestion) return [];
    const usedTileIds = new Set(slots.map((slot) => slot.tileId).filter(Boolean));

    // Clue-locked letters without a tileId still consume one matching bank tile visually.
    const clueOnlyLetters = new Map<string, number>();
    for (const slot of slots) {
      if (slot.locked && slot.letter && !slot.tileId) {
        clueOnlyLetters.set(slot.letter, (clueOnlyLetters.get(slot.letter) ?? 0) + 1);
      }
    }

    return currentQuestion.tiles.filter((tile) => {
      if (usedTileIds.has(tile.id)) return false;
      const clueOnly = clueOnlyLetters.get(tile.letter) ?? 0;
      if (clueOnly > 0) {
        clueOnlyLetters.set(tile.letter, clueOnly - 1);
        return false;
      }
      return true;
    });
  }, [currentQuestion, slots]);

  const isComplete = useMemo(() => isSlotsComplete(slots), [slots]);

  const isCorrect = useMemo(() => {
    if (!revealed || !currentQuestion) return false;
    return isAnswerFullyCorrect(slots, currentQuestion.answer);
  }, [revealed, currentQuestion, slots]);

  const lockedCount = useMemo(() => countLockedCorrect(slots), [slots]);

  const hasEmptyUnlockedSlot = useMemo(
    () => slots.some((slot) => !slot.locked && slot.letter === null),
    [slots],
  );

  const placeTileInSlot = useCallback((tileId: string, slotIndex: number) => {
    if (revealed || completed || !currentQuestion) return;

    const tile = currentQuestion.tiles.find((item) => item.id === tileId);
    if (!tile) return;

    setSlots((prev) => {
      const next = cloneSlots(prev);
      const target = next[slotIndex];
      if (!target || target.locked || target.letter !== null) return prev;

      const sourceSlotIndex = next.findIndex((slot) => slot.tileId === tileId);
      if (sourceSlotIndex >= 0) {
        if (next[sourceSlotIndex].locked) return prev;
        next[sourceSlotIndex] = {
          ...next[sourceSlotIndex],
          tileId: null,
          letter: null,
        };
      }

      next[slotIndex] = {
        ...target,
        tileId,
        letter: tile.letter,
      };
      return next;
    });
    setCheckFeedback(null);
  }, [revealed, completed, currentQuestion]);

  const placeTileInFirstEmpty = useCallback(
    (tileId: string) => {
      const slotIndex = findFirstEmptySlotIndex(slots);
      if (slotIndex === null) return;
      placeTileInSlot(tileId, slotIndex);
    },
    [slots, placeTileInSlot],
  );

  const removeFromSlot = useCallback((slotIndex: number) => {
    if (revealed || completed) return;

    setSlots((prev) => {
      const next = cloneSlots(prev);
      const target = next[slotIndex];
      if (!target || target.locked || target.letter === null) return prev;

      next[slotIndex] = {
        ...target,
        tileId: null,
        letter: null,
      };
      return next;
    });
    setCheckFeedback(null);
  }, [revealed, completed]);

  const clearAllSlots = useCallback(() => {
    if (revealed || completed || !currentQuestion) return;
    setSlots((prev) =>
      prev.map((slot) =>
        slot.locked
          ? slot
          : { ...slot, tileId: null, letter: null },
      ),
    );
    setCheckFeedback(null);
  }, [revealed, completed, currentQuestion]);

  const canRevealClue = useMemo(() => {
    if (revealed || completed || !currentQuestion || !hasEmptyUnlockedSlot) return false;
    return cluesUsed < maxCluesThisQuestion;
  }, [revealed, completed, currentQuestion, hasEmptyUnlockedSlot, cluesUsed, maxCluesThisQuestion]);

  const canWatchAdForClue = useMemo(() => {
    if (unlimitedClues || revealed || completed || !currentQuestion || !hasEmptyUnlockedSlot) {
      return false;
    }
    // Closed-test: no extra (ad) clue on the same question as a power-up.
    if (powerUpUsed) return false;
    if (rewardedCluesGranted >= MAX_REWARDED_CLUES_PER_QUESTION) return false;
    return cluesUsed >= maxCluesThisQuestion;
  }, [
    unlimitedClues,
    revealed,
    completed,
    currentQuestion,
    hasEmptyUnlockedSlot,
    powerUpUsed,
    rewardedCluesGranted,
    cluesUsed,
    maxCluesThisQuestion,
  ]);

  const revealClue = useCallback(() => {
    if (!canRevealClue || !currentQuestion) return;

    const targetIndex = slots.findIndex((slot) => !slot.locked && slot.letter === null);
    if (targetIndex < 0) return;

    setSlots((prev) => applyLockedReveals(prev, [targetIndex], currentQuestion.tiles));
    setCluesUsed((prev) => prev + 1);
    setCheckFeedback(null);
  }, [canRevealClue, currentQuestion, slots]);

  /**
   * After a rewarded ad (or web confirm), grant one extra clue allowance and
   * immediately reveal a letter. Uses a ref so concurrent taps cannot over-grant.
   */
  const redeemRewardedClue = useCallback(() => {
    if (unlimitedClues || revealed || completed || !currentQuestion) return false;
    if (powerUpUsed) return false;
    if (rewardedCluesGrantedRef.current >= MAX_REWARDED_CLUES_PER_QUESTION) return false;

    const targetIndex = slots.findIndex((slot) => !slot.locked && slot.letter === null);
    if (targetIndex < 0) return false;

    rewardedCluesGrantedRef.current += 1;
    setRewardedCluesGranted(rewardedCluesGrantedRef.current);
    setSlots((prev) => applyLockedReveals(prev, [targetIndex], currentQuestion.tiles));
    setCluesUsed((prev) => prev + 1);
    setCheckFeedback(null);
    return true;
  }, [unlimitedClues, revealed, completed, currentQuestion, powerUpUsed, slots]);

  const grantRewardedClue = useCallback(() => {
    if (unlimitedClues) return false;
    if (powerUpUsed) return false;
    if (rewardedCluesGrantedRef.current >= MAX_REWARDED_CLUES_PER_QUESTION) return false;
    rewardedCluesGrantedRef.current += 1;
    setRewardedCluesGranted(rewardedCluesGrantedRef.current);
    return true;
  }, [unlimitedClues, powerUpUsed]);

  const canUsePowerUp = useCallback(
    (id: PowerUpId, lifetimePoints: number) => {
      if (powerUpUsed || revealed || completed || !currentQuestion) return false;
      // Closed-test rule: no power-up on the same question as an extra (ad) clue.
      if (rewardedCluesGranted > 0) return false;
      return canApplyPowerUp(id, slots, powerUpContext, lifetimePoints);
    },
    [
      powerUpUsed,
      revealed,
      completed,
      currentQuestion,
      rewardedCluesGranted,
      slots,
      powerUpContext,
    ],
  );

  /**
   * Apply a power-up reveal. Caller must spend 1 token first.
   * Returns false if blocked (already used, locked, or no valid targets).
   */
  const applyPowerUp = useCallback(
    (id: PowerUpId, lifetimePoints: number) => {
      if (powerUpUsed || revealed || completed || !currentQuestion) return false;
      if (rewardedCluesGranted > 0) return false;
      if (!canApplyPowerUp(id, slots, powerUpContext, lifetimePoints)) {
        return false;
      }

      let applied = false;
      setSlots((prev) => {
        if (!canApplyPowerUp(id, prev, powerUpContext, lifetimePoints)) {
          return prev;
        }
        const indices = getPowerUpTargetIndices(id, prev, powerUpContext);
        if (id === "plus_2" && indices.length !== 2) return prev;
        if (id === "plus_3" && indices.length !== 3) return prev;
        if (id === "plus_4" && indices.length !== 4) return prev;
        if (id === "paired" && indices.length !== 2) return prev;
        if (indices.length === 0) return prev;
        applied = true;
        return applyLockedReveals(prev, indices, currentQuestion.tiles);
      });

      if (!applied) return false;
      setPowerUpUsed(true);
      setCheckFeedback(null);
      return true;
    },
    [
      powerUpUsed,
      revealed,
      completed,
      currentQuestion,
      rewardedCluesGranted,
      slots,
      powerUpContext,
    ],
  );

  const checkAnswer = useCallback(() => {
    if (revealed || !isComplete || !currentQuestion) return;
    if (scoredQuestionIndexRef.current === index) return;

    const attemptNumber = attemptsOnQuestion + 1;
    setAttemptsOnQuestion(attemptNumber);

    const { slots: checkedSlots, totalCorrect } = applyAnswerCheck(slots);
    setSlots(checkedSlots);

    const answerLength = currentQuestion.answer.replace(/[^A-Za-z]/g, "").length;
    const fullyCorrect = isAnswerFullyCorrect(checkedSlots, currentQuestion.answer);

    if (fullyCorrect) {
      scoredQuestionIndexRef.current = index;
      const elapsedMs = Date.now() - questionStartedAt.current;
      const breakdown = scoreQuestion({
        answer: currentQuestion.answer,
        attemptNumber,
        elapsedMs,
        streakBefore: streak,
      });
      setTotalScore((prev) => prev + breakdown.total);
      setCorrectCount((prev) => Math.min(prev + 1, totalQuestions));
      setStreak((prev) => prev + 1);
      setLastScoreBreakdown(breakdown);
      setRevealed(true);
      setCheckFeedback(null);
      onScoreAwardedRef.current?.(breakdown.total);
      return;
    }

    setStreak(0);
    const emoji = totalCorrect > 0 ? " 🔥" : "";
    setCheckFeedback(
      `${totalCorrect} of ${answerLength} correct!${emoji} Try again.`,
    );
  }, [
    revealed,
    isComplete,
    currentQuestion,
    slots,
    attemptsOnQuestion,
    streak,
    index,
    totalQuestions,
  ]);

  const nextQuestion = useCallback(() => {
    if (!revealed || !currentQuestion) return;
    const nextIndex = index + 1;
    if (nextIndex >= totalQuestions) {
      setCompleted(true);
      if (persistenceKey) {
        void clearQuizSessionProgress(persistenceKey);
      }
      return;
    }
    const nextQuestionData = sessionQuestions[nextIndex];
    setIndex(nextIndex);
    setSlots(cloneSlots(nextQuestionData.slots));
    setRevealed(false);
    setCheckFeedback(null);
    setLastScoreBreakdown(null);
    setAttemptsOnQuestion(0);
    setCluesUsed(0);
    rewardedCluesGrantedRef.current = 0;
    setRewardedCluesGranted(0);
    setPowerUpUsed(false);
    scoredQuestionIndexRef.current = null;
    questionStartedAt.current = Date.now();
  }, [revealed, currentQuestion, index, totalQuestions, sessionQuestions, persistenceKey]);

  const restart = useCallback(() => {
    const fresh = prepareQuestions(questions);
    setSessionQuestions(fresh);
    setIndex(0);
    setSlots(cloneSlots(fresh[0]?.slots ?? []));
    setRevealed(false);
    setTotalScore(0);
    setCorrectCount(0);
    setCompleted(false);
    setCheckFeedback(null);
    setLastScoreBreakdown(null);
    setStreak(0);
    setAttemptsOnQuestion(0);
    setCluesUsed(0);
    rewardedCluesGrantedRef.current = 0;
    setRewardedCluesGranted(0);
    setPowerUpUsed(false);
    scoredQuestionIndexRef.current = null;
    questionStartedAt.current = Date.now();
    if (persistenceKey) {
      void clearQuizSessionProgress(persistenceKey);
    }
  }, [questions, persistenceKey]);

  const maxLetterScore = useMemo(
    () => sessionQuestions.reduce((sum, question) => sum + question.letterPoints, 0),
    [sessionQuestions],
  );

  const cluesRemaining = Math.max(0, maxCluesThisQuestion - cluesUsed);

  useEffect(() => {
    if (!persistenceKey) return;
    let cancelled = false;

    void (async () => {
      const saved = await getQuizSessionProgress(persistenceKey);
      if (cancelled) return;

      const liveQuestions = sessionQuestionsRef.current;

      if (!saved) {
        setHasHydratedProgress(true);
        return;
      }

      const lastIndex = Math.max(0, liveQuestions.length - 1);
      let safeIndex = Math.max(0, Math.min(saved.questionIndex, lastIndex));
      // A solved question resumes on the next one so it can't be re-scored. The
      // final question stays on its "Correct!" screen instead, because the level
      // score is only saved when the player taps Next.
      const resumeSolvedFinal = saved.revealed === true && safeIndex >= lastIndex;
      if (saved.revealed && !resumeSolvedFinal) {
        safeIndex += 1;
      }

      const resumedQuestion = liveQuestions[safeIndex];
      // Tile IDs are regenerated every session, so saved slots are never
      // restored — the resumed question starts with every tile unused.
      const resumedSlots =
        resumeSolvedFinal && resumedQuestion
          ? buildSolvedSlots(resumedQuestion)
          : cloneSlots(resumedQuestion?.slots ?? []);

      setIndex(safeIndex);
      setSlots(resumedSlots);
      setRevealed(resumeSolvedFinal);
      setCompleted(false);
      setCheckFeedback(null);
      setLastScoreBreakdown(null);
      setTotalScore(saved.totalScore);
      setCorrectCount(Math.min(saved.correctCount, sessionQuestions.length));
      setStreak(saved.streak);
      setAttemptsOnQuestion(0);
      // Current question always resets its helpers with the tile board.
      setCluesUsed(0);
      rewardedCluesGrantedRef.current = 0;
      setRewardedCluesGranted(0);
      setPowerUpUsed(false);
      scoredQuestionIndexRef.current = resumeSolvedFinal ? safeIndex : null;
      questionStartedAt.current = Date.now();
      setHasHydratedProgress(true);
    })();

    return () => {
      cancelled = true;
    };
    // Only re-run when the level/pack key changes. Retry updates
    // sessionQuestions; hydrating again would reload the save we just cleared.
  }, [persistenceKey]);

  useEffect(() => {
    if (!persistenceKey || !hasHydratedProgress || completed) return;

    void saveQuizSessionProgress(persistenceKey, {
      questionIndex: index,
      totalScore,
      correctCount,
      streak,
      revealed,
      savedAt: Date.now(),
    });
  }, [
    persistenceKey,
    hasHydratedProgress,
    completed,
    index,
    totalScore,
    correctCount,
    streak,
    revealed,
  ]);

  return {
    currentQuestion,
    totalQuestions,
    index,
    progress,
    slots,
    availableTiles,
    revealed,
    completed,
    totalScore,
    letterScore: totalScore,
    correctCount,
    maxLetterScore,
    isComplete,
    isCorrect,
    lockedCount,
    checkFeedback,
    lastScoreBreakdown,
    streak,
    placeTileInSlot,
    placeTileInFirstEmpty,
    removeFromSlot,
    clearAllSlots,
    revealClue,
    canRevealClue,
    canWatchAdForClue,
    grantRewardedClue,
    redeemRewardedClue,
    cluesUsed,
    cluesRemaining,
    maxClues: maxCluesThisQuestion,
    rewardedCluesGranted,
    usedExtraClue: rewardedCluesGranted > 0,
    powerUpUsed,
    canUsePowerUp,
    applyPowerUp,
    hasHydratedProgress,
    checkAnswer,
    nextQuestion,
    restart,
  };
}
