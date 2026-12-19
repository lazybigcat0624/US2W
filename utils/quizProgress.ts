import type { BonusPackId } from "@/constants/bonusPacks";
import { QuizPackId, LetterSlot } from "@/constants/types";
import { LEVEL1_YEAR } from "@/constants/game";

const LEVEL1_MAIN_KEY = "3l2w_level1_main_complete";
const LEVEL1_PACK_SCORES_KEY = "3l2w_level1_pack_scores";
const LEVEL1_INTERSTITIAL_SHOWN_KEY = "3l2w_level1_interstitial_shown";
const LEVEL1_TOTAL_SCORE_UNLOCKED_KEY = "3l2w_level1_total_score_unlocked";
/** Best main-pack score per Games year — shown on the home level map. */
const MAIN_LEVEL_SCORES_KEY = "3l2w_main_level_scores";
/** Bonus pack scores for levels other than 1966: { [year]: { [pack]: score } }. */
const BONUS_PACK_SCORES_KEY = "3l2w_bonus_pack_scores";

export type Level1PackScore = {
  score: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: number;
};

export type MainLevelScore = {
  score: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: number;
};

export type MainLevelScores = Record<string, MainLevelScore>;

export type Level1PackScores = Record<QuizPackId, Level1PackScore | null>;

export type SavedQuizSession = {
  questionIndex: number;
  totalScore: number;
  correctCount: number;
  streak: number;
  savedAt: number;
  /** Clues consumed on the current question (free + rewarded). */
  cluesUsed?: number;
  /** Rewarded (ad) extras granted on the current question. */
  rewardedCluesGranted?: number;
  /** Whether a power-up was already used on the current question. */
  powerUpUsed?: boolean;
  /**
   * True when the current question was already solved and the player is on the
   * "Correct!" / Next screen. Resume should advance to the next question.
   */
  revealed?: boolean;
};

const LEVEL1_PACKS: QuizPackId[] = ["main", "setbacks", "pivots", "wins"];

const EMPTY_LEVEL1_SCORES: Level1PackScores = {
  main: null,
  setbacks: null,
  pivots: null,
  wins: null,
};

async function getStorage() {
  return require("@react-native-async-storage/async-storage").default;
}

function quizSessionKey(sessionId: string): string {
  return `3l2w_quiz_session_${sessionId}`;
}

export async function markLevel1MainQuizComplete(): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(LEVEL1_MAIN_KEY, "1");
  } catch (error) {
    console.warn("Could not save level 1 quiz progress:", error);
  }
}

export async function hasCompletedLevel1MainQuiz(): Promise<boolean> {
  try {
    const AsyncStorage = await getStorage();
    const value = await AsyncStorage.getItem(LEVEL1_MAIN_KEY);
    return value === "1";
  } catch {
    return false;
  }
}

export async function saveLevel1PackScore(
  pack: QuizPackId,
  score: number,
  correctCount: number,
  totalQuestions: number,
): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    const existing = await getLevel1PackScores();
    existing[pack] = {
      score,
      correctCount,
      totalQuestions,
      completedAt: Date.now(),
    };
    await AsyncStorage.setItem(LEVEL1_PACK_SCORES_KEY, JSON.stringify(existing));
    if (pack === "main") {
      await markLevel1MainQuizComplete();
    }
  } catch (error) {
    console.warn("Could not save level 1 pack score:", error);
  }
}

export async function getLevel1PackScores(): Promise<Level1PackScores> {
  try {
    const AsyncStorage = await getStorage();
    const raw = await AsyncStorage.getItem(LEVEL1_PACK_SCORES_KEY);
    if (!raw) return { ...EMPTY_LEVEL1_SCORES };
    const parsed = JSON.parse(raw) as Partial<Level1PackScores>;
    return {
      ...EMPTY_LEVEL1_SCORES,
      ...parsed,
    };
  } catch {
    return { ...EMPTY_LEVEL1_SCORES };
  }
}

export async function isLevel1FullyComplete(): Promise<boolean> {
  const scores = await getLevel1PackScores();
  return LEVEL1_PACKS.every((pack) => scores[pack] !== null);
}

export async function getLevel1TotalScore(): Promise<number> {
  const scores = await getLevel1PackScores();
  return LEVEL1_PACKS.reduce((sum, pack) => sum + (scores[pack]?.score ?? 0), 0);
}

export async function hasShownLevel1Interstitial(): Promise<boolean> {
  try {
    const AsyncStorage = await getStorage();
    return (await AsyncStorage.getItem(LEVEL1_INTERSTITIAL_SHOWN_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function markLevel1InterstitialShown(): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(LEVEL1_INTERSTITIAL_SHOWN_KEY, "1");
  } catch (error) {
    console.warn("Could not save level 1 interstitial state:", error);
  }
}

export async function isTotalScoreUnlocked(): Promise<boolean> {
  try {
    const AsyncStorage = await getStorage();
    return (await AsyncStorage.getItem(LEVEL1_TOTAL_SCORE_UNLOCKED_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function unlockTotalScore(): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(LEVEL1_TOTAL_SCORE_UNLOCKED_KEY, "1");
  } catch (error) {
    console.warn("Could not unlock total score:", error);
  }
}

/** True once the level's main quiz has been completed (unlocks its bonus quizzes). */
export async function hasCompletedMainQuiz(year: number): Promise<boolean> {
  if (year === LEVEL1_YEAR && (await hasCompletedLevel1MainQuiz())) return true;
  return (await getMainLevelScore(year)) !== null;
}

export type BonusPackScores = Partial<Record<BonusPackId, Level1PackScore>>;

type StoredBonusPackScores = Record<string, BonusPackScores>;

async function readBonusPackScoreStore(): Promise<StoredBonusPackScores> {
  try {
    const AsyncStorage = await getStorage();
    const raw = await AsyncStorage.getItem(BONUS_PACK_SCORES_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? (parsed as StoredBonusPackScores) : {};
  } catch {
    return {};
  }
}

/** Completed bonus pack scores for a level. 1966 reads the Level 1 store. */
export async function getBonusPackScores(year: number): Promise<BonusPackScores> {
  if (year === LEVEL1_YEAR) {
    const { setbacks, pivots, wins } = await getLevel1PackScores();
    const scores: BonusPackScores = {};
    if (setbacks) scores.setbacks = setbacks;
    if (pivots) scores.pivots = pivots;
    if (wins) scores.wins = wins;
    return scores;
  }
  return (await readBonusPackScoreStore())[String(year)] ?? {};
}

/**
 * Saves a completed bonus pack run. 1966 goes through the Level 1 store (it
 * feeds the Level 1 total score); other levels keep their best score.
 */
export async function saveBonusPackScore(
  year: number,
  pack: BonusPackId,
  score: number,
  correctCount: number,
  totalQuestions: number,
): Promise<void> {
  if (year === LEVEL1_YEAR) {
    await saveLevel1PackScore(pack, score, correctCount, totalQuestions);
    return;
  }
  try {
    const store = await readBonusPackScoreStore();
    const key = String(year);
    const levelScores = store[key] ?? {};
    const previous = levelScores[pack];
    const next: Level1PackScore = {
      score: Math.max(0, Math.floor(score)),
      correctCount,
      totalQuestions,
      completedAt: Date.now(),
    };
    levelScores[pack] =
      previous && previous.score > next.score
        ? {
            ...previous,
            correctCount: Math.max(previous.correctCount, correctCount),
            completedAt: next.completedAt,
          }
        : next;
    store[key] = levelScores;
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(BONUS_PACK_SCORES_KEY, JSON.stringify(store));
  } catch (error) {
    console.warn("Could not save bonus pack score:", error);
  }
}

export async function getMainLevelScores(): Promise<MainLevelScores> {
  try {
    const AsyncStorage = await getStorage();
    const raw = await AsyncStorage.getItem(MAIN_LEVEL_SCORES_KEY);
    let scores: MainLevelScores = {};
    if (raw) {
      const parsed = JSON.parse(raw) as MainLevelScores;
      if (parsed && typeof parsed === "object") scores = parsed;
    }

    // Backfill 1966 from the older Level 1 pack store if needed.
    if (!scores[String(LEVEL1_YEAR)]) {
      const packs = await getLevel1PackScores();
      if (packs.main) {
        scores[String(LEVEL1_YEAR)] = {
          score: packs.main.score,
          correctCount: packs.main.correctCount,
          totalQuestions: packs.main.totalQuestions,
          completedAt: packs.main.completedAt,
        };
        try {
          await AsyncStorage.setItem(MAIN_LEVEL_SCORES_KEY, JSON.stringify(scores));
        } catch {
          // Read path can still return the in-memory backfill.
        }
      }
    }

    return scores;
  } catch {
    return {};
  }
}

export async function getMainLevelScore(year: number): Promise<MainLevelScore | null> {
  const all = await getMainLevelScores();
  return all[String(year)] ?? null;
}

/**
 * Saves a completed main-pack run for the home map.
 * Keeps the best score if the player replays the level.
 */
export async function saveMainLevelScore(
  year: number,
  score: number,
  correctCount: number,
  totalQuestions: number,
): Promise<MainLevelScore> {
  const key = String(year);
  const existing = await getMainLevelScores();
  const previous = existing[key];
  const next: MainLevelScore = {
    score: Math.max(0, Math.floor(score)),
    correctCount,
    totalQuestions,
    completedAt: Date.now(),
  };
  if (previous && previous.score > next.score) {
    // Keep best pts, but refresh completion metadata from this run.
    existing[key] = {
      ...previous,
      correctCount: Math.max(previous.correctCount, correctCount),
      totalQuestions,
      completedAt: Date.now(),
    };
  } else {
    existing[key] = next;
  }
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(MAIN_LEVEL_SCORES_KEY, JSON.stringify(existing));
  } catch (error) {
    console.warn("Could not save main level score:", error);
  }
  return existing[key];
}

export async function saveQuizSessionProgress(
  sessionId: string,
  session: SavedQuizSession,
): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(quizSessionKey(sessionId), JSON.stringify(session));
  } catch (error) {
    console.warn("Could not save quiz session progress:", error);
  }
}

export async function getQuizSessionProgress(
  sessionId: string,
): Promise<SavedQuizSession | null> {
  try {
    const AsyncStorage = await getStorage();
    const raw = await AsyncStorage.getItem(quizSessionKey(sessionId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedQuizSession> & {
      /** Older app versions saved the answer board; only read for migration. */
      slots?: LetterSlot[];
    };
    if (
      typeof parsed.questionIndex !== "number" ||
      typeof parsed.totalScore !== "number" ||
      typeof parsed.correctCount !== "number" ||
      typeof parsed.streak !== "number"
    ) {
      return null;
    }

    const cluesUsed =
      typeof parsed.cluesUsed === "number" && Number.isFinite(parsed.cluesUsed)
        ? Math.max(0, Math.floor(parsed.cluesUsed))
        : 0;
    const rewardedCluesGranted =
      typeof parsed.rewardedCluesGranted === "number" &&
      Number.isFinite(parsed.rewardedCluesGranted)
        ? Math.max(0, Math.floor(parsed.rewardedCluesGranted))
        : 0;
    const powerUpUsed = parsed.powerUpUsed === true;
    let revealed = parsed.revealed === true;

    // Legacy saves stored answer slots. If every slot was locked correct, the
    // player had already solved the question — treat as revealed so resume
    // advances instead of re-scoring.
    if (!revealed && Array.isArray(parsed.slots) && parsed.slots.length > 0) {
      revealed = parsed.slots.every(
        (slot) =>
          slot &&
          slot.locked === true &&
          typeof slot.letter === "string" &&
          slot.letter === slot.expectedLetter,
      );
    }

    return {
      questionIndex: parsed.questionIndex,
      totalScore: parsed.totalScore,
      correctCount: parsed.correctCount,
      streak: parsed.streak,
      savedAt: typeof parsed.savedAt === "number" ? parsed.savedAt : Date.now(),
      cluesUsed,
      rewardedCluesGranted,
      powerUpUsed,
      revealed,
    };
  } catch {
    return null;
  }
}

export async function clearQuizSessionProgress(sessionId: string): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.removeItem(quizSessionKey(sessionId));
  } catch (error) {
    console.warn("Could not clear quiz session progress:", error);
  }
}

function extraClueAdIntroKey(year: number, pack: QuizPackId): string {
  return `3l2w_extra_clue_ad_intro_${year}_${pack}`;
}

/** True after the player has been shown the first-time “watch ad for clue” CTA on this level. */
export async function hasSeenExtraClueAdIntro(
  year: number,
  pack: QuizPackId,
): Promise<boolean> {
  try {
    const AsyncStorage = await getStorage();
    const value = await AsyncStorage.getItem(extraClueAdIntroKey(year, pack));
    return value === "1";
  } catch {
    return false;
  }
}

export async function markExtraClueAdIntroSeen(
  year: number,
  pack: QuizPackId,
): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(extraClueAdIntroKey(year, pack), "1");
  } catch (error) {
    console.warn("Could not save extra-clue ad intro flag:", error);
  }
}
