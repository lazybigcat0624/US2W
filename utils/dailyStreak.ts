import {
  BonusPackId,
  bonusPackLabel,
  getBonusPackIds,
  getBonusYears,
} from "@/constants/bonusPacks";
import { QuizPackId } from "@/constants/types";
import { recordQuizCompletedStat } from "@/utils/activityStats";
import { hasCompletedMainQuiz } from "@/utils/quizProgress";
import { LEVEL1_YEAR } from "@/constants/game";

/**
 * Daily habit layer: a play streak plus a Daily Challenge. Everything is stored
 * on-device; there is no server.
 *
 * - Streak: +1 on the first completed quiz (any level/pack) of a new day,
 *   reset to 1 when a full calendar day is skipped.
 * - Daily Challenge: one bonus quiz per day, drawn at random from every bonus
 *   quiz the player has unlocked (a level's bonuses unlock when its main quiz
 *   is complete). Draws don't repeat until the whole pool has been used, then
 *   the pool resets. Newly unlocked bonuses join the pool straight away.
 *   Before any bonus is unlocked, the challenge is the Level 1 main quiz.
 *   The pick is stored for the day so it doesn't change mid-day.
 */

const STREAK_KEY = "3l2w_daily_streak";
const CHALLENGE_KEY = "3l2w_daily_challenge";
/** Pool entries already drawn in the current no-repeat cycle. */
const CHALLENGE_BAG_KEY = "3l2w_daily_challenge_bag";

/** Level whose main quiz is the challenge before any bonus is unlocked. */
const FIRST_LEVEL_YEAR = LEVEL1_YEAR;

type StoredStreak = { count: number; lastDay: number };
/** `year` is missing in picks saved before multi-level bonuses (= 1966). */
type StoredChallenge = { day: number; year?: number; pack: QuizPackId; done: boolean };
type StoredBag = { used: string[] };
type PoolEntry = { year: number; pack: BonusPackId };

export type StreakStatus = {
  /** Active streak length; 0 when there is none (or it lapsed). */
  count: number;
  playedToday: boolean;
};

export type DailyChallenge = {
  year: number;
  pack: QuizPackId;
  /** e.g. "1966 Setbacks", "1950 Pivots" */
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

const poolId = (entry: { year: number; pack: QuizPackId }) => `${entry.year}:${entry.pack}`;

async function readChallenge(): Promise<Required<StoredChallenge> | null> {
  const stored = await readJson<StoredChallenge>(CHALLENGE_KEY);
  return stored ? { ...stored, year: stored.year ?? FIRST_LEVEL_YEAR } : null;
}

/** Every bonus quiz the player has unlocked, in level order. */
async function getUnlockedBonusPool(): Promise<PoolEntry[]> {
  const pool: PoolEntry[] = [];
  for (const year of getBonusYears()) {
    if (!(await hasCompletedMainQuiz(year))) continue;
    for (const pack of getBonusPackIds(year)) pool.push({ year, pack });
  }
  return pool;
}

/** Random draw without repeats until the pool is used up, then a fresh cycle. */
async function drawFromPool(pool: PoolEntry[], previousId: string | null): Promise<PoolEntry> {
  const ids = new Set(pool.map(poolId));
  // Drop entries that are no longer in the pool (e.g. progress reset).
  let used = ((await readJson<StoredBag>(CHALLENGE_BAG_KEY))?.used ?? []).filter((id) =>
    ids.has(id),
  );
  let remaining = pool.filter((entry) => !used.includes(poolId(entry)));
  if (remaining.length === 0) {
    used = [];
    // New cycle: don't repeat the last pick on consecutive days.
    remaining =
      pool.length > 1 ? pool.filter((entry) => poolId(entry) !== previousId) : pool;
  }
  const choice = remaining[Math.floor(Math.random() * remaining.length)];
  await writeJson(CHALLENGE_BAG_KEY, { used: [...used, poolId(choice)] } satisfies StoredBag);
  return choice;
}

function challengeLabel(year: number, pack: QuizPackId): string {
  return pack === "main" ? `${year} Main Quiz` : bonusPackLabel(year, pack);
}

async function challengeHref(year: number, pack: QuizPackId): Promise<string> {
  if (pack !== "main") return `/quiz/${year}?pack=${pack}`;
  return (await hasCompletedMainQuiz(year)) ? `/quiz/${year}?retry=1` : `/quiz/${year}`;
}

async function resolveDailyChallenge(): Promise<DailyChallenge> {
  const today = localDayNumber();
  const pool = await getUnlockedBonusPool();
  let stored = await readChallenge();

  const isTodays = stored !== null && stored.day === today;
  const storedValid =
    isTodays &&
    (stored!.pack === "main"
      ? // Main quiz only stands in while no bonus is unlocked; keep it if it was
        // already completed today so the "done" state sticks.
        pool.length === 0 || stored!.done
      : pool.some((entry) => poolId(entry) === poolId(stored!)));

  if (!storedValid) {
    const previousId = stored ? poolId(stored) : null;
    const pick: { year: number; pack: QuizPackId } =
      pool.length > 0
        ? await drawFromPool(pool, previousId)
        : { year: FIRST_LEVEL_YEAR, pack: "main" };
    stored = { day: today, year: pick.year, pack: pick.pack, done: false };
    await writeJson(CHALLENGE_KEY, stored satisfies StoredChallenge);
  }

  const { year, pack, done } = stored!;
  return {
    year,
    pack,
    label: challengeLabel(year, pack),
    done,
    href: await challengeHref(year, pack),
  };
}

// Calls are serialized: Home and the Daily Status screen ask at the same time
// on launch, and a random draw must only happen once per day.
let challengeQueue: Promise<unknown> = Promise.resolve();

export function getDailyChallenge(): Promise<DailyChallenge> {
  const next = challengeQueue.then(resolveDailyChallenge, resolveDailyChallenge);
  challengeQueue = next.catch(() => undefined);
  return next;
}

/**
 * Call once when a quiz is fully completed. Extends the streak and marks the
 * Daily Challenge done when the completed quiz is today's pick.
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

  // Settle today's pick first (e.g. the app stayed open past midnight). Callers
  // record before saving the score, so unlock status is pre-completion.
  await getDailyChallenge();
  let completedChallenge = false;
  const challenge = await readChallenge();
  if (
    challenge &&
    challenge.day === today &&
    challenge.year === year &&
    challenge.pack === pack &&
    !challenge.done
  ) {
    await writeJson(CHALLENGE_KEY, { ...challenge, done: true } satisfies StoredChallenge);
    completedChallenge = true;
  }

  await recordQuizCompletedStat(completedChallenge);
}
