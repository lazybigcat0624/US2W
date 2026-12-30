import AppScreenHeader from "@/components/AppScreenHeader";
import DemoQuiz from "@/components/demo/DemoQuiz";
import { SIMPLE_DEMO } from "@/constants/demoTheme";
import { UI } from "@/constants/uiTheme";
import HelpModal from "@/components/HelpModal";
import LetterGridQuiz from "@/components/LetterGridQuiz";
import Level1CompleteScreen from "@/components/Level1CompleteScreen";
import Level1SurveyModal from "@/components/Level1SurveyModal";
import LevelEconomySummary from "@/components/LevelEconomySummary";
import LevelIntro from "@/components/LevelIntro";
import PowerUpsModal from "@/components/PowerUpsModal";
import BonusRound from "@/components/BonusRound";
import QuizScreenHeader from "@/components/QuizScreenHeader";
import { BONUS_HUB_THEME, get1966QuizTheme, QUIZ_FOOTER_BUTTON, resolveActionButton, resolveFooterButton } from "@/constants/quizThemes";
import { hasBonusPacks, isBonusPackId } from "@/constants/bonusPacks";
import {
    getQuizPackMeta,
    getQuizQuestions,
    hasQuizForYear,
    parseQuizPack,
} from "@/constants/quizzes";
import { QuizPackId, QuizQuestion } from "@/constants/types";
import { useLetterQuizSession } from "@/hooks/useLetterQuizSession";
import { useMainQuizProgress } from "@/hooks/useMainQuizProgress";
import { useMonetization } from "@/hooks/useMonetization";
import { usePaybackAd } from "@/hooks/usePaybackAd";
import { usePlayerEconomy } from "@/hooks/usePlayerEconomy";
import { rewardedAdFailureMessage, showInterstitialAd, showRewardedAd } from "@/utils/ads";
import { shouldShowLevel1CompletionInterstitial, shouldShowPaybackAds, shouldShowRewardedAds } from "@/utils/monetization";
import { logQuizEvent } from "@/utils/quizEvents";
import { POINTS_PER_TOKEN } from "@/utils/playerEconomy";
import { PowerUpDef, PowerUpId } from "@/utils/powerUps";
import {
  clearQuizSessionProgress,
  getLevel1PackScores,
  getLevel1TotalScore,
  getMainLevelScore,
  hasSeenExtraClueAdIntro,
  hasShownLevel1Interstitial,
  isLevel1FullyComplete,
  isTotalScoreUnlocked,
  Level1PackScores,
  markExtraClueAdIntroSeen,
  markLevel1InterstitialShown,
  saveBonusPackScore,
  saveLevel1PackScore,
  saveMainLevelScore,
  unlockTotalScore,
} from "@/utils/quizProgress";
import { answerToRows, MAX_CLUES_PER_QUESTION } from "@/utils/letterQuiz";
import { hasSubmittedLevel1Survey } from "@/utils/survey";
import { getDisplayLevel } from "@/utils/wcLevels";
import { useScreenLayout } from "@/utils/responsive";
import { Image, type ImageSource } from "expo-image";
import { recordQuizCompletion } from "@/utils/dailyStreak";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { APP_NAME, LEVEL1_YEAR } from "@/constants/game";
import {
  Alert,
  BackHandler,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import { Gesture, GestureDetector, ScrollView } from "react-native-gesture-handler";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

const FAB_HELP_ICON = require("@/assets/images/fab/help.png");
const FAB_CLUE_ICON = require("@/assets/images/fab/clue.png");
const FAB_POWER_ICON = require("@/assets/images/fab/power-bolt.png");
const FAB_CLEAR_ICON = require("@/assets/images/fab/clear.png");

// Enable smooth expand/collapse animation for the "See explanation" toggle on Android.
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/** Level intro artwork. None yet for US2W, so the intro screen is skipped. */
function getLevelIntroImage(_year: number): ImageSource | number | null {
  return null;
}

type QuizPlayProps = {
  year: number;
  pack: QuizPackId;
  questions: QuizQuestion[];
  packTitle: string;
  onBack: () => void;
  /** Called after a completed run is saved (refreshes the level's unlock state). */
  onProgressSaved?: () => void;
  /** False during level intro / overlays — no payback monitoring. */
  allowPayback?: boolean;
};

function QuizPlay({ year, pack, questions, packTitle, onBack, onProgressSaved, allowPayback = true }: QuizPlayProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { hasRemovedAds } = useMonetization();
  const {
    lifetimePoints,
    tokensAvailable,
    awardPoints,
    spendToken,
  } = usePlayerEconomy();
  const sessionKey = `${year}-${pack}`;
  const levelNewUnlocksRef = useRef<PowerUpDef[]>([]);
  const [levelNewUnlocks, setLevelNewUnlocks] = useState<PowerUpDef[]>([]);
  const [powerModalVisible, setPowerModalVisible] = useState(false);
  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [powerMessage, setPowerMessage] = useState("");

  const handleScoreAwarded = useCallback(
    async (points: number) => {
      const { newlyUnlocked } = await awardPoints(points);
      if (newlyUnlocked.length === 0) return;
      setLevelNewUnlocks((prev) => {
        const existing = new Set(prev.map((def) => def.id));
        const merged = [...prev];
        for (const def of newlyUnlocked) {
          if (!existing.has(def.id)) merged.push(def);
        }
        levelNewUnlocksRef.current = merged;
        return merged;
      });
    },
    [awardPoints],
  );

  const quiz = useLetterQuizSession(questions, {
    unlimitedClues: hasRemovedAds,
    persistenceKey: sessionKey,
    onScoreAwarded: (points) => {
      void handleScoreAwarded(points);
    },
  });
  const is1966 = year === LEVEL1_YEAR;
  const isMainPack = pack === "main";
  // Main quiz of a level that has bonus quizzes: its end screen is the bonus hub.
  const isMainWithBonus = isMainPack && hasBonusPacks(year);
  const isBonusPack = !isMainPack;
  const theme = get1966QuizTheme(pack);
  const actionButtonTheme = resolveActionButton(theme);
  const footerButtonTheme = resolveFooterButton(theme);
  const fabArtBackdropStyle = theme.fabArtBackdrop
    ? [styles.fabButtonFramed, theme.fabArtBackdrop]
    : null;
  const playTitle = isMainPack ? `Q${quiz.index + 1}` : packTitle;
  const isLiveQuestion =
    allowPayback &&
    quiz.hasHydratedProgress &&
    !quiz.completed &&
    !quiz.revealed &&
    Boolean(quiz.currentQuestion);
  const { questionLocked } = usePaybackAd({
    enabled: shouldShowPaybackAds(hasRemovedAds) && allowPayback,
    isLiveQuestion,
    questionKey: `${sessionKey}-${quiz.index}`,
  });
  const playBlocked = questionLocked;
  const checkEnabled = quiz.isComplete && !quiz.revealed && !playBlocked;
  const [watchingClueAd, setWatchingClueAd] = useState(false);
  const [clueAdMessage, setClueAdMessage] = useState("");
  const [seenExtraClueAdIntro, setSeenExtraClueAdIntro] = useState(true);
  const [tileDragActive, setTileDragActive] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [level1Complete, setLevel1Complete] = useState(false);
  const [packScores, setPackScores] = useState<Level1PackScores | null>(null);
  const [totalScoreValue, setTotalScoreValue] = useState(0);
  const [totalUnlocked, setTotalUnlocked] = useState(false);
  const [unlockingTotal, setUnlockingTotal] = useState(false);
  const [showSurvey, setShowSurvey] = useState(false);
  // Explanation is collapsed by default so the "Correct!" line + footer button
  // always fit on small screens; the player taps "See explanation" to expand.
  const [factExpanded, setFactExpanded] = useState(false);
  const freeClueReady = !quiz.revealed && quiz.canRevealClue && !playBlocked;
  const adClueReady =
    !quiz.revealed &&
    quiz.canWatchAdForClue &&
    !watchingClueAd &&
    !playBlocked &&
    !quiz.canRevealClue;
  /** First question of this level, first time — show explicit Watch Ad CTA after free clue. */
  const showWatchAdClueButton =
    adClueReady && quiz.index === 0 && !seenExtraClueAdIntro && !hasRemovedAds;
  /** After intro is known, tapping the clue FAB runs the ad flow directly. */
  const clueAdViaFab = adClueReady && (seenExtraClueAdIntro || quiz.index > 0 || hasRemovedAds);
  const clueFabReady = freeClueReady || clueAdViaFab;
  const atClueLimit =
    !hasRemovedAds &&
    !quiz.revealed &&
    !playBlocked &&
    !quiz.canRevealClue &&
    !quiz.canWatchAdForClue &&
    quiz.cluesUsed >= MAX_CLUES_PER_QUESTION;
  const powerFabDisabled =
    quiz.revealed || playBlocked || tokensAvailable < 1 || quiz.usedExtraClue;
  const clueFabDimmed = quiz.revealed || playBlocked || !clueFabReady;
  const clueFabDisabled = quiz.revealed || playBlocked || (!clueFabReady && !atClueLimit);
  const clearFabDisabled = quiz.revealed || playBlocked;

  useEffect(() => {
    let cancelled = false;
    void hasSeenExtraClueAdIntro(year, pack).then((seen) => {
      if (!cancelled) setSeenExtraClueAdIntro(seen);
    });
    return () => {
      cancelled = true;
    };
  }, [year, pack]);

  useEffect(() => {
    setClueAdMessage("");
  }, [quiz.index]);

  const surveyChecked = useRef(false);
  const scrollRef = useRef<ScrollView>(null);
  const nativeScrollGesture = useMemo(() => Gesture.Native(), []);
  const { width: screenWidth, isSmallPhone } = useScreenLayout();
  // Size the layout for the tallest answer grid in the whole pack rather than
  // the current question. If compactness were derived per-question, the clue
  // stage height, picture size, and section paddings would change between a
  // 1-row answer (e.g. ENGLAND) and a 2-row answer (e.g. ALF RAMSEY), making
  // the picture/hint/grid jump vertically each time the question advances.
  const maxAnswerRows = useMemo(
    () =>
      questions.reduce(
        (max, question) =>
          Math.max(max, answerToRows(question.answer, screenWidth).length),
        1,
      ),
    [questions, screenWidth],
  );
  const isTallGrid = maxAnswerRows >= 2;
  const isCompactLayout = isSmallPhone || isTallGrid;
  const scrollBottomPadding =
    Math.max(insets.bottom, 12) +
    (isSmallPhone ? 24 : 20) +
    (isCompactLayout ? 12 : 8);
  const contentOverflows = viewportHeight > 0 && contentHeight > viewportHeight + 8;
  const allowScroll = !tileDragActive && !playBlocked && (contentOverflows || factExpanded);
  const activeFooterButtonStyle = {
    backgroundColor: footerButtonTheme.backgroundColor,
    borderColor: footerButtonTheme.borderColor,
  };
  const disabledFooterButtonStyle = {
    backgroundColor:
      footerButtonTheme.disabledBackgroundColor ?? QUIZ_FOOTER_BUTTON.disabledBackgroundColor,
    borderColor:
      footerButtonTheme.disabledBorderColor ?? QUIZ_FOOTER_BUTTON.disabledBorderColor,
    opacity: 1,
  };
  const activeFooterButtonTextStyle = {
    color: footerButtonTheme.textColor,
  };
  const disabledFooterButtonTextStyle = {
    color:
      footerButtonTheme.disabledTextColor ?? QUIZ_FOOTER_BUTTON.disabledTextColor,
  };
  const isLightCard = theme.summaryTone === "light";

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);

  // Always start a new question at the top so the clue/grid aren't left scrolled
  // up if the player manually scrolled to read the previous answer's fact.
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setFactExpanded(false);
    setClueAdMessage("");
    setPowerMessage("");
  }, [quiz.index]);

  const refreshLevel1Summary = useCallback(async () => {
    const [scores, complete, total, unlocked] = await Promise.all([
      getLevel1PackScores(),
      isLevel1FullyComplete(),
      getLevel1TotalScore(),
      isTotalScoreUnlocked(),
    ]);
    setPackScores(scores);
    setLevel1Complete(complete);
    setTotalScoreValue(total);
    setTotalUnlocked(unlocked || hasRemovedAds);
    if (hasRemovedAds) {
      await unlockTotalScore();
    }
  }, [hasRemovedAds]);

  useEffect(() => {
    if (!quiz.completed || !is1966) return;
    void refreshLevel1Summary();
  }, [quiz.completed, is1966, refreshLevel1Summary]);

  // Show the post-Level 1 micro-survey once, after the player finishes the
  // whole level for the first time.
  useEffect(() => {
    if (!is1966 || !level1Complete || surveyChecked.current) return;
    surveyChecked.current = true;
    void (async () => {
      if (!(await hasSubmittedLevel1Survey())) {
        setShowSurvey(true);
      }
    })();
  }, [is1966, level1Complete]);

  const handleCheck = () => {
    if (!quiz.isComplete || !quiz.currentQuestion || quiz.revealed) return;
    // Smoothly collapse the (now-empty) tile bank + action buttons on a correct
    // answer so the "Correct!" block fits without scrolling or shrinking tiles.
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    quiz.checkAnswer();
    logQuizEvent("quiz_question_checked", {
      year,
      questionId: quiz.currentQuestion.id,
      lockedCount: quiz.lockedCount,
    });
  };

  const handleNext = async () => {
    const isLastQuestion = quiz.index + 1 >= quiz.totalQuestions;
    if (isLastQuestion) {
      logQuizEvent("quiz_level_completed", {
        year,
        pack,
        questions: quiz.totalQuestions,
        correctCount: quiz.correctCount,
        letterScore: quiz.totalScore,
      });
      await recordQuizCompletion(year, pack);
      if (isMainPack) {
        await saveMainLevelScore(
          year,
          quiz.totalScore,
          quiz.correctCount,
          quiz.totalQuestions,
        );
      }
      if (!is1966 && isBonusPackId(pack)) {
        await saveBonusPackScore(
          year,
          pack,
          quiz.totalScore,
          quiz.correctCount,
          quiz.totalQuestions,
        );
      }
      if (is1966) {
        await saveLevel1PackScore(
          pack,
          quiz.totalScore,
          quiz.correctCount,
          quiz.totalQuestions,
        );
        await refreshLevel1Summary();

        const complete = await isLevel1FullyComplete();
        if (complete) {
          const alreadyShown = await hasShownLevel1Interstitial();
          if (shouldShowLevel1CompletionInterstitial(hasRemovedAds, alreadyShown)) {
            await showInterstitialAd();
            await markLevel1InterstitialShown();
          }
        }
      }
      onProgressSaved?.();
    }
    quiz.nextQuestion();
  };

  const handleWatchAdForClue = async () => {
    if (!quiz.canWatchAdForClue || watchingClueAd) return;

    // Remove Ads: free CLUE is already unlimited via unlimitedClues — just reveal.
    if (hasRemovedAds) {
      quiz.revealClue();
      return;
    }
    if (!shouldShowRewardedAds(hasRemovedAds)) return;

    setWatchingClueAd(true);
    setClueAdMessage("");
    try {
      // Web has no AdMob — confirm before granting an extra clue so it is not free.
      if (Platform.OS === "web") {
        const confirmed = await new Promise<boolean>((resolve) => {
          Alert.alert(
            "Extra clue",
            "Ads are not available on web. Unlock one extra clue for testing?",
            [
              { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
              { text: "Unlock", onPress: () => resolve(true) },
            ],
          );
        });
        if (!confirmed) return;
        const redeemed = quiz.redeemRewardedClue();
        if (!redeemed) {
          setClueAdMessage("Couldn't unlock another clue. Please try again.");
        } else {
          setSeenExtraClueAdIntro(true);
          void markExtraClueAdIntroSeen(year, pack);
        }
        return;
      }

      const result = await showRewardedAd();
      if (result.success) {
        const redeemed = quiz.redeemRewardedClue();
        if (!redeemed) {
          setClueAdMessage("Couldn't unlock another clue. Please try again.");
        } else {
          setSeenExtraClueAdIntro(true);
          void markExtraClueAdIntroSeen(year, pack);
        }
      } else {
        setClueAdMessage(rewardedAdFailureMessage(result));
      }
    } finally {
      setWatchingClueAd(false);
    }
  };

  const handleClueFabPress = () => {
    if (quiz.revealed || playBlocked) return;
    if (freeClueReady) {
      setClueAdMessage("");
      quiz.revealClue();
      return;
    }
    if (clueAdViaFab) {
      void handleWatchAdForClue();
      return;
    }
    if (atClueLimit) {
      setClueAdMessage(`Clue limit reached (${MAX_CLUES_PER_QUESTION}/${MAX_CLUES_PER_QUESTION}).`);
    }
  };

  const handleUnlockTotalScore = async () => {
    if (totalUnlocked || unlockingTotal) return;
    if (hasRemovedAds) {
      setTotalUnlocked(true);
      await unlockTotalScore();
      return;
    }
    if (!shouldShowRewardedAds(hasRemovedAds)) return;

    setUnlockingTotal(true);
    try {
      const result = await showRewardedAd();
      if (result.success) {
        await unlockTotalScore();
        setTotalUnlocked(true);
      }
    } finally {
      setUnlockingTotal(false);
    }
  };

  const handleRetry = () => {
    logQuizEvent("quiz_retry_tapped", {
      year,
      letterScore: quiz.totalScore,
      correctCount: quiz.correctCount,
    });
    levelNewUnlocksRef.current = [];
    setLevelNewUnlocks([]);
    void clearQuizSessionProgress(sessionKey);
    quiz.restart();
  };

  const handlePowerUpSelect = async (id: PowerUpId) => {
    setPowerMessage("");
    if (quiz.powerUpUsed) {
      setPowerMessage("Already used a power-up on this question.");
      return;
    }
    if (quiz.usedExtraClue) {
      setPowerMessage("Can't use POWER after an extra clue on this question.");
      return;
    }
    if (tokensAvailable < 1) {
      setPowerMessage(
        `Need 1 power token. Earn 1 every ${POINTS_PER_TOKEN} lifetime points.`,
      );
      return;
    }
    if (!quiz.canUsePowerUp(id, lifetimePoints)) {
      setPowerMessage("Can't use that power-up right now.");
      return;
    }
    const applied = quiz.applyPowerUp(id, lifetimePoints);
    if (!applied) {
      setPowerMessage("Couldn't apply that power-up. Try again.");
      return;
    }
    const spent = await spendToken();
    if (!spent) {
      setPowerMessage("Not enough tokens.");
      return;
    }
    setPowerModalVisible(false);
  };

  if (!quiz.currentQuestion) {
    return null;
  }

  if (quiz.completed) {
    const showCongratulations = quiz.correctCount === quiz.totalQuestions;
    const completionTheme = isMainWithBonus ? BONUS_HUB_THEME : theme;
    const isLightSummary = (completionTheme.summaryTone ?? "dark") === "light";
    // US2W themes colour the main-quiz results; packs keep their own look.
    const useUiAccent = UI.id !== "classic" && completionTheme === get1966QuizTheme("main");
    const summaryAccent = useUiAccent ? UI.quiz.accent : isLightSummary ? "#1E3A8A" : "#FFD700";
    const summaryMuted = isLightSummary ? "#334155" : (theme.bodyTextColor ?? "#E2E8F0");
    const summaryActionBorder = useUiAccent ? UI.quiz.accent : isLightSummary ? "#1E3A8A" : "#FFD700";
    const summaryActionText = useUiAccent ? UI.quiz.accent : isLightSummary ? "#1E3A8A" : "#FFD700";

    if (level1Complete && packScores) {
      return (
        <SafeAreaView
          style={[styles.container, { backgroundColor: completionTheme.screenBg }]}
          edges={["top", "bottom"]}
        >
          <StatusBar style="light" />
          <QuizScreenHeader
            points={quiz.totalScore}
            onBack={onBack}
          />
          <Level1CompleteScreen
            totalScore={totalScoreValue}
            unlocked={totalUnlocked}
            unlocking={unlockingTotal}
            theme={completionTheme}
            onUnlockTotalScore={() => void handleUnlockTotalScore()}
            onBackHome={() => router.push("/" as never)}
          />
          <Level1SurveyModal visible={showSurvey} onClose={() => setShowSurvey(false)} />
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: completionTheme.screenBg }]}
        edges={["top", "bottom"]}
      >
        <StatusBar style="light" />
        <QuizScreenHeader
          points={quiz.totalScore}
          onBack={
            isBonusPack
              ? () => router.replace(`/quiz/${year}` as never)
              : onBack
          }
        />
        <View style={styles.summaryScrollHost}>
          <ScrollView
            style={styles.summaryScroll}
            contentContainerStyle={[
              styles.summaryScrollContent,
              { paddingBottom: Math.max(insets.bottom, 20) + 32 },
            ]}
            showsVerticalScrollIndicator
            nestedScrollEnabled
            bounces
            overScrollMode="always"
          >
            <View
              style={[
                styles.summaryWrap,
                {
                  backgroundColor: completionTheme.cardBg,
                  borderColor: completionTheme.cardBorder,
                },
              ]}
            >
              {isMainWithBonus ? (
                <BonusRound
                  year={year}
                  onRetryMain={handleRetry}
                  onBackHome={() => router.push("/" as never)}
                />
              ) : (
                <>
                  {showCongratulations ? (
                    <>
                      <Text style={styles.congratsEmoji}>🏆</Text>
                      <Text style={[styles.congratsTitle, { color: summaryAccent }]}>
                        Congratulations!
                      </Text>
                      <Text style={[styles.congratsBody, { color: summaryMuted }]}>
                        Perfect run — all {quiz.totalQuestions} answers correct.
                      </Text>
                    </>
                  ) : (
                    <Text style={styles.summaryEyebrow}>Level Complete</Text>
                  )}
                  <Text style={[styles.summaryTitle, { color: theme.titleColor }]}>
                    {packTitle}
                  </Text>
                  <Text style={[styles.summaryScore, { color: summaryAccent }]}>
                    {quiz.totalScore} pts
                  </Text>
                  <Text style={[styles.summarySubscore, { color: summaryMuted }]}>
                    {quiz.correctCount} / {quiz.totalQuestions} correct
                  </Text>
                  <LevelEconomySummary
                    sessionPoints={quiz.totalScore}
                    lifetimePoints={lifetimePoints}
                    tokensAvailable={tokensAvailable}
                    newlyUnlocked={levelNewUnlocks}
                    accentColor={summaryAccent}
                    mutedColor={summaryMuted}
                  />
                </>
              )}
              {isMainWithBonus ? (
                <LevelEconomySummary
                  sessionPoints={quiz.totalScore}
                  lifetimePoints={lifetimePoints}
                  tokensAvailable={tokensAvailable}
                  newlyUnlocked={levelNewUnlocks}
                  accentColor={summaryAccent}
                  mutedColor={summaryMuted}
                />
              ) : null}
              {!isMainWithBonus ? (
                <View style={styles.summaryActions}>
                  {isBonusPack ? (
                    <Pressable
                      style={[
                        styles.secondaryButton,
                        styles.summarySecondaryButton,
                        { borderColor: summaryActionBorder },
                      ]}
                      onPress={() => router.replace(`/quiz/${year}` as never)}
                    >
                      <Text style={[styles.secondaryButtonText, { color: summaryActionText }]}>
                        Back to bonus quizzes
                      </Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    style={[
                      styles.secondaryButton,
                      styles.summarySecondaryButton,
                      { borderColor: summaryActionBorder },
                    ]}
                    onPress={handleRetry}
                  >
                    <Text style={[styles.secondaryButtonText, { color: summaryActionText }]}>
                      Retry quiz
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.secondaryButton,
                      styles.summarySecondaryButton,
                      { borderColor: summaryActionBorder },
                    ]}
                    onPress={() => router.push("/" as never)}
                  >
                    <Text style={[styles.secondaryButtonText, styles.tertiaryLink, { color: summaryActionText }]}>
                      Back to level map
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.screenBg }]} edges={["bottom"]}>
      <StatusBar style="light" />
      <QuizScreenHeader
        points={quiz.totalScore}
        onBack={onBack}
      />

      <GestureDetector gesture={nativeScrollGesture}>
      <ScrollView
        ref={scrollRef}
        style={styles.scrollArea}
        scrollEnabled={allowScroll}
        bounces={false}
        overScrollMode="never"
        nestedScrollEnabled={false}
        onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
        onContentSizeChange={(_w, height) => setContentHeight(height)}
        contentContainerStyle={[
          styles.scrollContent,
          isSmallPhone && styles.scrollContentSmall,
          { paddingBottom: scrollBottomPadding },
        ]}
        showsVerticalScrollIndicator={allowScroll}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            isMainPack ? styles.playArea : styles.playCard,
            isCompactLayout && styles.compactPlayArea,
            isSmallPhone && styles.smallPlayArea,
            !isMainPack && {
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
            },
            !isMainPack && isSmallPhone && styles.smallPlayCard,
          ]}
        >
          <View style={styles.levelRow}>
            <Text style={[styles.levelText, { color: theme.titleColor }]}>{playTitle}</Text>
            <Text style={[styles.progressText, { color: theme.bodyTextColor ?? "#FCD34D" }]}>
              {quiz.index + 1}/{quiz.totalQuestions}
              {quiz.streak > 0 ? ` · ${quiz.streak} in a row` : ""}
            </Text>
          </View>

          <View style={[styles.progressTrack, { backgroundColor: theme.progressTrack }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(quiz.progress * 100)}%`,
                  backgroundColor: theme.progressFill,
                },
              ]}
            />
          </View>

          <View
            style={[
              styles.clueSection,
              isCompactLayout && styles.clueSectionCompact,
              isSmallPhone && styles.clueSectionSmall,
            ]}
          >
            {/* Fixed-height stage keeps every clue (portrait, landscape, or
                emoji) in the same vertical footprint so the hint and grid below
                never shift position between questions. */}
            <View
              style={[
                styles.clueStage,
                isCompactLayout && styles.clueStageCompact,
                isSmallPhone && styles.clueStageSmall,
              ]}
            >
              {quiz.currentQuestion.pictureSource ? (
                <View
                  style={[
                    styles.clueImageWrap,
                    isCompactLayout && styles.clueImageWrapCompact,
                    isSmallPhone && styles.clueImageWrapSmall,
                    !isMainPack && { backgroundColor: theme.cardBg },
                  ]}
                >
                  <Image
                    source={quiz.currentQuestion.pictureSource}
                    style={[
                      styles.clueImage,
                      !isMainPack && { backgroundColor: theme.cardBg },
                    ]}
                    contentFit="contain"
                    contentPosition="center"
                    recyclingKey={`clue-${quiz.currentQuestion.id}`}
                    accessibilityLabel={quiz.currentQuestion.pictureLabel}
                  />
                </View>
              ) : (
                <Text
                  style={[
                    styles.picture,
                    isCompactLayout && styles.pictureCompact,
                    isSmallPhone && styles.pictureSmall,
                  ]}
                  accessibilityLabel={quiz.currentQuestion.pictureLabel}
                >
                  {quiz.currentQuestion.picture}
                </Text>
              )}

              <View
                style={[styles.fabColumn, isSmallPhone && styles.fabColumnSmall]}
                pointerEvents="box-none"
              >
                <Pressable
                  onPress={() => setHelpModalVisible(true)}
                  style={[
                    styles.fabButton,
                    styles.fabButtonFramed,
                    isSmallPhone && styles.fabButtonSmall,
                    {
                      backgroundColor: actionButtonTheme.backgroundColor,
                      borderColor: actionButtonTheme.borderColor,
                    },
                  ]}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel="Open help"
                >
                  <Image
                    source={FAB_HELP_ICON}
                    style={[
                      styles.fabIcon,
                      isSmallPhone && styles.fabIconSmall,
                      { tintColor: actionButtonTheme.textColor },
                    ]}
                    contentFit="contain"
                  />
                </Pressable>

                <Pressable
                  onPress={handleClueFabPress}
                  disabled={clueFabDisabled}
                  style={[
                    styles.fabButton,
                    isSmallPhone && styles.fabButtonSmall,
                    fabArtBackdropStyle,
                    clueFabDimmed && styles.fabButtonDimmed,
                  ]}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: clueFabDisabled }}
                  accessibilityLabel={
                    freeClueReady
                      ? "Clue"
                      : clueAdViaFab
                        ? watchingClueAd
                          ? "Loading ad"
                          : "Watch ad for clue"
                        : atClueLimit
                          ? "Clue limit reached"
                          : "Clue unavailable"
                  }
                >
                  <Image
                    source={FAB_CLUE_ICON}
                    style={[
                      styles.fabArtIcon,
                      isSmallPhone && styles.fabArtIconSmall,
                      theme.fabArtBackdrop && styles.fabArtIconFramed,
                      theme.fabArtBackdrop && isSmallPhone && styles.fabArtIconFramedSmall,
                    ]}
                    contentFit="contain"
                  />
                </Pressable>

                <Pressable
                  onPress={() => {
                    if (powerFabDisabled) return;
                    setPowerModalVisible(true);
                  }}
                  disabled={powerFabDisabled}
                  style={[
                    styles.fabButton,
                    isSmallPhone && styles.fabButtonSmall,
                    fabArtBackdropStyle,
                    powerFabDisabled && styles.fabButtonDimmed,
                  ]}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel={`Power, ${tokensAvailable} tokens`}
                  accessibilityState={{ disabled: powerFabDisabled }}
                >
                  <Image
                    source={FAB_POWER_ICON}
                    style={[
                      styles.fabArtIcon,
                      isSmallPhone && styles.fabArtIconSmall,
                      theme.fabArtBackdrop && styles.fabArtIconFramed,
                      theme.fabArtBackdrop && isSmallPhone && styles.fabArtIconFramedSmall,
                    ]}
                    contentFit="contain"
                  />
                  <View
                    style={[
                      styles.fabTokenBadge,
                      powerFabDisabled && styles.fabTokenBadgeDisabled,
                    ]}
                  >
                    <Text style={styles.fabTokenBadgeText}>{tokensAvailable}</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => {
                    if (clearFabDisabled) return;
                    quiz.clearAllSlots();
                  }}
                  disabled={clearFabDisabled}
                  style={[
                    styles.fabButton,
                    isSmallPhone && styles.fabButtonSmall,
                    clearFabDisabled && styles.fabButtonDimmed,
                  ]}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel="Clear"
                  accessibilityState={{ disabled: clearFabDisabled }}
                >
                  <Image
                    source={FAB_CLEAR_ICON}
                    style={[
                      styles.fabArtIcon,
                      isSmallPhone && styles.fabArtIconSmall,
                    ]}
                    contentFit="contain"
                  />
                </Pressable>
              </View>
            </View>
            <Text
              style={[
                styles.hint,
                isCompactLayout && styles.hintCompact,
                isSmallPhone && styles.hintSmall,
                { color: theme.hintColor ?? theme.titleColor },
              ]}
              numberOfLines={1}
            >
              {quiz.currentQuestion.hint}
            </Text>
          </View>

          <LetterGridQuiz
            answer={quiz.currentQuestion.answer}
            answerRows={quiz.currentQuestion.answerRows}
            slots={quiz.slots}
            allTiles={quiz.currentQuestion.tiles}
            availableTiles={quiz.availableTiles}
            disabled={quiz.revealed || playBlocked}
            collapseInput={quiz.revealed && quiz.isCorrect}
            showClearButton={false}
            showDragHint={isMainPack && quiz.index === 0}
            dragHintColor={theme.bodyTextColor ?? theme.hintColor ?? theme.titleColor}
            onDragActiveChange={setTileDragActive}
            scrollNativeGesture={nativeScrollGesture}
            tileBankBackground={
              isMainPack ? "transparent" : theme.tileBankBackground
            }
            actionButtonTheme={actionButtonTheme}
            onPlaceTile={quiz.placeTileInSlot}
            onPlaceTileFirstEmpty={quiz.placeTileInFirstEmpty}
            onRemoveFromSlot={quiz.removeFromSlot}
            onClearAll={quiz.clearAllSlots}
            onRevealClue={quiz.revealClue}
          />

          {!quiz.revealed ? (
            <Pressable
              style={[
                styles.inlineActionButton,
                isSmallPhone && styles.inlineActionButtonSmall,
                checkEnabled ? activeFooterButtonStyle : disabledFooterButtonStyle,
              ]}
              disabled={!checkEnabled}
              onPress={handleCheck}
            >
              <Text
                style={[
                  styles.footerButtonText,
                  isSmallPhone && styles.footerButtonTextSmall,
                  checkEnabled ? activeFooterButtonTextStyle : disabledFooterButtonTextStyle,
                ]}
              >
                Check
              </Text>
            </Pressable>
          ) : null}

          {showWatchAdClueButton ? (
            <Pressable
              onPress={() => void handleWatchAdForClue()}
              disabled={watchingClueAd}
              style={[
                styles.watchAdClueButton,
                {
                  backgroundColor: actionButtonTheme.backgroundColor,
                  borderColor: actionButtonTheme.borderColor,
                },
                watchingClueAd && styles.fabButtonDimmed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Watch ad for extra clue"
            >
              <Ionicons name="play-circle" size={18} color={actionButtonTheme.textColor} />
              <Text
                style={[styles.watchAdClueButtonText, { color: actionButtonTheme.textColor }]}
              >
                {watchingClueAd ? "Loading ad…" : "Watch ad for extra clue"}
              </Text>
            </Pressable>
          ) : null}

          {clueAdMessage ? (
            <Text style={[styles.clueAdMessage, { color: theme.bodyTextColor ?? "#FECACA" }]}>
              {clueAdMessage}
            </Text>
          ) : null}

          {powerMessage ? (
            <Text style={[styles.clueAdMessage, { color: theme.bodyTextColor ?? "#FECACA" }]}>
              {powerMessage}
            </Text>
          ) : null}

          {quiz.checkFeedback ? (
            <Text
              style={[
                styles.feedbackText,
                { color: theme.bodyTextColor ? "#B45309" : "#FCD34D" },
              ]}
            >
              {quiz.checkFeedback}
            </Text>
          ) : null}

          {quiz.revealed && quiz.isCorrect ? (
            <View style={styles.correctBlock}>
              <View style={styles.correctHeaderRow}>
                <View style={styles.correctTitleRow}>
                  <Text
                    style={[
                      styles.correctPoints,
                      isLightCard && styles.correctPointsBold,
                      { color: theme.correctLabelColor ?? "#4ADE80" },
                    ]}
                  >
                    Correct!
                  </Text>
                  {quiz.lastScoreBreakdown ? (
                    <Text
                      style={[
                        styles.correctTotalPoints,
                        isLightCard && styles.correctTotalPointsBold,
                        { color: theme.correctLabelColor ?? "#4ADE80" },
                      ]}
                    >
                      +{quiz.lastScoreBreakdown.total}
                    </Text>
                  ) : null}
                </View>
                {quiz.currentQuestion.fact ? (
                  <Pressable
                    onPress={() => {
                      LayoutAnimation.configureNext(
                        LayoutAnimation.Presets.easeInEaseOut,
                      );
                      setFactExpanded((v) => !v);
                    }}
                    hitSlop={8}
                    style={styles.seeExplanationButton}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: factExpanded }}
                  >
                    <Text
                      style={[
                        styles.seeExplanationText,
                        { color: theme.hintColor ?? theme.titleColor },
                      ]}
                    >
                      {factExpanded ? "Hide explanation ↑" : "See explanation ↓"}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              {quiz.lastScoreBreakdown ? (
                <View style={styles.scoreBreakdown}>
                  <View style={styles.scoreBreakdownRow}>
                    <Text
                      style={[
                        styles.scoreBreakdownLabel,
                        { color: theme.bodyTextColor ?? "rgba(255,255,255,0.75)" },
                      ]}
                    >
                      Base
                    </Text>
                    <Text
                      style={[
                        styles.scoreBreakdownValue,
                        { color: theme.bodyTextColor ?? "rgba(255,255,255,0.9)" },
                      ]}
                    >
                      +{quiz.lastScoreBreakdown.base}
                    </Text>
                  </View>
                  <View style={styles.scoreBreakdownRow}>
                    <Text
                      style={[
                        styles.scoreBreakdownLabel,
                        { color: theme.bodyTextColor ?? "rgba(255,255,255,0.75)" },
                      ]}
                    >
                      Letters
                    </Text>
                    <Text
                      style={[
                        styles.scoreBreakdownValue,
                        { color: theme.bodyTextColor ?? "rgba(255,255,255,0.9)" },
                      ]}
                    >
                      +{quiz.lastScoreBreakdown.letters}
                    </Text>
                  </View>
                  {quiz.lastScoreBreakdown.streak > 0 ? (
                    <View style={styles.scoreBreakdownRow}>
                      <Text
                        style={[
                          styles.scoreBreakdownLabel,
                          { color: theme.bodyTextColor ?? "rgba(255,255,255,0.75)" },
                        ]}
                      >
                        In a row
                      </Text>
                      <Text
                        style={[
                          styles.scoreBreakdownValue,
                          { color: theme.bodyTextColor ?? "rgba(255,255,255,0.9)" },
                        ]}
                      >
                        +{quiz.lastScoreBreakdown.streak}
                      </Text>
                    </View>
                  ) : null}
                  {quiz.lastScoreBreakdown.speed > 0 ? (
                    <View style={styles.scoreBreakdownRow}>
                      <Text
                        style={[
                          styles.scoreBreakdownLabel,
                          { color: theme.bodyTextColor ?? "rgba(255,255,255,0.75)" },
                        ]}
                      >
                        Speed
                      </Text>
                      <Text
                        style={[
                          styles.scoreBreakdownValue,
                          { color: theme.bodyTextColor ?? "rgba(255,255,255,0.9)" },
                        ]}
                      >
                        +{quiz.lastScoreBreakdown.speed}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
              {factExpanded && quiz.currentQuestion.fact ? (
                <View
                  style={[
                    styles.factBox,
                    isLightCard && styles.factBoxBold,
                    {
                      backgroundColor: theme.factBoxBg ?? "rgba(15, 23, 42, 0.12)",
                      borderColor: theme.factBoxBorder ?? "transparent",
                      borderWidth: theme.factBoxBorder ? 2 : 0,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.revealFact,
                      isLightCard && styles.revealFactBold,
                      { color: theme.factTextColor ?? theme.bodyTextColor ?? "#0F172A" },
                    ]}
                  >
                    {quiz.currentQuestion.fact}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}

          {quiz.revealed && quiz.isCorrect ? (
            <Pressable
              style={[
                styles.inlineActionButton,
                isSmallPhone && styles.inlineActionButtonSmall,
                activeFooterButtonStyle,
              ]}
              onPress={handleNext}
            >
              <Text
                style={[
                  styles.footerButtonText,
                  isSmallPhone && styles.footerButtonTextSmall,
                  activeFooterButtonTextStyle,
                ]}
              >
                NEXT
              </Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
      </GestureDetector>

      <PowerUpsModal
        visible={powerModalVisible}
        onClose={() => setPowerModalVisible(false)}
        lifetimePoints={lifetimePoints}
        tokensAvailable={tokensAvailable}
        powerUpUsed={quiz.powerUpUsed}
        extraClueUsed={quiz.usedExtraClue}
        slots={quiz.slots}
        answer={quiz.currentQuestion.answer}
        answerRows={quiz.currentQuestion.answerRows}
        disabled={quiz.revealed || playBlocked}
        accentTheme={actionButtonTheme}
        onSelect={(id) => void handlePowerUpSelect(id)}
      />

      <HelpModal
        visible={helpModalVisible}
        onClose={() => setHelpModalVisible(false)}
      />
    </SafeAreaView>
  );
}

function BonusHubScreen({
  year,
  onBack,
  onRetryMain,
  onBackHome,
}: {
  year: number;
  onBack: () => void;
  onRetryMain: () => void;
  onBackHome: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [mainScore, setMainScore] = useState(0);
  const completionTheme = BONUS_HUB_THEME;

  useEffect(() => {
    void getMainLevelScore(year).then((score) => {
      setMainScore(score?.score ?? 0);
    });
  }, [year]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: completionTheme.screenBg }]}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" />
      <QuizScreenHeader points={mainScore} onBack={onBack} />
      <View style={styles.summaryScrollHost}>
        <ScrollView
          style={styles.summaryScroll}
          contentContainerStyle={[
            styles.summaryScrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 24 },
          ]}
          showsVerticalScrollIndicator
        >
          <View
            style={[
              styles.summaryWrap,
              {
                backgroundColor: completionTheme.cardBg,
                borderColor: completionTheme.cardBorder,
              },
            ]}
          >
            <BonusRound
              year={year}
              onRetryMain={onRetryMain}
              onBackHome={onBackHome}
            />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export default function QuizRoute() {
  const params = useLocalSearchParams<{ year?: string }>();
  const year = params.year ? Number(params.year) : LEVEL1_YEAR;
  if (SIMPLE_DEMO) return <DemoQuiz questions={getQuizQuestions(year, "main")} />;
  return <QuizLevelScreen />;
}

function QuizLevelScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ year?: string; pack?: string; retry?: string }>();
  const year = params.year ? Number(params.year) : LEVEL1_YEAR;
  const pack = parseQuizPack(params.pack);
  const forceMainRetry = params.retry === "1";
  const packMeta = getQuizPackMeta(year, pack);
  const questions = useMemo(() => getQuizQuestions(year, pack), [year, pack]);
  // Levels with bonus quizzes: finishing the main quiz unlocks them, and the
  // main quiz route then opens the bonus hub instead of replaying the quiz.
  const levelHasBonus = hasBonusPacks(year);
  const { mainComplete, mainProgressReady, refreshMainProgress } = useMainQuizProgress(year);
  const isBonusRoute = pack !== "main";
  const showBonusHub =
    levelHasBonus && pack === "main" && mainProgressReady && mainComplete && !forceMainRetry;
  // Cinematic level intro plays on the first main-quiz run only — not when
  // returning to the bonus hub or explicitly retrying the main quiz.
  const introImage = getLevelIntroImage(year);
  const [showIntro, setShowIntro] = useState(false);
  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/" as never);
  }, [router]);

  useEffect(() => {
    // Levels with bonus quizzes wait on progress; others show the intro each visit.
    if (levelHasBonus && !mainProgressReady) return;
    const shouldIntro =
      pack === "main" &&
      Boolean(introImage) &&
      !forceMainRetry &&
      (!levelHasBonus || !mainComplete);
    setShowIntro(shouldIntro);
  }, [levelHasBonus, mainProgressReady, pack, introImage, mainComplete, forceMainRetry]);

  const handleRetryMainQuiz = useCallback(() => {
    router.replace(`/quiz/${year}?retry=1` as never);
  }, [router, year]);

  const packTitle =
    isBonusRoute
      ? `${year} ${packMeta.title}`
      : `Level ${getDisplayLevel(year)} · ${year}`;

  if (!hasQuizForYear(year) || questions.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <StatusBar style="light" />
        <AppScreenHeader
          compact
          title={APP_NAME}
          subtitle="Olympic Quiz"
          hideLogo
          onLogoPress={handleBack}
        />
        <View style={styles.lockedWrap}>
          <Text style={styles.lockedEyebrow}>Coming soon</Text>
          <Text style={styles.lockedTitle}>{year} quiz</Text>
          <Text style={styles.lockedBody}>This level&apos;s quiz is not ready yet.</Text>
          <Pressable style={styles.primaryButton} onPress={() => router.replace("/" as never)}>
            <Text style={styles.primaryButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (isBonusRoute && mainProgressReady && !mainComplete) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <StatusBar style="light" />
        <AppScreenHeader
          compact
          title={APP_NAME}
          subtitle="Olympic Quiz"
          hideLogo
          onLogoPress={handleBack}
        />
        <View style={styles.lockedWrap}>
          <Text style={styles.lockedEyebrow}>Bonus quiz locked</Text>
          <Text style={styles.lockedTitle}>{year} {packMeta.title}</Text>
          <Text style={styles.lockedBody}>
            Complete the main {year} quiz first to unlock Setbacks, Pivots, and Wins.
          </Text>
          <Pressable style={styles.primaryButton} onPress={() => router.push(`/quiz/${year}` as never)}>
            <Text style={styles.primaryButtonText}>Play Main Quiz</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (showBonusHub) {
    return (
      <BonusHubScreen
        year={year}
        onBack={handleBack}
        onRetryMain={handleRetryMainQuiz}
        onBackHome={() => router.push("/" as never)}
      />
    );
  }

  // Wait for unlock state before choosing between the quiz, hub and lock screen.
  if (!mainProgressReady && (levelHasBonus || isBonusRoute)) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: BONUS_HUB_THEME.screenBg }]} edges={["top"]}>
        <StatusBar style="light" />
      </SafeAreaView>
    );
  }

  return (
    <>
      <QuizPlay
        key={`${year}-${pack}`}
        year={year}
        pack={pack}
        questions={questions}
        packTitle={packTitle}
        onBack={handleBack}
        onProgressSaved={refreshMainProgress}
        allowPayback={!showIntro}
      />
      {showIntro && introImage ? (
        <LevelIntro
          imageSource={introImage}
          year={year}
          title="Team USA's Journey"
          backgroundColor={get1966QuizTheme("main").screenBg}
          onDone={() => setShowIntro(false)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  feedbackText: {
    color: "#FCD34D",
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 22,
  },
  clueAdMessage: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 6,
    paddingHorizontal: 8,
  },
  watchAdClueButton: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 2,
    maxWidth: "100%",
  },
  watchAdClueButtonText: {
    fontWeight: "900",
    fontSize: 14,
    letterSpacing: 0.2,
  },
  container: {
    flex: 1,
  },
  fabColumn: {
    position: "absolute",
    right: 0,
    top: 4,
    alignItems: "center",
    gap: 8,
    zIndex: 20,
  },
  fabColumnSmall: {
    top: 2,
    gap: 6,
  },
  fabButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  fabButtonFramed: {
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
    shadowRadius: 3,
    elevation: 6,
  },
  fabButtonSmall: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  fabButtonDimmed: {
    opacity: 0.42,
  },
  fabIcon: {
    width: 18,
    height: 18,
  },
  fabIconSmall: {
    width: 16,
    height: 16,
  },
  fabArtIcon: {
    width: 34,
    height: 34,
  },
  fabArtIconSmall: {
    width: 30,
    height: 30,
  },
  fabArtIconAd: {
    opacity: 0.9,
  },
  /** Art icon inside a backing circle — smaller so it sits within the ring. */
  fabArtIconFramed: {
    width: 24,
    height: 24,
  },
  fabArtIconFramedSmall: {
    width: 21,
    height: 21,
  },
  fabTokenBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    paddingHorizontal: 2,
    backgroundColor: "#FFD700",
    borderWidth: 1,
    borderColor: "#7F1D1D",
    alignItems: "center",
    justifyContent: "center",
  },
  fabTokenBadgeDisabled: {
    backgroundColor: "#94A3B8",
    borderColor: "#64748B",
  },
  fabTokenBadgeText: {
    color: "#7F1D1D",
    fontSize: 9,
    fontWeight: "900",
    lineHeight: 11,
    includeFontPadding: false,
    fontVariant: ["tabular-nums"],
  },
  scrollArea: {
    flex: 1,
    minHeight: 0,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 16,
  },
  scrollContentSmall: {
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  playCard: {
    borderRadius: 16,
    borderWidth: 2,
    padding: 16,
    gap: 16,
    overflow: "visible",
  },
  smallPlayCard: {
    padding: 12,
    gap: 12,
  },
  playArea: {
    paddingHorizontal: 2,
    paddingVertical: 4,
    gap: 16,
    overflow: "visible",
  },
  compactPlayArea: {
    gap: 12,
  },
  smallPlayArea: {
    gap: 10,
    paddingVertical: 2,
  },
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  levelText: {
    fontWeight: "800",
    fontSize: 15,
    flex: 1,
    marginRight: 8,
  },
  progressText: {
    color: "#FCD34D",
    fontWeight: "800",
    fontSize: 15,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
  },
  clueSection: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    overflow: "visible",
  },
  clueSectionCompact: {
    gap: 8,
    paddingVertical: 6,
  },
  clueSectionSmall: {
    gap: 6,
    paddingVertical: 4,
  },
  clueStage: {
    height: 136,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  clueStageCompact: {
    height: 136,
  },
  clueStageSmall: {
    height: 112,
  },
  picture: {
    fontSize: 64,
    lineHeight: 72,
  },
  pictureCompact: {
    fontSize: 52,
    lineHeight: 58,
  },
  pictureSmall: {
    fontSize: 40,
    lineHeight: 44,
  },
  clueImageWrap: {
    width: "100%",
    maxWidth: 240,
    height: 128,
    alignSelf: "center",
    backgroundColor: "transparent",
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  clueImageWrapCompact: {
    height: 128,
  },
  clueImageWrapSmall: {
    height: 104,
    maxWidth: 200,
  },
  clueImage: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },
  hint: {
    fontWeight: "900",
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    textAlign: "center",
    width: "100%",
    paddingHorizontal: 12,
    minHeight: 24,
    textAlignVertical: "center",
  },
  hintCompact: {
    fontSize: 17,
    lineHeight: 22,
    minHeight: 22,
  },
  hintSmall: {
    fontSize: 15,
    letterSpacing: 0.3,
    lineHeight: 20,
    minHeight: 20,
  },
  correctPoints: {
    fontWeight: "800",
    fontSize: 18,
    textAlign: "left",
  },
  correctPointsBold: {
    fontWeight: "900",
    fontSize: 20,
  },
  correctTitleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    flexShrink: 1,
  },
  correctTotalPoints: {
    fontWeight: "800",
    fontSize: 18,
    fontVariant: ["tabular-nums"],
  },
  correctTotalPointsBold: {
    fontWeight: "900",
    fontSize: 20,
  },
  scoreBreakdown: {
    gap: 2,
    paddingLeft: 2,
  },
  scoreBreakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  scoreBreakdownLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  scoreBreakdownValue: {
    fontSize: 13,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  correctBlock: {
    gap: 8,
    marginTop: 2,
    alignSelf: "stretch",
  },
  correctHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  seeExplanationButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  seeExplanationText: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.3,
    textDecorationLine: "underline",
  },
  factBox: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  factBoxBold: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  revealCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#2D2118",
    borderColor: "#6B4F3A",
    borderWidth: 1,
    gap: 6,
  },
  revealTitle: {
    fontWeight: "900",
    fontSize: 18,
  },
  wrongText: {
    color: "#F87171",
  },
  revealAnswer: {
    color: "#FCD34D",
    fontWeight: "800",
    fontSize: 16,
  },
  revealFact: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "left",
  },
  revealFactBold: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "800",
  },
  footerButtonText: {
    fontWeight: "900",
    fontSize: 18,
    lineHeight: 22,
    textAlign: "center",
  },
  footerButtonTextSmall: {
    fontSize: 16,
    lineHeight: 20,
  },
  inlineActionButton: {
    alignSelf: "stretch",
    borderRadius: 12,
    borderWidth: 2,
    minHeight: 52,
    marginTop: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  inlineActionButtonSmall: {
    minHeight: 46,
    marginTop: 10,
    paddingVertical: 11,
    paddingHorizontal: 18,
  },
  primaryButton: {
    alignSelf: "stretch",
    backgroundColor: "#FFD700",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#7F1D1D",
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#7F1D1D",
    fontWeight: "900",
    fontSize: 16,
  },
  secondaryButton: {
    alignSelf: "stretch",
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFD700",
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: "#FFD700",
    fontWeight: "700",
    fontSize: 15,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  lockedWrap: {
    flex: 1,
    margin: 16,
    backgroundColor: "#4A3728",
    borderRadius: 16,
    borderColor: "#6B4F3A",
    borderWidth: 1,
    padding: 18,
  },
  lockedEyebrow: {
    color: "#FFD700",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  lockedTitle: {
    color: "#F8FAFC",
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 8,
  },
  lockedBody: {
    color: "#E2E8F0",
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },
  summaryScrollHost: {
    flex: 1,
    minHeight: 0,
  },
  summaryScroll: {
    flex: 1,
  },
  summaryScrollContent: {
    paddingTop: 16,
    paddingHorizontal: 16,
    flexGrow: 0,
  },
  summaryWrap: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    alignItems: "center",
    width: "100%",
  },
  congratsEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  congratsTitle: {
    color: "#FFD700",
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 8,
  },
  congratsBody: {
    color: "#E2E8F0",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 12,
  },
  summaryEyebrow: {
    color: "#4ADE80",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  summaryTitle: {
    color: "#F8FAFC",
    fontSize: 24,
    fontWeight: "900",
  },
  summaryScore: {
    color: "#FFD700",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 10,
  },
  summarySubscore: {
    color: "#E2E8F0",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 16,
  },
  summaryActions: {
    alignSelf: "stretch",
    width: "100%",
    gap: 10,
    marginTop: 12,
  },
  summaryActionsSpaced: {
    marginTop: 16,
  },
  summarySecondaryButton: {
    marginTop: 0,
  },
  tertiaryLink: {
    fontSize: 13,
    opacity: 0.85,
  },
  level1CompleteSection: {
    alignSelf: "stretch",
    width: "100%",
    marginTop: 8,
    gap: 10,
  },
  level1CompleteTitle: {
    color: "#4ADE80",
    fontSize: 20,
    fontWeight: "900",
    textAlign: "center",
  },
  level1CompleteBody: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    fontWeight: "600",
  },
});
