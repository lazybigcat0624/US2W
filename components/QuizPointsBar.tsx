import { StyleSheet, Text, View } from "react-native";
import { UI } from "@/constants/uiTheme";

type QuizPointsBarProps = {
  points: number;
};

export default function QuizPointsBar({ points }: QuizPointsBarProps) {
  return (
    <View style={styles.wrap} accessibilityRole="text" accessibilityLabel={`${points} points`}>
      <Text style={styles.label}>POINTS</Text>
      <Text style={styles.value}>{points.toLocaleString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  label: {
    color: UI.header.pointsLabel,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  value: {
    color: UI.header.pointsValue,
    fontSize: 20,
    fontWeight: "900",
    lineHeight: 22,
    fontVariant: ["tabular-nums"],
  },
});
