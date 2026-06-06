import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

type YearQuizPromoProps = {
  year?: number;
  variant?: "light" | "dark";
};

export default function YearQuizPromo({ year = 1966, variant = "dark" }: YearQuizPromoProps) {
  const router = useRouter();
  const isDark = variant === "dark";

  return (
    <Pressable
      style={[styles.card, isDark ? styles.cardDark : styles.cardLight]}
      onPress={() => router.push(`/quiz/${year}` as never)}
    >
      <View style={styles.iconWrap}>
        <Text style={styles.iconEmoji}>⚽</Text>
      </View>
      <View style={styles.textBlock}>
        <Text style={[styles.title, isDark && styles.titleDark]}>Picture quiz</Text>
        <Text style={[styles.body, isDark && styles.bodyDark]}>
          Visual clues · Scrabble letter tiles · drag & drop answers.
        </Text>
      </View>
      <View style={styles.cta}>
        <Text style={styles.ctaText}>Play</Text>
        <Ionicons name="chevron-forward" size={16} color="#0F172A" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  cardLight: {
    backgroundColor: "#FEF3C7",
    borderColor: "#F59E0B",
  },
  cardDark: {
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    borderColor: "rgba(251, 191, 36, 0.55)",
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(251, 191, 36, 0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconEmoji: {
    fontSize: 22,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  titleDark: {
    color: "#FFFFFF",
  },
  body: {
    marginTop: 4,
    fontSize: 12,
    color: "#78350F",
    lineHeight: 17,
  },
  bodyDark: {
    color: "rgba(255, 255, 255, 0.82)",
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "#FBBF24",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  ctaText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
});
