import { StyleSheet, Text, View } from "react-native";
import { PowerUpDef } from "@/utils/powerUps";

type LevelEconomySummaryProps = {
  sessionPoints: number;
  lifetimePoints: number;
  tokensAvailable: number;
  newlyUnlocked?: PowerUpDef[];
  accentColor?: string;
  mutedColor?: string;
};

/** Shown after each level: session pts, lifetime total, tokens, new unlocks. */
export default function LevelEconomySummary({
  sessionPoints,
  lifetimePoints,
  tokensAvailable,
  newlyUnlocked = [],
  accentColor = "#FFD700",
  mutedColor = "#E2E8F0",
}: LevelEconomySummaryProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: mutedColor }]}>This level</Text>
        <Text style={[styles.value, { color: accentColor }]}>
          {sessionPoints.toLocaleString()} pts
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={[styles.label, { color: mutedColor }]}>Lifetime</Text>
        <Text style={[styles.value, { color: accentColor }]}>
          {lifetimePoints.toLocaleString()} pts
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={[styles.label, { color: mutedColor }]}>Power tokens</Text>
        <Text style={[styles.value, { color: accentColor }]}>{tokensAvailable}</Text>
      </View>
      {newlyUnlocked.length > 0 ? (
        <View style={styles.unlockBlock}>
          <Text style={[styles.unlockTitle, { color: accentColor }]}>New unlock</Text>
          {newlyUnlocked.map((def) => (
            <Text key={def.id} style={[styles.unlockItem, { color: mutedColor }]}>
              {def.label}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: "stretch",
    gap: 8,
    marginTop: 12,
    marginBottom: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(148, 163, 184, 0.35)",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
  },
  value: {
    fontSize: 16,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  unlockBlock: {
    marginTop: 6,
    gap: 4,
  },
  unlockTitle: {
    fontSize: 13,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  unlockItem: {
    fontSize: 14,
    fontWeight: "700",
  },
});
