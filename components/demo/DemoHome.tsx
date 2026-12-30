import { DemoWordmark } from "@/components/demo/DemoHeader";
import { useDemoPalette } from "@/constants/demoTheme";
import { LEVEL1_YEAR } from "@/constants/game";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HEADLINE = "American Olympic achievement, recorded as it happened";
const INTRO =
  "At the 2012 London Olympics, the United States topped the medal table with 46 gold medals, 29 silver medals, and 29 bronze medals.";

export default function DemoHome() {
  const p = useDemoPalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const play = () => router.push(`/quiz/${LEVEL1_YEAR}` as never);

  return (
    <View style={[styles.screen, { backgroundColor: p.bg }]}>
      <StatusBar style={p.mode === "dark" ? "light" : "dark"} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logo}>
          <DemoWordmark height={118} />
        </View>

        <Text style={[styles.headline, { color: p.text }]}>{HEADLINE}</Text>
        <Text style={[styles.intro, { color: p.body }]}>{INTRO}</Text>

        <Pressable
          onPress={play}
          style={({ pressed }) => [
            styles.playButton,
            { backgroundColor: p.red },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <Text style={[styles.playText, { color: p.onRed }]}>
            PLAY {LEVEL1_YEAR} DEMO QUIZ NOW
          </Text>
          <Ionicons name="arrow-forward" size={24} color={p.onRed} />
        </Pressable>

        <Pressable
          onPress={play}
          style={({ pressed }) => [
            styles.card,
            { backgroundColor: p.cardBg, borderColor: p.cardBorder },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${LEVEL1_YEAR} London, available`}
        >
          <Text style={[styles.cardTitle, { color: p.text }]}>{LEVEL1_YEAR} • London</Text>
          <Text style={[styles.cardStatus, { color: p.red }]}>Available</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 22, paddingBottom: 32 },
  logo: { alignItems: "center", marginBottom: 40 },
  headline: { fontSize: 32, lineHeight: 39, fontWeight: "700", letterSpacing: -0.4 },
  intro: { marginTop: 16, fontSize: 16, lineHeight: 25 },
  playButton: {
    marginTop: 28,
    minHeight: 60,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  playText: { flexShrink: 1, fontSize: 17, fontWeight: "700", letterSpacing: 0.1 },
  card: {
    marginTop: 20,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  cardTitle: { fontSize: 26, fontWeight: "700" },
  cardStatus: { marginTop: 6, fontSize: 16 },
  pressed: { opacity: 0.85 },
});
