import { hasCompletedMainQuiz } from "@/utils/quizProgress";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

/** Whether a level's main quiz is complete (which unlocks its bonus quizzes). */
export function useMainQuizProgress(year: number) {
  const [loaded, setLoaded] = useState<{ year: number; complete: boolean } | null>(null);

  const refresh = useCallback(async () => {
    const complete = await hasCompletedMainQuiz(year);
    setLoaded({ year, complete });
  }, [year]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  // Not ready until the result for *this* year has loaded.
  const ready = loaded?.year === year;
  return {
    mainComplete: ready && loaded.complete,
    mainProgressReady: ready,
    refreshMainProgress: refresh,
  };
}
