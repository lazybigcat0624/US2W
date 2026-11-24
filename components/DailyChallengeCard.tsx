import { useDailyHabit } from "@/hooks/useDailyHabit";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  compact?: boolean;
};

/**
 * Home-page Daily Challenge card: today's Level 1 pack and the streak, styled
 * like the 1966 level tile. The whole card is the tap target. The small chip on
 * the right is a Weekly Rank placeholder until the Firebase leaderboard lands.
 */
export default function DailyChallengeCard({ compact = false }: Props) {
  const router = useRouter();
  const { streak, challenge } = useDailyHabit();

  const label = challenge?.label ?? "1966";
  const done = challenge?.done ?? false;
  const count = streak?.count ?? 0;

  const streakText =
    count > 0
      ? `🔥 ${count}-day streak${done ? " · ✓ done today" : ""}`
      : "🔥 Start your streak today";

  return (
    <Pressable
      onPress={() => {
        if (challenge) router.push(challenge.href as never);
      }}
      accessibilityRole="button"
      accessibilityLabel={`Daily Challenge, ${label}. ${streakText}. Tap to play.`}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.flame, compact && styles.flameCompact]}>🔥</Text>

      <View style={styles.textBlock}>
        <Text
          style={[styles.title, compact && styles.titleCompact]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          Daily Challenge – {label}
        </Text>
        <Text style={[styles.streak, compact && styles.streakCompact]} numberOfLines={1}>
          {streakText}
        </Text>
      </View>

      <View style={styles.rankChip}>
        <Text style={styles.rankLabel}>WEEKLY{"\n"}RANK</Text>
        <Text style={styles.rankValue}>Soon</Text>
      </View>
    </Pressable>
  );
}

const NAVY = "#0F172A";

const styles = StyleSheet.create({
  // Same yellow + amber border as the 1966 level tile.
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 76,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: "#FFD700",
    borderWidth: 3,
    borderColor: "#F59E0B",
    flexShrink: 0,
    shadowColor: "#FCD34D",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 5,
  },
  cardCompact: {
    minHeight: 62,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 8,
    borderWidth: 2,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  flame: {
    fontSize: 38,
    lineHeight: 46,
  },
  flameCompact: {
    fontSize: 30,
    lineHeight: 36,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 17,
    fontWeight: "900",
    color: NAVY,
  },
  titleCompact: {
    fontSize: 15,
  },
  streak: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: "700",
    color: "#7C2D12",
  },
  streakCompact: {
    marginTop: 2,
    fontSize: 12,
  },
  // Small, solid (non-dashed) placeholder that sits beside the text, never over it.
  rankChip: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#F59E0B",
  },
  rankLabel: {
    fontSize: 8,
    lineHeight: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
    color: "#92400E",
    textAlign: "center",
  },
  rankValue: {
    marginTop: 1,
    fontSize: 12,
    fontWeight: "900",
    color: NAVY,
  },
});
