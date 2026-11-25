import { SurveyRecommend, saveLevel1Survey } from "@/utils/survey";
import { requestPlayReview } from "@/utils/review";
import { useScreenLayout } from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Level1SurveyModalProps = {
  visible: boolean;
  onClose: () => void;
};

const RECOMMEND_OPTIONS: { id: SurveyRecommend; label: string }[] = [
  { id: "yes", label: "Yes" },
  { id: "maybe", label: "Maybe" },
  { id: "no", label: "No" },
];

export default function Level1SurveyModal({ visible, onClose }: Level1SurveyModalProps) {
  const { isSmallPhone } = useScreenLayout();
  const [rating, setRating] = useState(0);
  const [recommend, setRecommend] = useState<SurveyRecommend | null>(null);
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const canSubmit = rating > 0 && !submitting;

  const isValidEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSubmit = async () => {
    if (!canSubmit) return;

    const trimmedEmail = email.trim();
    if (trimmedEmail && !isValidEmail(trimmedEmail)) {
      setEmailError("Enter a valid email, or leave it blank.");
      return;
    }

    setEmailError("");
    setSubmitting(true);
    setSubmitMessage("");
    try {
      const { googleFormSynced, googleFormError } = await saveLevel1Survey({
        rating,
        recommend,
        comment,
        email: trimmedEmail,
      });
      if (!googleFormSynced) {
        if (googleFormError === "rejected") {
          setSubmitMessage(
            "Saved on device, but Google Forms rejected the response. In Form Settings, turn off Collect email addresses (use a Short answer Email question instead).",
          );
        } else if (googleFormError === "not_configured") {
          setSubmitMessage(
            "Saved on device, but Google Forms is not configured yet.",
          );
        } else {
          setSubmitMessage("Saved on device, but couldn't reach Google Forms. Try again later.");
        }
        return;
      }
      // Only invite a Play Store review after a genuinely positive rating.
      if (rating >= 4) {
        await requestPlayReview();
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={[styles.card, isSmallPhone && styles.cardSmall]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
          >
            <Pressable
              onPress={onClose}
              hitSlop={12}
              style={styles.closeButton}
              accessibilityLabel="Close survey"
            >
              <Ionicons name="close" size={22} color="#94A3B8" />
            </Pressable>

            <Text style={styles.title}>Nice work — Level 1 complete!</Text>
            <Text style={styles.subtitle}>
              A few quick questions help us make 3L2W better.
            </Text>

            <Text style={styles.question}>How would you rate Level 1?</Text>
            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((value) => (
                <Pressable
                  key={value}
                  onPress={() => setRating(value)}
                  hitSlop={6}
                  accessibilityLabel={`${value} star${value > 1 ? "s" : ""}`}
                  accessibilityState={{ selected: rating >= value }}
                >
                  <Ionicons
                    name={rating >= value ? "star" : "star-outline"}
                    size={isSmallPhone ? 34 : 38}
                    color={rating >= value ? "#F59E0B" : "#CBD5E1"}
                  />
                </Pressable>
              ))}
            </View>

            <Text style={styles.question}>
              Would you recommend 3L2W to other England fans?
            </Text>
            <View style={styles.recommendRow}>
              {RECOMMEND_OPTIONS.map((option) => {
                const selected = recommend === option.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setRecommend(option.id)}
                    style={[styles.recommendChip, selected && styles.recommendChipSelected]}
                    accessibilityState={{ selected }}
                  >
                    <Text
                      style={[
                        styles.recommendChipText,
                        selected && styles.recommendChipTextSelected,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.question}>Anything else? (optional)</Text>
            <TextInput
              style={styles.commentInput}
              value={comment}
              onChangeText={setComment}
              placeholder="Tell us what you liked or what to improve…"
              placeholderTextColor="#94A3B8"
              multiline
              maxLength={500}
              textAlignVertical="top"
            />

            <Text style={styles.question}>Email (optional)</Text>
            <TextInput
              style={[styles.emailInput, emailError ? styles.emailInputError : null]}
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (emailError) setEmailError("");
              }}
              placeholder="you@example.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              maxLength={120}
            />
            {emailError ? <Text style={styles.emailErrorText}>{emailError}</Text> : null}

            <Text style={styles.usageNote}>
              Your play stats (days played, quizzes completed) are sent with your feedback.
            </Text>

            <Pressable
              onPress={() => void handleSubmit()}
              disabled={!canSubmit}
              style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
            >
              <Text style={styles.submitButtonText}>
                {submitting ? "Sending…" : "Submit feedback"}
              </Text>
            </Pressable>

            {submitMessage ? (
              <Text style={styles.submitMessage}>{submitMessage}</Text>
            ) : null}

            <Pressable onPress={onClose} hitSlop={8} style={styles.skipButton}>
              <Text style={styles.skipButtonText}>Maybe later</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#FBBF24",
  },
  cardSmall: {
    borderRadius: 14,
  },
  scrollContent: {
    padding: 20,
    gap: 10,
  },
  closeButton: {
    position: "absolute",
    top: 8,
    right: 8,
    padding: 6,
    zIndex: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    textAlign: "center",
    marginTop: 6,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 4,
  },
  question: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1E293B",
    marginTop: 8,
  },
  starRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 4,
  },
  recommendRow: {
    flexDirection: "row",
    gap: 8,
  },
  recommendChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
  },
  recommendChipSelected: {
    borderColor: "#1D4ED8",
    backgroundColor: "#DBEAFE",
  },
  recommendChipText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#475569",
  },
  recommendChipTextSelected: {
    color: "#1D4ED8",
  },
  commentInput: {
    minHeight: 80,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: "#0F172A",
    backgroundColor: "#F8FAFC",
  },
  emailInput: {
    borderWidth: 2,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
    backgroundColor: "#F8FAFC",
  },
  emailInputError: {
    borderColor: "#F87171",
  },
  emailErrorText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#B91C1C",
    marginTop: -4,
  },
  submitButton: {
    marginTop: 12,
    backgroundColor: "#1D4ED8",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  usageNote: {
    marginTop: 4,
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 15,
  },
  submitMessage: {
    fontSize: 13,
    fontWeight: "600",
    color: "#B45309",
    textAlign: "center",
    lineHeight: 18,
  },
  skipButton: {
    alignItems: "center",
    paddingVertical: 8,
  },
  skipButtonText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "700",
  },
});
