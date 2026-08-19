import Level1SurveyModal from "@/components/Level1SurveyModal";
import { getFeedbackFormUrl } from "@/constants/feedbackForm";
import { useScreenLayout } from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const MICRO_SURVEY_PREVIEW = [
  "Rate Level 1 (1–5 stars)",
  "Would you recommend 3L2W to other England fans?",
  "Anything else? (optional comment)",
  "Email (optional)",
];

export default function FeedbackPage() {
  const insets = useSafeAreaInsets();
  const { isSmallPhone } = useScreenLayout();
  const formUrl = getFeedbackFormUrl();
  const [error, setError] = useState("");
  const [showSurvey, setShowSurvey] = useState(false);

  const handleOpenForm = async () => {
    if (!formUrl) {
      setError("Feedback form URL is not configured yet.");
      return;
    }

    setError("");
    try {
      const supported = await Linking.canOpenURL(formUrl);
      if (!supported) {
        setError("Unable to open the feedback form on this device.");
        return;
      }
      await Linking.openURL(formUrl);
    } catch {
      setError("Could not open the feedback form. Please try again.");
    }
  };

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
            { paddingBottom: Math.max(insets.bottom, 8) + 12 },
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.heroBlock}>
            <Ionicons name="chatbubble-ellipses" size={isSmallPhone ? 52 : 64} color="#FFD700" />
            <Text style={[styles.title, isSmallPhone && styles.titleSmall]}>Give Feedback</Text>
            <Text style={[styles.subtitle, isSmallPhone && styles.subtitleSmall]}>
              Help us improve 3L2W during internal testing. It takes under a minute and stays private.
            </Text>
          </View>

          <View style={[styles.card, isSmallPhone && styles.cardSmall]}>
            <Text style={styles.cardTitle}>Quick in-app feedback</Text>
            {MICRO_SURVEY_PREVIEW.map((question, index) => (
              <View key={question} style={styles.questionRow}>
                <Text style={styles.questionNumber}>{index + 1}.</Text>
                <Text style={styles.questionText}>{question}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.actionPanel, isSmallPhone && styles.actionPanelSmall]}>
            <Pressable
              onPress={() => setShowSurvey(true)}
              style={[styles.primaryButton, isSmallPhone && styles.primaryButtonSmall]}
            >
              <Text style={[styles.primaryButtonText, isSmallPhone && styles.primaryButtonTextSmall]}>
                Give quick feedback
              </Text>
            </Pressable>

            {formUrl ? (
              <Pressable onPress={() => void handleOpenForm()} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Open detailed form instead</Text>
              </Pressable>
            ) : null}

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>
        </ScrollView>
      </LinearGradient>

      <Level1SurveyModal visible={showSurvey} onClose={() => setShowSurvey(false)} />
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
    flexGrow: 1,
    justifyContent: "space-between",
    minHeight: "100%",
    paddingHorizontal: 20,
    gap: 20,
  },
  heroBlock: {
    alignItems: "center",
    paddingTop: 24,
    gap: 10,
  },
  title: {
    color: "#FFD700",
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
  },
  titleSmall: {
    fontSize: 24,
  },
  subtitle: {
    color: "#FEE2E2",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  subtitleSmall: {
    fontSize: 14,
  },
  card: {
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "rgba(255, 215, 0, 0.45)",
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 10,
  },
  cardSmall: {
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  cardTitle: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 2,
  },
  questionRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
  },
  questionNumber: {
    color: "#FFD700",
    fontSize: 14,
    fontWeight: "800",
    width: 18,
  },
  questionText: {
    flex: 1,
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  actionPanel: {
    gap: 10,
    paddingBottom: 8,
  },
  actionPanelSmall: {
    gap: 8,
  },
  primaryButton: {
    backgroundColor: "#FFD700",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#B45309",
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
    color: "#7F1D1D",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  primaryButtonTextSmall: {
    fontSize: 16,
  },
  secondaryButton: {
    paddingVertical: 6,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: 14,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  hintText: {
    color: "rgba(255, 255, 255, 0.75)",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    fontWeight: "600",
  },
  errorText: {
    fontSize: 13,
    color: "#FECACA",
    textAlign: "center",
    fontWeight: "600",
  },
});
