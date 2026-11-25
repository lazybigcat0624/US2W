import Constants from "expo-constants";

/**
 * Closed-test usage stats, kept on-device (no Firebase / analytics SDK).
 *
 * Counts the distinct days the app was opened plus quizzes and Daily
 * Challenges completed. The summary is attached to in-app feedback so the
 * team can see how often each tester actually played.
 */

const ACTIVITY_KEY = "3l2w_activity_stats";
/** Keep at most a year of day stamps. */
const MAX_DAYS = 366;

type StoredActivity = {
  /** Distinct local day numbers the app was opened on, ascending. */
  days: number[];
  quizzesCompleted: number;
  dailyChallengesCompleted: number;
};

export type ActivitySummary = {
  daysActive: number;
  /** Days since first open, counting the first day (1 = first opened today). */
  daysSinceFirstOpen: number;
  firstOpened: string | null;
  lastOpened: string | null;
  quizzesCompleted: number;
  dailyChallengesCompleted: number;
};

const EMPTY: StoredActivity = { days: [], quizzesCompleted: 0, dailyChallengesCompleted: 0 };

async function getStorage() {
  return require("@react-native-async-storage/async-storage").default;
}

function localDayNumber(date = new Date()): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
}

function dayToIso(day: number): string {
  return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

async function read(): Promise<StoredActivity> {
  try {
    const AsyncStorage = await getStorage();
    const raw = await AsyncStorage.getItem(ACTIVITY_KEY);
    if (!raw) return { ...EMPTY, days: [] };
    const parsed = JSON.parse(raw) as Partial<StoredActivity>;
    return {
      days: Array.isArray(parsed.days) ? parsed.days : [],
      quizzesCompleted: parsed.quizzesCompleted ?? 0,
      dailyChallengesCompleted: parsed.dailyChallengesCompleted ?? 0,
    };
  } catch {
    return { ...EMPTY, days: [] };
  }
}

async function write(value: StoredActivity): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify(value));
  } catch (error) {
    console.warn("Could not save activity stats:", error);
  }
}

// Serialise writes so an app-open and a quiz completion can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
function update(mutate: (current: StoredActivity) => StoredActivity | null): Promise<void> {
  const next = queue.then(async () => {
    const result = mutate(await read());
    if (result) await write(result);
  });
  queue = next.catch(() => undefined);
  return next;
}

/** Call on launch and whenever the app returns to the foreground. */
export function recordAppOpen(): Promise<void> {
  const today = localDayNumber();
  return update((current) => {
    if (current.days.includes(today)) return null;
    const days = [...current.days, today].sort((a, b) => a - b).slice(-MAX_DAYS);
    return { ...current, days };
  });
}

export function recordQuizCompletedStat(dailyChallenge: boolean): Promise<void> {
  return update((current) => ({
    ...current,
    quizzesCompleted: current.quizzesCompleted + 1,
    dailyChallengesCompleted: current.dailyChallengesCompleted + (dailyChallenge ? 1 : 0),
  }));
}

export async function getActivitySummary(): Promise<ActivitySummary> {
  await queue;
  const { days, quizzesCompleted, dailyChallengesCompleted } = await read();
  const first = days[0];
  const last = days[days.length - 1];
  return {
    daysActive: days.length,
    daysSinceFirstOpen: first === undefined ? 0 : localDayNumber() - first + 1,
    firstOpened: first === undefined ? null : dayToIso(first),
    lastOpened: last === undefined ? null : dayToIso(last),
    quizzesCompleted,
    dailyChallengesCompleted,
  };
}

/** One-line summary for the feedback form, e.g. "Days active: 5 of 7 · …". */
export function formatActivitySummary(summary: ActivitySummary, streak: number): string {
  const version = Constants.expoConfig?.version ?? "unknown";
  return [
    `Days active: ${summary.daysActive} of ${summary.daysSinceFirstOpen}`,
    `First opened: ${summary.firstOpened ?? "—"}`,
    `Streak: ${streak}`,
    `Quizzes completed: ${summary.quizzesCompleted}`,
    `Daily Challenges: ${summary.dailyChallengesCompleted}`,
    `App: ${version}`,
  ].join(" · ");
}
