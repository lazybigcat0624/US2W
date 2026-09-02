import { showInterstitialAd } from "@/utils/ads";
import {
  MAX_PAYBACK_ADS_PER_QUESTION,
  PAYBACK_BACKGROUND_MIN_MS,
  PAYBACK_NO_FILL_WAIT_MS,
  sleep,
} from "@/utils/paybackAd";
import { logQuizEvent } from "@/utils/quizEvents";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";

type UsePaybackAdOptions = {
  /** False for Remove Ads buyers or when not on a live question screen. */
  enabled: boolean;
  /** Unsolved question is on screen (not results, not revealed). */
  isLiveQuestion: boolean;
  /** Resets the per-question ad counter when this changes. */
  questionKey: string | number;
};

/**
 * Detects leaving the app mid-question (>3s in background) and shows one
 * interstitial payback ad on return. Max 3 per question.
 */
export function usePaybackAd({
  enabled,
  isLiveQuestion,
  questionKey,
}: UsePaybackAdOptions) {
  const [questionLocked, setQuestionLocked] = useState(false);

  const enabledRef = useRef(enabled);
  const isLiveQuestionRef = useRef(isLiveQuestion);
  const backgroundStartedAtRef = useRef<number | null>(null);
  const wasInBackgroundRef = useRef(false);
  const paybackCountRef = useRef(0);
  const paybackInFlightRef = useRef(false);
  const questionKeyRef = useRef(questionKey);

  enabledRef.current = enabled;
  isLiveQuestionRef.current = isLiveQuestion;

  useEffect(() => {
    if (questionKeyRef.current === questionKey) return;
    questionKeyRef.current = questionKey;
    paybackCountRef.current = 0;
    wasInBackgroundRef.current = false;
    backgroundStartedAtRef.current = null;
  }, [questionKey]);

  const runPaybackAd = useCallback(async () => {
    if (!enabledRef.current || !isLiveQuestionRef.current) return;
    if (paybackInFlightRef.current) return;
    if (paybackCountRef.current >= MAX_PAYBACK_ADS_PER_QUESTION) return;

    paybackInFlightRef.current = true;
    setQuestionLocked(true);

    try {
      logQuizEvent("quiz_payback_ad", {
        questionKey: String(questionKeyRef.current),
        attempt: paybackCountRef.current + 1,
      });

      const shown = await showInterstitialAd();
      if (!shown) {
        await sleep(PAYBACK_NO_FILL_WAIT_MS);
      }

      paybackCountRef.current += 1;
    } finally {
      setQuestionLocked(false);
      paybackInFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      wasInBackgroundRef.current = false;
      backgroundStartedAtRef.current = null;
      return;
    }

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === "background") {
        // Only arm when a live unsolved question is visible.
        if (!enabledRef.current || !isLiveQuestionRef.current) return;
        wasInBackgroundRef.current = true;
        backgroundStartedAtRef.current = Date.now();
        return;
      }

      if (nextState !== "active") return;

      const startedAt = backgroundStartedAtRef.current;
      const hadBackgroundSession = wasInBackgroundRef.current && startedAt !== null;
      wasInBackgroundRef.current = false;
      backgroundStartedAtRef.current = null;

      if (!hadBackgroundSession) return;
      if (!enabledRef.current || !isLiveQuestionRef.current) return;

      const elapsed = Date.now() - startedAt;
      if (elapsed < PAYBACK_BACKGROUND_MIN_MS) return;

      void runPaybackAd();
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription.remove();
  }, [enabled, runPaybackAd]);

  return { questionLocked };
}
