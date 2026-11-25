import { QuizPackId } from "@/constants/types";
import { recordQuizCompletedStat } from "@/utils/activityStats";
import { hasCompletedLevel1MainQuiz } from "@/utils/quizProgress";

/**
 * Daily habit layer: a play streak plus a Daily Challenge that rotates through
 * the Level 1 (1966) packs. Everything is stored on-device; there is no server.
 *
 * - Streak: +1 on the first completed quiz (any level/pack) of a new day,
 *   reset to 1 when a full calendar day is skipped.
 * - Daily Challenge: one 1966 pack per day. Players who haven't finished the
 *   main quiz yet always get the main quiz (bonuses are locked until then).
 *   The pick is stored for the day so it doesn't change mid-day.
 */

const STREAK_KEY = "3l2w_daily_streak";
const CHALLENGE_KEY = "3l2w_daily_challenge";

/** Rotation once the main quiz is done — bonuses first, then a main replay. */
const CHALLENGE_ROTATION: QuizPackId[] = ["setbacks", "pivots", "wins", "main"];

export const DAILY_CHALLENGE_LABELS: Record<QuizPackId, string> = {
  main: "1966 Main Quiz",
  setbacks: "1966 Setbacks",
  pivots: "1966 Pivots",
  wins: "1966 Wins",
};

type StoredStreak = { count: number; lastDay: number };
type StoredChallenge = { day: number; pack: QuizPackId; done: boolean };

export type StreakStatus = {
  /** Active streak length; 0 when there is none (or it lapsed). */
  count: number;
  playedToday: boolean;
};

export type DailyChallenge = {
  pack: QuizPackId;
  label: string;
  done: boolean;
  /** Route that starts this challenge. */
  href: string;
};

async function getStorage() {
  return require("@react-native-async-storage/async-storage").default;
}

/** Local calendar day as a whole number, DST-safe. */
export function localDayNumber(date = new Date()): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const AsyncStorage = await getStorage();
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key}:`, error);
  }
}

export async function getStreakStatus(): Promise<StreakStatus> {
  const stored = await readJson<StoredStreak>(STREAK_KEY);
  const today = localDayNumber();
  if (!stored || stored.count <= 0) return { count: 0, playedToday: false };
  if (stored.lastDay === today) return { count: stored.count, playedToday: true };
  // Played yesterday: streak still alive, waiting for today's play.
  if (stored.lastDay === today - 1) return { count: stored.count, playedToday: false };
  return { count: 0, playedToday: false };
}

function hrefFor(pack: QuizPackId, mainComplete: boolean): string {
  if (pack === "main") return mainComplete ? "/quiz/1966?retry=1" : "/quiz/1966";
  return `/quiz/1966?pack=${pack}`;
}

export async function getDailyChallenge(): Promise<DailyChallenge> {
  const today = localDayNumber();
  const mainComplete = await hasCompletedLevel1MainQuiz();
  let stored = await readJson<StoredChallenge>(CHALLENGE_KEY);

  // A bonus pick is only valid once the main quiz is done (e.g. after reinstall).
  const storedValid =
    stored && stored.day === today && (stored.pack === "main" || mainComplete);

  if (!storedValid) {
    const pack = mainComplete ? CHALLENGE_ROTATION[today % CHALLENGE_ROTATION.length] : "main";
    stored = { day: today, pack, done: false };
    await writeJson(CHALLENGE_KEY, stored);
  }

  const { pack, done } = stored as StoredChallenge;
  return { pack, label: DAILY_CHALLENGE_LABELS[pack], done, href: hrefFor(pack, mainComplete) };
}

/**
 * Call once when a quiz is fully completed. Extends the streak and marks the
 * Daily Challenge done when the completed pack is today's pick.
 */
export async function recordQuizCompletion(year: number, pack: QuizPackId): Promise<void> {
  const today = localDayNumber();

  const streak = await readJson<StoredStreak>(STREAK_KEY);
  if (!streak || streak.lastDay !== today) {
    const continues = streak && streak.count > 0 && streak.lastDay === today - 1;
    await writeJson(STREAK_KEY, {
      count: continues ? streak.count + 1 : 1,
      lastDay: today,
    } satisfies StoredStreak);
  }

  let completedChallenge = false;
  if (year === 1966) {
    // Settle today's pick first (e.g. the app stayed open past midnight). Callers
    // record before saving the pack score, so main-quiz status is pre-completion.
    await getDailyChallenge();
    const challenge = await readJson<StoredChallenge>(CHALLENGE_KEY);
    if (challenge && challenge.day === today && challenge.pack === pack && !challenge.done) {
      await writeJson(CHALLENGE_KEY, { ...challenge, done: true } satisfies StoredChallenge);
      completedChallenge = true;
    }
  }

  await recordQuizCompletedStat(completedChallenge);
}
