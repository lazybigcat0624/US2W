import { hasCompletedLevel1MainQuiz } from "@/utils/quizProgress";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export function useLevel1Progress() {
  const [completed, setCompleted] = useState(false);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const done = await hasCompletedLevel1MainQuiz();
    setCompleted(done);
    setReady(true);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return { level1MainComplete: completed, level1Ready: ready, refreshLevel1Progress: refresh };
}
