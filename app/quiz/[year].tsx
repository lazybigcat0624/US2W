import AppScreenHeader from "@/components/AppScreenHeader";
import LetterGridQuiz from "@/components/LetterGridQuiz";
import Quiz1966BonusRound from "@/components/Quiz1966BonusRound";
import QuizScreenHeader from "@/components/QuizScreenHeader";
import { BONUS_HUB_THEME, get1966QuizTheme, QUIZ_FOOTER_BUTTON } from "@/constants/quizThemes";
import {
    getQuizPackMeta,
    getQuizQuestions,
    hasQuizForYear,
    parseQuizPack,
} from "@/constants/quizzes";
import { QuizPackId, QuizQuestion } from "@/constants/types";
import { useLetterQuizSession } from "@/hooks/useLetterQuizSession";
import { useLevel1Progress } from "@/hooks/useLevel1Progress";
import { logQuizEvent } from "@/utils/quizEvents";
import { markLevel1MainQuizComplete } from "@/utils/quizProgress";
import { getDisplayLevel } from "@/utils/wcLevels";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo } from "react";
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type QuizPlayProps = {
  year: number;
  pack: QuizPackId;
  questions: QuizQuestion[];
  packTitle: string;
  onBack: () => void;
  onLevel1Complete?: () => void;
};

function QuizPlay({ year, pack, questions, packTitle, onBack, onLevel1Complete }: QuizPlayProps) {
  const router = useRouter();
  const quiz = useLetterQuizSession(questions);
  const is1966Main = year === 1966 && pack === "main";
  const theme = year === 1966 ? get1966QuizTheme(pack) : get1966QuizTheme("main");
  const playTitle = is1966Main ? `Q${quiz.index + 1}` : packTitle;
  const checkEnabled = quiz.isComplete && !quiz.revealed;
  const activeFooterButtonStyle = {
    backgroundColor: QUIZ_FOOTER_BUTTON.backgroundColor,
    borderColor: QUIZ_FOOTER_BUTTON.borderColor,
  };
  const disabledFooterButtonStyle = {
    backgroundColor: QUIZ_FOOTER_BUTTON.disabledBackgroundColor,
    borderColor: QUIZ_FOOTER_BUTTON.disabledBorderColor,
    opacity: 1,
  };
  const activeFooterButtonTextStyle = {
    color: QUIZ_FOOTER_BUTTON.textColor,
  };
  const disabledFooterButtonTextStyle = {
    color: QUIZ_FOOTER_BUTTON.disabledTextColor,
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);

  const handleCheck = () => {
    if (!quiz.isComplete || !quiz.currentQuestion || quiz.revealed) return;
    quiz.checkAnswer();
    logQuizEvent("quiz_question_checked", {
      year,
      questionId: quiz.currentQuestion.id,
      lockedCount: quiz.lockedCount,
    });
  };

  const handleNext = () => {
    const isLastQuestion = quiz.index + 1 >= quiz.totalQuestions;
    if (isLastQuestion) {
      logQuizEvent("quiz_level_completed", {
        year,
        questions: quiz.totalQuestions,
        correctCount: quiz.correctCount,
        letterScore: quiz.totalScore,
      });
      if (is1966Main) {
        void markLevel1MainQuizComplete().then(() => onLevel1Complete?.());
      }
    }
    quiz.nextQuestion();
  };

  const handleRetry = () => {
    logQuizEvent("quiz_retry_tapped", {
      year,
      letterScore: quiz.totalScore,
      correctCount: quiz.correctCount,
    });
    quiz.restart();
  };

  if (!quiz.currentQuestion) {
    return null;
  }

  if (quiz.completed) {
    const showCongratulations = quiz.correctCount === quiz.totalQuestions;
    const completionTheme = is1966Main ? BONUS_HUB_THEME : theme;

    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: completionTheme.screenBg }]}
        edges={["bottom"]}
      >
        <StatusBar style="light" />
        <QuizScreenHeader points={quiz.totalScore} onBack={onBack} />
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
              onRetryMain={handleRetry}
              onBackHome={() => router.push("/" as never)}
            />
          ) : (
            <>
              {showCongratulations ? (
                <>
                  <Text style={styles.congratsEmoji}>🏆</Text>
                  <Text style={styles.congratsTitle}>Congratulations!</Text>
                  <Text
                    style={[
                      styles.congratsBody,
                      { color: theme.bodyTextColor ?? "#E2E8F0" },
                    ]}
                  >
                    Perfect run — all {quiz.totalQuestions} answers correct.
                  </Text>
                </>
              ) : (
                <Text style={styles.summaryEyebrow}>Level Complete</Text>
              )}
              <Text style={[styles.summaryTitle, { color: theme.titleColor }]}>
                {packTitle}
              </Text>
              <Text style={styles.summaryScore}>{quiz.totalScore} pts</Text>
              <Text
                style={[
                  styles.summarySubscore,
                  { color: theme.bodyTextColor ?? "#E2E8F0" },
                ]}
              >
                {quiz.correctCount} / {quiz.totalQuestions} correct
              </Text>
            </>
          )}
          {!is1966Main ? (
            <View style={styles.summaryActions}>
              {year !== 1966 ? (
                <Pressable style={styles.primaryButton} onPress={() => router.push(`/wc/${year}` as never)}>
                  <Text style={styles.primaryButtonText}>Explore {year} campaign</Text>
                </Pressable>
              ) : null}
              <Pressable style={[styles.secondaryButton, styles.summarySecondaryButton]} onPress={handleRetry}>
                <Text style={styles.secondaryButtonText}>Retry quiz</Text>
              </Pressable>
              <Pressable style={[styles.secondaryButton, styles.summarySecondaryButton]} onPress={() => router.push("/" as never)}>
                <Text style={[styles.secondaryButtonText, styles.tertiaryLink]}>Back to level map</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.screenBg }]} edges={["bottom"]}>
      <StatusBar style="light" />
      <QuizScreenHeader points={quiz.totalScore} onBack={onBack} />

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            is1966Main ? styles.playArea : styles.playCard,
            !is1966Main && {
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
            },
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

          <View style={styles.clueSection}>
            {quiz.currentQuestion.pictureSource ? (
              <Image
                source={quiz.currentQuestion.pictureSource}
                style={styles.clueImage}
                contentFit="contain"
                backgroundColor="transparent"
                accessibilityLabel={quiz.currentQuestion.pictureLabel}
              />
            ) : (
              <Text style={styles.picture} accessibilityLabel={quiz.currentQuestion.pictureLabel}>
                {quiz.currentQuestion.picture}
              </Text>
            )}
            <Text style={[styles.hint, { color: theme.hintColor ?? theme.titleColor }]}>
              {quiz.currentQuestion.hint}
            </Text>
          </View>

          <LetterGridQuiz
            answer={quiz.currentQuestion.answer}
            slots={quiz.slots}
            allTiles={quiz.currentQuestion.tiles}
            availableTiles={quiz.availableTiles}
            disabled={quiz.revealed}
            showClearButton={quiz.index === 0}
            showClueButton
            clueDisabled={!quiz.canRevealClue}
            showDragHint={quiz.index === 0}
            dragHintColor={theme.bodyTextColor ?? theme.hintColor ?? theme.titleColor}
            tileBankBackground={is1966Main ? "transparent" : undefined}
            onPlaceTile={quiz.placeTileInSlot}
            onPlaceTileFirstEmpty={quiz.placeTileInFirstEmpty}
            onRemoveFromSlot={quiz.removeFromSlot}
            onClearAll={quiz.clearAllSlots}
            onRevealClue={quiz.revealClue}
          />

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
              <Text
                style={[
                  styles.correctPoints,
                  { color: theme.correctLabelColor ?? "#4ADE80" },
                ]}
              >
                Correct!
              </Text>
              <View
                style={[
                  styles.factBox,
                  { backgroundColor: theme.factBoxBg ?? "rgba(15, 23, 42, 0.12)" },
                ]}
              >
                <Text
                  style={[
                    styles.revealFact,
                    { color: theme.factTextColor ?? theme.bodyTextColor ?? "#0F172A" },
                  ]}
                >
                  {quiz.currentQuestion.fact}
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.footerBg }]}>
        {quiz.revealed && quiz.isCorrect ? (
          <Pressable
            style={[styles.footerButton, activeFooterButtonStyle]}
            onPress={handleNext}
          >
            <Text style={[styles.footerButtonText, activeFooterButtonTextStyle]}>
              NEXT
            </Text>
          </Pressable>
        ) : (
          <Pressable
            style={[
              styles.footerButton,
              checkEnabled ? activeFooterButtonStyle : disabledFooterButtonStyle,
            ]}
            disabled={!checkEnabled}
            onPress={handleCheck}
          >
            <Text
              style={[
                styles.footerButtonText,
                checkEnabled ? activeFooterButtonTextStyle : disabledFooterButtonTextStyle,
              ]}
            >
              Check
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

export default function QuizLevelScreen() {
  const router = useRouter();
  const { refreshLevel1Progress } = useLevel1Progress();
  const params = useLocalSearchParams<{ year?: string; pack?: string }>();
  const year = params.year ? Number(params.year) : 1966;
  const pack = parseQuizPack(params.pack);
  const packMeta = getQuizPackMeta(year, pack);
  const questions = useMemo(() => getQuizQuestions(year, pack), [year, pack]);
  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/" as never);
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
          <Pressable style={styles.primaryButton} onPress={() => router.push(`/wc/${year}` as never)}>
            <Text style={styles.primaryButtonText}>View {year} campaign</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <QuizPlay
      key={`${year}-${pack}`}
      year={year}
      pack={pack}
      questions={questions}
      packTitle={packTitle}
      onBack={handleBack}
      onLevel1Complete={refreshLevel1Progress}
    />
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
  container: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 16,
  },
  playCard: {
    borderRadius: 16,
    borderWidth: 2,
    padding: 16,
    gap: 14,
  },
  playArea: {
    paddingHorizontal: 2,
    paddingVertical: 4,
    gap: 14,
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
    gap: 8,
    paddingVertical: 8,
  },
  picture: {
    fontSize: 72,
  },
  clueImage: {
    width: 220,
    height: 120,
    backgroundColor: "transparent",
  },
  hint: {
    fontWeight: "900",
    fontSize: 18,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  correctPoints: {
    fontWeight: "800",
    fontSize: 18,
    textAlign: "left",
  },
  correctBlock: {
    gap: 10,
    marginTop: 4,
    alignSelf: "stretch",
  },
  factBox: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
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
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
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
  footerButtonText: {
    fontWeight: "900",
    fontSize: 18,
    lineHeight: 22,
    textAlign: "center",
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
  summaryWrap: {
    flex: 1,
    margin: 16,
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    alignItems: "center",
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
  },
  summarySecondaryButton: {
    marginTop: 0,
  },
  tertiaryLink: {
    fontSize: 13,
    opacity: 0.85,
  },
});
