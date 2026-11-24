import { useDailyHabit } from "@/hooks/useDailyHabit";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  compact?: boolean;
};

/**
 * Home-page Daily Challenge card: today's Level 1 pack, the streak, and a
 * Weekly Rank placeholder chip (the real leaderboard arrives with Firebase).
 */
export default function DailyChallengeCard({ compact = false }: Props) {
  const router = useRouter();
  const { streak, challenge } = useDailyHabit();

  // Avoid a layout jump: render the frame with neutral copy until data loads.
  const label = challenge?.label ?? "1966";
  const done = challenge?.done ?? false;
  const count = streak?.count ?? 0;

  const streakText = done
    ? `✓ Done today · 🔥 ${count}-day streak`
    : count > 0
      ? `🔥 ${count}-day streak · keep it alive!`
      : "🔥 Start your streak today";

  const play = () => {
    if (challenge) router.push(challenge.href as never);
  };

  return (
    <Pressable
      onPress={play}
      accessibilityRole="button"
      accessibilityLabel={`Daily Challenge, ${label}. ${streakText}`}
      style={({ pressed }) => [styles.shadow, pressed && styles.pressed]}
    >
      <LinearGradient
        colors={["#FFE45C", "#FFD700", "#FBBF24"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, compact && styles.cardCompact]}
      >
        <View style={[styles.iconCircle, compact && styles.iconCircleCompact]}>
          <Ionicons name="calendar" size={compact ? 18 : 22} color="#FFD700" />
        </View>

        <View style={styles.textBlock}>
          <View style={styles.eyebrowRow}>
            <Text style={styles.eyebrow}>DAILY CHALLENGE</Text>
            <View style={styles.rankChip}>
              <Ionicons name="trophy" size={9} color="#FFD700" />
              <Text style={styles.rankChipText}>WEEKLY RANK · SOON</Text>
            </View>
          </View>
          <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={1}>
            {label}
          </Text>
          <Text style={styles.streak} numberOfLines={1}>
            {streakText}
          </Text>
        </View>

        <View style={[styles.playButton, compact && styles.playButtonCompact]}>
          <Text style={styles.playText}>{done ? "AGAIN" : "PLAY"}</Text>
          <Ionicons name="play" size={12} color="#FFD700" />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const NAVY = "#0F172A";

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 16,
    flexShrink: 0,
    shadowColor: "#F59E0B",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#F59E0B",
  },
  cardCompact: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 9,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: NAVY,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleCompact: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    color: "#92400E",
  },
  rankChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: NAVY,
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  rankChipText: {
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: "#FFD700",
  },
  title: {
    marginTop: 2,
    fontSize: 18,
    fontWeight: "900",
    color: NAVY,
  },
  titleCompact: {
    fontSize: 15,
  },
  streak: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "700",
    color: "#7C2D12",
  },
  playButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: NAVY,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  playButtonCompact: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  playText: {
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.5,
    color: "#FFD700",
  },
});
