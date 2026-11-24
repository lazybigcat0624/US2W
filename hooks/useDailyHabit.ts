import {
  DailyChallenge,
  StreakStatus,
  getDailyChallenge,
  getStreakStatus,
} from "@/utils/dailyStreak";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

/** Streak + today's Daily Challenge, refreshed whenever the screen regains focus. */
export function useDailyHabit() {
  const [streak, setStreak] = useState<StreakStatus | null>(null);
  const [challenge, setChallenge] = useState<DailyChallenge | null>(null);

  const refresh = useCallback(async () => {
    const [s, c] = await Promise.all([getStreakStatus(), getDailyChallenge()]);
    setStreak(s);
    setChallenge(c);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  return { streak, challenge, refresh };
}
