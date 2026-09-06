const LIFETIME_POINTS_KEY = "3l2w_lifetime_points";
const TOKENS_SPENT_KEY = "3l2w_power_tokens_spent";

/** 1 Power Token every this many lifetime points. */
export const POINTS_PER_TOKEN = 400;

export type PlayerEconomy = {
  lifetimePoints: number;
  tokensSpent: number;
};

export type PlayerEconomySnapshot = PlayerEconomy & {
  tokensAvailable: number;
  tokensEarned: number;
};

async function getStorage() {
  return require("@react-native-async-storage/async-storage").default;
}

export function tokensFromLifetime(lifetimePoints: number): number {
  return Math.floor(Math.max(0, lifetimePoints) / POINTS_PER_TOKEN);
}

export function availableTokens(lifetimePoints: number, tokensSpent: number): number {
  return Math.max(0, tokensFromLifetime(lifetimePoints) - Math.max(0, tokensSpent));
}

export function toEconomySnapshot(economy: PlayerEconomy): PlayerEconomySnapshot {
  const tokensEarned = tokensFromLifetime(economy.lifetimePoints);
  return {
    ...economy,
    tokensEarned,
    tokensAvailable: Math.max(0, tokensEarned - Math.max(0, economy.tokensSpent)),
  };
}

export async function getPlayerEconomy(): Promise<PlayerEconomy> {
  try {
    const AsyncStorage = await getStorage();
    const [pointsRaw, spentRaw] = await Promise.all([
      AsyncStorage.getItem(LIFETIME_POINTS_KEY),
      AsyncStorage.getItem(TOKENS_SPENT_KEY),
    ]);
    const lifetimePoints = pointsRaw ? Number(pointsRaw) : 0;
    const tokensSpent = spentRaw ? Number(spentRaw) : 0;
    return {
      lifetimePoints: Number.isFinite(lifetimePoints) ? Math.max(0, lifetimePoints) : 0,
      tokensSpent: Number.isFinite(tokensSpent) ? Math.max(0, tokensSpent) : 0,
    };
  } catch {
    return { lifetimePoints: 0, tokensSpent: 0 };
  }
}

export async function savePlayerEconomy(economy: PlayerEconomy): Promise<void> {
  try {
    const AsyncStorage = await getStorage();
    await Promise.all([
      AsyncStorage.setItem(LIFETIME_POINTS_KEY, String(Math.max(0, economy.lifetimePoints))),
      AsyncStorage.setItem(TOKENS_SPENT_KEY, String(Math.max(0, economy.tokensSpent))),
    ]);
  } catch (error) {
    console.warn("Could not save player economy:", error);
  }
}

export async function addLifetimePoints(points: number): Promise<PlayerEconomySnapshot> {
  const current = await getPlayerEconomy();
  if (!Number.isFinite(points) || points <= 0) {
    return toEconomySnapshot(current);
  }
  const next: PlayerEconomy = {
    lifetimePoints: current.lifetimePoints + Math.floor(points),
    tokensSpent: current.tokensSpent,
  };
  await savePlayerEconomy(next);
  return toEconomySnapshot(next);
}

export async function spendPowerToken(): Promise<PlayerEconomySnapshot | null> {
  const current = await getPlayerEconomy();
  const snapshot = toEconomySnapshot(current);
  if (snapshot.tokensAvailable < 1) return null;
  const next: PlayerEconomy = {
    lifetimePoints: current.lifetimePoints,
    tokensSpent: current.tokensSpent + 1,
  };
  await savePlayerEconomy(next);
  return toEconomySnapshot(next);
}
