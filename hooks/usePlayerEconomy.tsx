import {
  addLifetimePoints,
  availableTokens,
  getPlayerEconomy,
  PlayerEconomySnapshot,
  spendPowerToken,
  toEconomySnapshot,
  tokensFromLifetime,
} from "@/utils/playerEconomy";
import { getNewlyUnlockedPowerUps, PowerUpDef } from "@/utils/powerUps";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type PlayerEconomyContextType = {
  lifetimePoints: number;
  tokensAvailable: number;
  tokensEarned: number;
  tokensSpent: number;
  isReady: boolean;
  /** Add quiz points to the lifetime total. Returns new unlocks crossed this award. */
  awardPoints: (points: number) => Promise<{
    snapshot: PlayerEconomySnapshot;
    newlyUnlocked: PowerUpDef[];
  }>;
  /** Spend 1 power token. Returns null if none available. */
  spendToken: () => Promise<PlayerEconomySnapshot | null>;
  refresh: () => Promise<void>;
};

const PlayerEconomyContext = createContext<PlayerEconomyContextType | undefined>(undefined);

export function usePlayerEconomy() {
  const context = useContext(PlayerEconomyContext);
  if (!context) {
    throw new Error("usePlayerEconomy must be used within a PlayerEconomyProvider");
  }
  return context;
}

export function PlayerEconomyProvider({ children }: { children: ReactNode }) {
  const [lifetimePoints, setLifetimePoints] = useState(0);
  const [tokensSpent, setTokensSpent] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const applySnapshot = useCallback((snapshot: PlayerEconomySnapshot) => {
    setLifetimePoints(snapshot.lifetimePoints);
    setTokensSpent(snapshot.tokensSpent);
  }, []);

  const refresh = useCallback(async () => {
    const economy = await getPlayerEconomy();
    applySnapshot(toEconomySnapshot(economy));
    setIsReady(true);
  }, [applySnapshot]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const awardPoints = useCallback(
    async (points: number) => {
      const before = lifetimePoints;
      const snapshot = await addLifetimePoints(points);
      applySnapshot(snapshot);
      return {
        snapshot,
        newlyUnlocked: getNewlyUnlockedPowerUps(before, snapshot.lifetimePoints),
      };
    },
    [lifetimePoints, applySnapshot],
  );

  const spendToken = useCallback(async () => {
    const snapshot = await spendPowerToken();
    if (snapshot) applySnapshot(snapshot);
    return snapshot;
  }, [applySnapshot]);

  const tokensEarned = useMemo(
    () => tokensFromLifetime(lifetimePoints),
    [lifetimePoints],
  );
  const tokensAvailableCount = useMemo(
    () => availableTokens(lifetimePoints, tokensSpent),
    [lifetimePoints, tokensSpent],
  );

  const value = useMemo(
    () => ({
      lifetimePoints,
      tokensAvailable: tokensAvailableCount,
      tokensEarned,
      tokensSpent,
      isReady,
      awardPoints,
      spendToken,
      refresh,
    }),
    [
      lifetimePoints,
      tokensAvailableCount,
      tokensEarned,
      tokensSpent,
      isReady,
      awardPoints,
      spendToken,
      refresh,
    ],
  );

  return (
    <PlayerEconomyContext.Provider value={value}>{children}</PlayerEconomyContext.Provider>
  );
}
