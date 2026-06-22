import { Level1PackScores } from "@/utils/quizProgress";
import { Pressable, StyleSheet, Text, View } from "react-native";

const PACK_LABELS = {
  main: { title: "Main Quiz", emoji: "🏆" },
  setbacks: { title: "Setbacks & Controversies", emoji: "⚡" },
  pivots: { title: "Pivots & Tactics", emoji: "🧭" },
  wins: { title: "Wins & Celebrations", emoji: "🏅" },
} as const;

type Level1TotalScoreboardProps = {
  packScores: Level1PackScores;
  totalScore: number;
  unlocked: boolean;
  tone?: "light" | "dark";
  showUnlockCta?: boolean;
  unlocking?: boolean;
  onUnlockTotalScore?: () => void;
};

export default function Level1TotalScoreboard({
  packScores,
  totalScore,
  unlocked,
  tone = "dark",
  showUnlockCta = false,
  unlocking = false,
  onUnlockTotalScore,
}: Level1TotalScoreboardProps) {
  const isLight = tone === "light";
  const palette = isLight
    ? {
        headline: "#1E3A8A",
        subhead: "#334155",
        packRowBg: "#FFFFFF",
        packRowBorder: "#1E3A8A",
        packTitle: "#0F172A",
        packDetail: "#475569",
        packPending: "#64748B",
        packScore: "#B45309",
        totalBorder: "#1E3A8A",
        totalBg: "#FFFFFF",
        totalLabel: "#475569",
        totalValue: "#1E3A8A",
        unlockBg: "#1E3A8A",
        unlockBorder: "#1E3A8A",
        unlockText: "#FFFFFF",
        lockedHint: "#475569",
      }
    : {
        headline: "#FFD700",
        subhead: "#E2E8F0",
        packRowBg: "rgba(15, 23, 42, 0.55)",
        packRowBorder: "rgba(255, 215, 0, 0.45)",
        packTitle: "#F8FAFC",
        packDetail: "#CBD5E1",
        packPending: "#94A3B8",
        packScore: "#FFD700",
        totalBorder: "#FFD700",
        totalBg: "rgba(255, 215, 0, 0.12)",
        totalLabel: "#E2E8F0",
        totalValue: "#FFD700",
        unlockBg: "#1E3A8A",
        unlockBorder: "#FFD700",
        unlockText: "#FFFFFF",
        lockedHint: "#CBD5E1",
      };

  return (
    <View style={styles.wrap}>
      <Text style={[styles.headline, { color: palette.headline }]}>Level 1 Total Score</Text>
      <Text style={[styles.subhead, { color: palette.subhead }]}>
        Combined score from all four 1966 quizzes
      </Text>

      <View style={styles.packList}>
        {(Object.keys(PACK_LABELS) as Array<keyof typeof PACK_LABELS>).map((packId) => {
          const meta = PACK_LABELS[packId];
          const entry = packScores[packId];
          return (
            <View
              key={packId}
              style={[
                styles.packRow,
                {
                  backgroundColor: palette.packRowBg,
                  borderColor: palette.packRowBorder,
                },
              ]}
            >
              <Text style={styles.packEmoji}>{meta.emoji}</Text>
              <View style={styles.packCopy}>
                <Text style={[styles.packTitle, { color: palette.packTitle }]}>
                  {meta.title}
                </Text>
                {entry ? (
                  <Text style={[styles.packDetail, { color: palette.packDetail }]}>
                    {entry.score.toLocaleString()} pts · {entry.correctCount}/{entry.totalQuestions} correct
                  </Text>
                ) : (
                  <Text style={[styles.packPending, { color: palette.packPending }]}>
                    Not completed yet
                  </Text>
                )}
              </View>
              <Text style={[styles.packScore, { color: palette.packScore }]}>
                {entry ? `${entry.score.toLocaleString()}` : "—"}
              </Text>
            </View>
          );
        })}
      </View>

      {unlocked ? (
        <View
          style={[
            styles.totalCard,
            {
              borderColor: palette.totalBorder,
              backgroundColor: palette.totalBg,
            },
          ]}
        >
          <Text style={[styles.totalLabel, { color: palette.totalLabel }]}>Total Score</Text>
          <Text style={[styles.totalValue, { color: palette.totalValue }]}>
            {totalScore.toLocaleString()} pts
          </Text>
        </View>
      ) : showUnlockCta ? (
        <Pressable
          style={[
            styles.unlockButton,
            {
              backgroundColor: palette.unlockBg,
              borderColor: palette.unlockBorder,
            },
            unlocking && styles.unlockButtonDisabled,
          ]}
          disabled={unlocking}
          onPress={onUnlockTotalScore}
        >
          <Text style={[styles.unlockButtonText, { color: palette.unlockText }]}>
            {unlocking ? "Loading ad…" : "Watch ad to view total score"}
          </Text>
        </Pressable>
      ) : (
        <Text style={[styles.lockedHint, { color: palette.lockedHint }]}>
          Complete all four quizzes, then watch a short ad to unlock your total score.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: "stretch",
    gap: 12,
  },
  headline: {
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
  },
  subhead: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    fontWeight: "600",
  },
  packList: {
    gap: 10,
  },
  packRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 2,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  packEmoji: {
    fontSize: 24,
  },
  packCopy: {
    flex: 1,
    gap: 3,
  },
  packTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  packDetail: {
    fontSize: 13,
    fontWeight: "700",
  },
  packPending: {
    fontSize: 13,
    fontStyle: "italic",
    fontWeight: "600",
  },
  packScore: {
    fontSize: 18,
    fontWeight: "900",
    minWidth: 60,
    textAlign: "right",
  },
  totalCard: {
    marginTop: 4,
    alignSelf: "stretch",
    borderRadius: 14,
    borderWidth: 2,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: "center",
    gap: 4,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  totalValue: {
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 36,
  },
  unlockButton: {
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 2,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  unlockButtonDisabled: {
    opacity: 0.6,
  },
  unlockButtonText: {
    fontSize: 16,
    fontWeight: "900",
    textAlign: "center",
  },
  lockedHint: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    fontWeight: "600",
  },
});
