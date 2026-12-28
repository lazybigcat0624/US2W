import { useDailyHabit } from "@/hooks/useDailyHabit";
import { UI } from "@/constants/uiTheme";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LEVEL1_YEAR } from "@/constants/game";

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

  const label = challenge?.label ?? String(LEVEL1_YEAR);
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

      <View style={[styles.rankChip, compact && styles.rankChipCompact]}>
        <Text style={[styles.rankValue, compact && styles.rankValueCompact]}>Soon</Text>
        <Text style={styles.rankLabel}>weekly rank</Text>
      </View>
    </Pressable>
  );
}

const NAVY = UI.home.dailyTitle;

const styles = StyleSheet.create({
  // Soft yellow card (per the approved mock-up) so it reads lighter than the
  // free banner above it while staying in the level-tile colour family.
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 88,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: UI.home.dailyBg,
    borderWidth: 1.5,
    borderColor: UI.home.dailyBorder,
    flexShrink: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardCompact: {
    minHeight: 68,
    paddingVertical: 9,
    paddingHorizontal: 11,
    gap: 9,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  flame: {
    fontSize: 44,
    lineHeight: 52,
  },
  flameCompact: {
    fontSize: 32,
    lineHeight: 38,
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
    marginTop: 6,
    fontSize: 15,
    fontWeight: "600",
    color: UI.home.dailyText,
  },
  streakCompact: {
    marginTop: 3,
    fontSize: 13,
  },
  // Solid (non-dashed) chip beside the text, never over it. Shows "Soon" until
  // the Firebase leaderboard provides a real "#X this week".
  rankChip: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 76,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: UI.home.dailyChipBg,
  },
  rankChipCompact: {
    minWidth: 62,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  rankValue: {
    fontSize: 19,
    fontWeight: "900",
    color: UI.home.dailyChipText,
  },
  rankValueCompact: {
    fontSize: 15,
  },
  rankLabel: {
    marginTop: 1,
    fontSize: 11,
    fontWeight: "600",
    color: UI.home.dailyChipText,
  },
});
