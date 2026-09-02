import AppScreenHeader from "@/components/AppScreenHeader";
import LetterGridQuiz from "@/components/LetterGridQuiz";
import Level1CompleteScreen from "@/components/Level1CompleteScreen";
import Level1SurveyModal from "@/components/Level1SurveyModal";
import LevelEconomySummary from "@/components/LevelEconomySummary";
import LevelIntro from "@/components/LevelIntro";
import PowerUpsModal from "@/components/PowerUpsModal";
import Quiz1966BonusRound from "@/components/Quiz1966BonusRound";
import QuizScreenHeader from "@/components/QuizScreenHeader";
import { BONUS_HUB_THEME, get1966QuizTheme, QUIZ_FOOTER_BUTTON, resolveActionButton, resolveFooterButton, resolveWatchAdButton } from "@/constants/quizThemes";
import {
    getQuizPackMeta,
    getQuizQuestions,
    hasQuizForYear,
    parseQuizPack,
} from "@/constants/quizzes";
import { QuizPackId, QuizQuestion } from "@/constants/types";
import { getUnlockHeroImage } from "@/constants/wcUnlockHero";
import { useLetterQuizSession } from "@/hooks/useLetterQuizSession";
import { useLevel1Progress } from "@/hooks/useLevel1Progress";
import { useMonetization } from "@/hooks/useMonetization";
import { usePaybackAd } from "@/hooks/usePaybackAd";
import { usePlayerEconomy } from "@/hooks/usePlayerEconomy";
import { rewardedAdFailureMessage, showInterstitialAd, showRewardedAd } from "@/utils/ads";
import { shouldShowLevel1CompletionInterstitial, shouldShowPaybackAds, shouldShowRewardedAds } from "@/utils/monetization";
import { logQuizEvent } from "@/utils/quizEvents";
import { PowerUpDef, PowerUpId, POWER_UP_DEFS } from "@/utils/powerUps";
import {
  clearQuizSessionProgress,
  getLevel1PackScores,
  getLevel1TotalScore,
  hasShownLevel1Interstitial,
  isLevel1FullyComplete,
  isTotalScoreUnlocked,
  Level1PackScores,
  markLevel1InterstitialShown,
  saveLevel1PackScore,
  unlockTotalScore,
} from "@/utils/quizProgress";
import { hasSubmittedLevel1Survey } from "@/utils/survey";
import { getDisplayLevel } from "@/utils/wcLevels";
import { answerToRows } from "@/utils/letterQuiz";
import { useScreenLayout } from "@/utils/responsive";
import { Image, type ImageSource } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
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

const QUIZ_FOOTER_HEIGHT = 76;
const QUIZ_FOOTER_HEIGHT_SMALL = 64;

// Enable smooth expand/collapse animation for the "See explanation" toggle on Android.
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// 1966 has no unlock hero (it was the playable level), so the Level 1 intro
// reuses the iconic 1966 illustration. Other years fall back to their unlock
// hero art, which the intro screens are repurposing.
const INTRO_HERO_1966 = require("@/assets/images/remove-ads/1966-england.png");

function getLevelIntroImage(year: number): ImageSource | number | null {
  if (year === 1966) return INTRO_HERO_1966;
  return getUnlockHeroImage(year);
}

type QuizPlayProps = {
  year: number;
  pack: QuizPackId;
  questions: QuizQuestion[];
  packTitle: string;
  onBack: () => void;
  onLevel1Complete?: () => void;
  /** False during level intro / overlays — no payback monitoring. */
  allowPayback?: boolean;
};

function QuizPlay({ year, pack, questions, packTitle, onBack, onLevel1Complete, allowPayback = true }: QuizPlayProps) {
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
  const is1966 = year === 1966;
  const isMainPack = pack === "main";
  const is1966Main = is1966 && isMainPack;
  const isBonusPack = is1966 && !isMainPack;
  const theme = year === 1966 ? get1966QuizTheme(pack) : get1966QuizTheme("main");
  const actionButtonTheme = resolveActionButton(theme);
  const watchAdButtonTheme = resolveWatchAdButton(theme);
  const footerButtonTheme = resolveFooterButton(theme);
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
  const footerHeight = isSmallPhone ? QUIZ_FOOTER_HEIGHT_SMALL : QUIZ_FOOTER_HEIGHT;
  const scrollBottomPadding =
    footerHeight +
    Math.max(insets.bottom, 12) +
    (isSmallPhone ? 40 : 36) +
    (isCompactLayout ? 20 : 12);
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

  // Always start a new question at the top. The NEXT/Check button lives in the
  // fixed footer (outside the scroll view), so it stays visible without any
  // auto-scrolling; this just guarantees the clue/grid aren't left scrolled up
  // if the player manually scrolled to read the previous answer's fact.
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
      if (is1966) {
        await saveLevel1PackScore(
          pack,
          quiz.totalScore,
          quiz.correctCount,
          quiz.totalQuestions,
        );
        onLevel1Complete?.();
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
    }
    quiz.nextQuestion();
  };

  const handleWatchAdForClue = async () => {
    if (!quiz.canWatchAdForClue || watchingClueAd) return;
    if (hasRemovedAds) {
      quiz.grantRewardedClue();
      return;
    }
    if (!shouldShowRewardedAds(hasRemovedAds)) return;

    setWatchingClueAd(true);
    setClueAdMessage("");
    try {
      const result = await showRewardedAd();
      if (result.success) {
        const granted = quiz.grantRewardedClue();
        if (!granted) {
          setClueAdMessage("Couldn't unlock another clue. Please try again.");
        }
      } else {
        setClueAdMessage(rewardedAdFailureMessage(result));
      }
    } finally {
      setWatchingClueAd(false);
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
    if (tokensAvailable < 1) {
      setPowerMessage("Need 1 power token. Earn 1 every 250 lifetime points.");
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
    const label = POWER_UP_DEFS.find((def) => def.id === id)?.label ?? "Power-up";
    setPowerMessage(`${label} applied.`);
  };

  if (!quiz.currentQuestion) {
    return null;
  }

  if (quiz.completed) {
    const showCongratulations = quiz.correctCount === quiz.totalQuestions;
    const completionTheme = is1966Main ? BONUS_HUB_THEME : theme;
    const isLightSummary = (completionTheme.summaryTone ?? "dark") === "light";
    const summaryAccent = isLightSummary ? "#1E3A8A" : "#FFD700";
    const summaryMuted = isLightSummary ? "#334155" : (theme.bodyTextColor ?? "#E2E8F0");
    const summaryActionBorder = isLightSummary ? "#1E3A8A" : "#FFD700";
    const summaryActionText = isLightSummary ? "#1E3A8A" : "#FFD700";

    if (level1Complete && packScores) {
      return (
        <SafeAreaView
          style={[styles.container, { backgroundColor: completionTheme.screenBg }]}
          edges={["top", "bottom"]}
        >
          <StatusBar style="light" />
          <QuizScreenHeader
            points={quiz.totalScore}
            tokens={tokensAvailable}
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
          tokens={tokensAvailable}
          onBack={
            isBonusPack
              ? () => router.replace("/quiz/1966" as never)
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
              {is1966Main ? (
                <Quiz1966BonusRound
                  totalScore={quiz.totalScore}
                  hasRemovedAds={hasRemovedAds}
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
              {is1966Main ? (
                <LevelEconomySummary
                  sessionPoints={quiz.totalScore}
                  lifetimePoints={lifetimePoints}
                  tokensAvailable={tokensAvailable}
                  newlyUnlocked={levelNewUnlocks}
                  accentColor={summaryAccent}
                  mutedColor={summaryMuted}
                />
              ) : null}
              {!is1966Main ? (
                <View style={styles.summaryActions}>
                  {isBonusPack ? (
                    <Pressable
                      style={[
                        styles.secondaryButton,
                        styles.summarySecondaryButton,
                        { borderColor: summaryActionBorder },
                      ]}
                      onPress={() => router.replace("/quiz/1966" as never)}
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
        tokens={tokensAvailable}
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
              {quiz.streak > 0 ? ` · ${quiz.streak} streak` : ""}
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
            showClearButton={isMainPack && quiz.index === 0}
            showPowerButton={!quiz.revealed}
            powerDisabled={quiz.revealed || playBlocked}
            powerLabel="POWER"
            onOpenPower={() => {
              if (playBlocked) return;
              setPowerModalVisible(true);
            }}
            showClueButton
            clueDisabled={!quiz.canRevealClue || playBlocked}
            clueLabel={
              hasRemovedAds
                ? "CLUE"
                : quiz.cluesRemaining > 0
                  ? `CLUE (${quiz.cluesRemaining})`
                  : "CLUE"
            }
            showWatchAdForClue={quiz.canWatchAdForClue}
            watchAdForClueDisabled={watchingClueAd || playBlocked}
            watchAdForClueLabel={
              watchingClueAd
                ? "Loading ad…"
                : isSmallPhone
                  ? "Watch ad for clue"
                  : "Watch ad for extra clue"
            }
            showDragHint={isMainPack && quiz.index === 0}
            dragHintColor={theme.bodyTextColor ?? theme.hintColor ?? theme.titleColor}
            onDragActiveChange={setTileDragActive}
            scrollNativeGesture={nativeScrollGesture}
            tileBankBackground={
              isMainPack ? "transparent" : theme.tileBankBackground
            }
            actionButtonTheme={actionButtonTheme}
            watchAdButtonTheme={watchAdButtonTheme}
            onPlaceTile={quiz.placeTileInSlot}
            onPlaceTileFirstEmpty={quiz.placeTileInFirstEmpty}
            onRemoveFromSlot={quiz.removeFromSlot}
            onClearAll={quiz.clearAllSlots}
            onRevealClue={quiz.revealClue}
            onWatchAdForClue={() => void handleWatchAdForClue()}
          />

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
                <Text
                  style={[
                    styles.correctPoints,
                    isLightCard && styles.correctPointsBold,
                    { color: theme.correctLabelColor ?? "#4ADE80" },
                  ]}
                >
                  Correct!
                </Text>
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
        </View>
      </ScrollView>
      </GestureDetector>

      <View
        style={[
          styles.footer,
          isSmallPhone && styles.footerSmall,
          { backgroundColor: theme.footerBg },
        ]}
      >
        {quiz.revealed && quiz.isCorrect ? (
          <Pressable
            style={[
              styles.footerButton,
              isSmallPhone && styles.footerButtonSmall,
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
        ) : (
          <Pressable
            style={[
              styles.footerButton,
              isSmallPhone && styles.footerButtonSmall,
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
        )}
      </View>

      <PowerUpsModal
        visible={powerModalVisible}
        onClose={() => setPowerModalVisible(false)}
        lifetimePoints={lifetimePoints}
        tokensAvailable={tokensAvailable}
        powerUpUsed={quiz.powerUpUsed}
        slots={quiz.slots}
        answer={quiz.currentQuestion.answer}
        answerRows={quiz.currentQuestion.answerRows}
        disabled={quiz.revealed || playBlocked}
        accentTheme={actionButtonTheme}
        onSelect={(id) => void handlePowerUpSelect(id)}
      />
    </SafeAreaView>
  );
}

function Level1MainHub({
  onBack,
  onRetryMain,
  onBackHome,
}: {
  onBack: () => void;
  onRetryMain: () => void;
  onBackHome: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [mainScore, setMainScore] = useState(0);
  const completionTheme = BONUS_HUB_THEME;

  useEffect(() => {
    void getLevel1PackScores().then((scores) => {
      setMainScore(scores.main?.score ?? 0);
    });
  }, []);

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
            <Quiz1966BonusRound
              totalScore={mainScore}
              onRetryMain={onRetryMain}
              onBackHome={onBackHome}
            />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export default function QuizLevelScreen() {
  const router = useRouter();
  const { level1MainComplete, level1Ready, refreshLevel1Progress } = useLevel1Progress();
  const params = useLocalSearchParams<{ year?: string; pack?: string; retry?: string }>();
  const year = params.year ? Number(params.year) : 1966;
  const pack = parseQuizPack(params.pack);
  const forceMainRetry = params.retry === "1";
  const packMeta = getQuizPackMeta(year, pack);
  const questions = useMemo(() => getQuizQuestions(year, pack), [year, pack]);
  const is1966BonusPack = year === 1966 && pack !== "main";
  const is1966MainHub =
    year === 1966 && pack === "main" && level1Ready && level1MainComplete && !forceMainRetry;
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
    // 1966 intro waits on Level 1 progress; other years show intro each visit.
    if (year === 1966 && !level1Ready) return;
    const shouldIntro =
      pack === "main" &&
      Boolean(introImage) &&
      !forceMainRetry &&
      (year !== 1966 || !level1MainComplete);
    setShowIntro(shouldIntro);
  }, [year, level1Ready, pack, introImage, level1MainComplete, forceMainRetry]);

  const handleRetryMainQuiz = useCallback(() => {
    router.replace("/quiz/1966?retry=1" as never);
  }, [router]);

  const packTitle =
    year === 1966 && pack !== "main"
      ? packMeta.title
      : `Level ${getDisplayLevel(year)} · ${year}`;

  if (!hasQuizForYear(year) || questions.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <StatusBar style="light" />
        <AppScreenHeader
          compact
          title="3L2W"
          subtitle="England Football Quiz"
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

  if (is1966BonusPack && !level1MainComplete) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <StatusBar style="light" />
        <AppScreenHeader
          compact
          title="3L2W"
          subtitle="England Football Quiz"
          hideLogo
          onLogoPress={handleBack}
        />
        <View style={styles.lockedWrap}>
          <Text style={styles.lockedEyebrow}>Bonus quiz locked</Text>
          <Text style={styles.lockedTitle}>{packMeta.title}</Text>
          <Text style={styles.lockedBody}>
            Complete the main 1966 quiz first to unlock Setbacks, Pivots, and Wins.
          </Text>
          <Pressable style={styles.primaryButton} onPress={() => router.push("/quiz/1966" as never)}>
            <Text style={styles.primaryButtonText}>Play Main Quiz</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (is1966MainHub) {
    return (
      <Level1MainHub
        onBack={handleBack}
        onRetryMain={handleRetryMainQuiz}
        onBackHome={() => router.push("/" as never)}
      />
    );
  }

  if (!level1Ready && year === 1966 && pack === "main") {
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
        onLevel1Complete={refreshLevel1Progress}
        allowPayback={!showIntro}
      />
      {showIntro && introImage ? (
        <LevelIntro
          imageSource={introImage}
          year={year}
          title="England's Journey"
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
  container: {
    flex: 1,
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
    overflow: "hidden",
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
    overflow: "hidden",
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
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
  },
  footerSmall: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 10,
  },
  footerButton: {
    alignSelf: "stretch",
    borderRadius: 12,
    borderWidth: 2,
    minHeight: 52,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  footerButtonSmall: {
    minHeight: 46,
    paddingVertical: 11,
    paddingHorizontal: 18,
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
