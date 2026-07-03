import { QuizScreenTheme, resolveFooterButton } from "@/constants/quizThemes";
import {
  computePortraitHeroSize,
  useMeasuredLayout,
  useScreenLayout,
} from "@/utils/responsive";
import { Image } from "expo-image";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const END_OF_LEVEL_HERO = require("@/assets/images/level1/end-of-level-2022-rice.png");
const COMBINED_SCORE_HERO = require("@/assets/images/level1/combined-score-2026-england.png");

type Level1CompleteScreenProps = {
  totalScore: number;
  unlocked: boolean;
  unlocking?: boolean;
  theme: QuizScreenTheme;
  onUnlockTotalScore: () => void;
  onBackHome: () => void;
};

export default function Level1CompleteScreen({
  totalScore,
  unlocked,
  unlocking = false,
  theme,
  onUnlockTotalScore,
  onBackHome,
}: Level1CompleteScreenProps) {
  const { isSmallPhone, isVeryShortPhone } = useScreenLayout();
  const insets = useSafeAreaInsets();
  const { width: contentWidth, height: contentHeight, onLayout, isReady } =
    useMeasuredLayout();
  const footerButton = resolveFooterButton(theme);
  const isLight = (theme.summaryTone ?? "dark") === "light";

  const heroSize = useMemo(() => {
    if (!isReady) {
      return { width: isVeryShortPhone ? 220 : 240, height: isVeryShortPhone ? 293 : 320 };
    }
    const actionReserve = unlocked
      ? isVeryShortPhone
        ? 130
        : isSmallPhone
          ? 145
          : 160
      : isVeryShortPhone
        ? 88
        : isSmallPhone
          ? 96
          : 104;
    return computePortraitHeroSize({
      width: contentWidth,
      availableHeight: contentHeight,
      isSmallPhone,
      isVeryShortPhone,
      reservedBottom: actionReserve,
      verticalGap: isSmallPhone ? 8 : 12,
      verticalPadding: isSmallPhone ? 8 : 12,
      maxWidthCap: isVeryShortPhone ? 250 : 360,
    });
  }, [contentWidth, contentHeight, isReady, isSmallPhone, isVeryShortPhone, unlocked]);

  const heroSource = unlocked ? COMBINED_SCORE_HERO : END_OF_LEVEL_HERO;
  const heroLabel = unlocked
    ? "2026 England combined score illustration"
    : "2022 Rice end of level illustration";

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.screenBg, paddingBottom: Math.max(insets.bottom, 16) + 12 },
      ]}
      onLayout={onLayout}
    >
      <View style={styles.heroFrame}>
        <View
          style={[
            styles.heroBorder,
            { width: heroSize.width, height: heroSize.height, opacity: isReady ? 1 : 0 },
          ]}
        >
          <Image
            source={heroSource}
            style={styles.heroImage}
            contentFit="contain"
            accessibilityLabel={heroLabel}
          />
        </View>
      </View>

      <View style={[styles.actionPanel, isSmallPhone && styles.actionPanelSmall]}>
        {unlocked ? (
          <View
            style={[
              styles.scoreCard,
              {
                backgroundColor: isLight ? "#FFFFFF" : theme.cardBg,
                borderColor: theme.cardBorder,
              },
            ]}
          >
            <Text style={[styles.congratsTitle, { color: theme.titleColor }]}>
              Congratulations!
            </Text>
            <Text style={[styles.scoreLabel, { color: theme.bodyTextColor ?? theme.titleColor }]}>
              Combined score for Level 1
            </Text>
            <Text style={[styles.scoreValue, { color: theme.titleColor }]}>
              {totalScore.toLocaleString()} pts
            </Text>
          </View>
        ) : (
          <Pressable
            onPress={onUnlockTotalScore}
            disabled={unlocking}
            style={[
              styles.primaryButton,
              {
                backgroundColor: footerButton.backgroundColor,
                borderColor: footerButton.borderColor,
              },
              isSmallPhone && styles.primaryButtonSmall,
              unlocking && styles.buttonDisabled,
            ]}
          >
            <Text style={[styles.primaryButtonText, { color: footerButton.textColor }]}>
              {unlocking ? "Loading ad…" : "Watch ad for combined score"}
            </Text>
          </Pressable>
        )}

        {unlocked ? (
          <Pressable onPress={onBackHome} style={styles.backLink}>
            <Text style={[styles.backLinkText, { color: theme.bodyTextColor ?? theme.titleColor }]}>
              Back to level map
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  heroFrame: {
    flexGrow: 0,
    flexShrink: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    minHeight: 140,
  },
  heroBorder: {
    borderRadius: 16,
    borderWidth: 4,
    borderColor: "#1E3A8A",
    backgroundColor: "#1E3A8A",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  actionPanel: {
    paddingHorizontal: 24,
    paddingTop: 12,
    gap: 10,
    alignItems: "stretch",
    flexShrink: 0,
  },
  actionPanelSmall: {
    paddingHorizontal: 18,
    gap: 8,
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButtonSmall: {
    paddingVertical: 12,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0.3,
    textAlign: "center",
  },
  scoreCard: {
    borderRadius: 12,
    borderWidth: 2,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 6,
  },
  congratsTitle: {
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
  },
  scoreLabel: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 21,
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: "900",
    lineHeight: 38,
    marginTop: 2,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  backLink: {
    paddingVertical: 4,
    alignItems: "center",
  },
  backLinkText: {
    fontSize: 13,
    fontWeight: "600",
    opacity: 0.85,
  },
});
