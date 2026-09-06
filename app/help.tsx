import HelpContent from "@/components/HelpContent";
import { useScreenLayout } from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HelpPage() {
  const insets = useSafeAreaInsets();
  const { isSmallPhone } = useScreenLayout();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#7F1D1D", "#DC143C", "#991B1B"]}
        locations={[0, 0.45, 1]}
        style={[styles.background, { paddingTop: insets.top + (isSmallPhone ? 4 : 8) }]}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            // Extra clearance so system media / cast widgets don't cover Help content.
            { paddingBottom: Math.max(insets.bottom, 8) + 96 },
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.heroBlock}>
            <View style={styles.heroIcon}>
              <Text style={styles.heroIconText}>?</Text>
            </View>
            <Text style={[styles.title, isSmallPhone && styles.titleSmall]}>Help</Text>
            <Text style={[styles.subtitle, isSmallPhone && styles.subtitleSmall]}>
              Play, scoring, CLUE, and POWER — short and simple.
            </Text>
          </View>

          <HelpContent compact={isSmallPhone} />

          <View style={styles.footerNote}>
            <Ionicons name="information-circle-outline" size={18} color="#FCD34D" />
            <Text style={styles.footerNoteText}>
              In a quiz, use ? · 💡 · ⚡ · ⌫ on the right without leaving the level.
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#7F1D1D",
  },
  background: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 8,
    gap: 16,
  },
  heroBlock: {
    alignItems: "center",
    gap: 8,
    paddingBottom: 4,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563EB",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  heroIconText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 32,
  },
  title: {
    color: "#FFD700",
    fontSize: 28,
    fontWeight: "900",
  },
  titleSmall: {
    fontSize: 24,
  },
  subtitle: {
    color: "#FEE2E2",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    paddingHorizontal: 12,
    fontWeight: "600",
  },
  subtitleSmall: {
    fontSize: 13,
    lineHeight: 18,
  },
  footerNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "rgba(15, 23, 42, 0.28)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  footerNoteText: {
    flex: 1,
    color: "#F8FAFC",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
  },
});
