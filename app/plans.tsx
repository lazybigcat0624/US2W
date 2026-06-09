import AppScreenHeader from "@/components/AppScreenHeader";
import { useMonetization } from "@/hooks/useMonetization";
import { isNativeMonetizationAvailable } from "@/utils/monetization";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function PlansPage() {
  const router = useRouter();
  const { hasRemovedAds, isLoading, purchaseRemoveAds, restorePurchases } =
    useMonetization();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handlePurchase = async () => {
    setIsProcessing(true);
    setError("");
    setSuccess("");
    try {
      await purchaseRemoveAds();
      setSuccess("Ads removed forever. Thank you!");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Purchase failed. Please try again.";
      setError(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestore = async () => {
    setIsProcessing(true);
    setError("");
    setSuccess("");
    try {
      const restored = await restorePurchases();
      setSuccess(
        restored
          ? "Purchase restored. Ads are removed."
          : "No previous purchase found on this account."
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Restore failed. Please try again.";
      setError(message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <AppScreenHeader
          compact
          title="Remove Ads"
          subtitle=""
          hideLogo
        />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator
        >
          <View style={styles.planCard}>
            <Text style={styles.planName}>Remove Ads Forever</Text>
            <Text style={styles.planPrice}>One-time purchase</Text>
            <Text style={styles.planDescription}>
              Play every level without interstitial ads. The 1966 quiz stays free
              and ad-free for everyone.
            </Text>

            <View style={styles.featuresContainer}>
              <Text style={styles.featureText}>✓ 1966 level — always free & ad-free</Text>
              <Text style={styles.featureText}>✓ Levels 2–21 — free to play</Text>
              <Text style={styles.featureText}>✓ One payment, no subscription</Text>
            </View>

            {hasRemovedAds ? (
              <View style={styles.ownedBadge}>
                <Text style={styles.ownedBadgeText}>Ads removed on this device</Text>
              </View>
            ) : (
              <Pressable
                onPress={handlePurchase}
                disabled={isProcessing || isLoading}
                style={[
                  styles.primaryButton,
                  (isProcessing || isLoading) && styles.buttonDisabled,
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  {isProcessing ? "Processing..." : "Remove Ads Forever"}
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleRestore}
              disabled={isProcessing || isLoading}
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryButtonText}>Restore purchase</Text>
            </Pressable>

            {!isNativeMonetizationAvailable() && (
              <Text style={styles.hintText}>
                Purchases and ads require the installed Android app, not Expo Go.
              </Text>
            )}
          </View>

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          {success ? (
            <View style={styles.successContainer}>
              <Text style={styles.successText}>{success}</Text>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 32,
  },
  planCard: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderColor: "#DC143C",
    gap: 12,
  },
  planName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000000",
  },
  planPrice: {
    fontSize: 18,
    fontWeight: "700",
    color: "#DC143C",
  },
  planDescription: {
    fontSize: 15,
    color: "#374151",
    lineHeight: 22,
  },
  featuresContainer: {
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  featureText: {
    fontSize: 14,
    color: "#374151",
  },
  ownedBadge: {
    backgroundColor: "#DCFCE7",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  ownedBadgeText: {
    color: "#166534",
    fontWeight: "700",
    fontSize: 14,
  },
  primaryButton: {
    backgroundColor: "#DC143C",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#DC143C",
    fontSize: 14,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  hintText: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 4,
  },
  errorContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#DC2626",
    textAlign: "center",
  },
  successContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    borderRadius: 8,
  },
  successText: {
    fontSize: 14,
    color: "#166534",
    textAlign: "center",
  },
});
