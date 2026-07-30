import { useMonetization } from "@/hooks/useMonetization";
import { BILLING_NOT_LIVE_MESSAGE, formatBillingError } from "@/utils/billing";
import {
  computePortraitHeroSize,
  useMeasuredLayout,
  useScreenLayout,
} from "@/utils/responsive";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const REMOVE_ADS_HERO = require("@/assets/images/remove-ads/1966-england.png");

export default function PlansPage() {
  const insets = useSafeAreaInsets();
  const { isSmallPhone, isVeryShortPhone } = useScreenLayout();
  const { width: contentWidth, height: contentHeight, onLayout, isReady } =
    useMeasuredLayout();
  const { hasRemovedAds, isLoading, isBillingProductAvailable, removeAdsPrice, purchaseRemoveAds, restorePurchases } =
    useMonetization();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  const heroSize = useMemo(() => {
    if (!isReady) {
      return { width: isVeryShortPhone ? 220 : 240, height: isVeryShortPhone ? 293 : 320 };
    }
    const actionPanelReserve = isVeryShortPhone ? 118 : isSmallPhone ? 128 : 140;
    return computePortraitHeroSize({
      width: contentWidth,
      availableHeight: contentHeight,
      isSmallPhone,
      isVeryShortPhone,
      reservedBottom: actionPanelReserve,
      verticalGap: isSmallPhone ? 8 : 12,
      verticalPadding: isSmallPhone ? 8 : 12,
      maxWidthCap: isVeryShortPhone ? 250 : 360,
    });
  }, [contentWidth, contentHeight, isReady, isSmallPhone, isVeryShortPhone]);

  const handlePurchase = async () => {
    if (isBillingProductAvailable !== true) {
      setError(BILLING_NOT_LIVE_MESSAGE);
      return;
    }

    setIsProcessing(true);
    setError("");
    try {
      const purchased = await purchaseRemoveAds();
      if (!purchased) {
        return;
      }
    } catch (err: unknown) {
      const message = formatBillingError(err);
      if (message) {
        setError(message);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestore = async () => {
    setIsProcessing(true);
    setError("");
    try {
      await restorePurchases();
    } catch (err: unknown) {
      const message = formatBillingError(err);
      if (message) {
        setError(message);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const purchaseDisabled = isProcessing || isLoading || isBillingProductAvailable !== true;
  const purchaseLabel =
    isProcessing
      ? "Processing..."
      : removeAdsPrice
        ? `Remove ads forever · ${removeAdsPrice}`
        : "Remove ads forever";

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <LinearGradient
        colors={["#7F1D1D", "#DC143C", "#991B1B"]}
        locations={[0, 0.45, 1]}
        style={[styles.background, { paddingTop: insets.top + (isSmallPhone ? 4 : 8) }]}
        onLayout={onLayout}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 8) + 4 },
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroFrame}>
            <View
              style={[
                styles.heroBorder,
                { width: heroSize.width, height: heroSize.height, opacity: isReady ? 1 : 0 },
              ]}
            >
              <Image
                source={REMOVE_ADS_HERO}
                style={styles.heroImage}
                contentFit="contain"
                accessibilityLabel="1966 England World Cup victory illustration"
              />
            </View>
          </View>

          <View style={[styles.actionPanel, isSmallPhone && styles.actionPanelSmall]}>
            {hasRemovedAds ? (
              <View style={styles.ownedBadge}>
                <Text style={styles.ownedBadgeText}>No ads — enjoy the game!</Text>
              </View>
            ) : (
              <>
                <Text style={[styles.benefitText, isSmallPhone && styles.benefitTextSmall]}>
                  Enjoy uninterrupted gameplay — one-time purchase, no subscriptions.
                </Text>
                {isBillingProductAvailable === false ? (
                  <Text style={styles.billingUnavailableText}>{BILLING_NOT_LIVE_MESSAGE}</Text>
                ) : null}
                <Pressable
                  onPress={handlePurchase}
                  disabled={purchaseDisabled}
                  style={[
                    styles.primaryButton,
                    isSmallPhone && styles.primaryButtonSmall,
                    purchaseDisabled && styles.buttonDisabled,
                  ]}
                >
                  <Text style={[styles.primaryButtonText, isSmallPhone && styles.primaryButtonTextSmall]}>
                    {purchaseLabel}
                  </Text>
                </Pressable>
              </>
            )}

            <Pressable
              onPress={handleRestore}
              disabled={isProcessing || isLoading}
              style={styles.restoreButton}
            >
              <Text style={styles.restoreButtonText}>Restore purchase</Text>
            </Pressable>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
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
    flexGrow: 1,
    justifyContent: "space-between",
    minHeight: "100%",
  },
  heroFrame: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    minHeight: 140,
  },
  heroBorder: {
    borderRadius: 16,
    borderWidth: 4,
    borderColor: "#1E3A8A",
    backgroundColor: "#1E3A8A",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  actionPanel: {
    paddingHorizontal: 24,
    paddingTop: 10,
    gap: 8,
    alignItems: "stretch",
    flexShrink: 0,
  },
  actionPanelSmall: {
    paddingHorizontal: 18,
    paddingTop: 6,
    gap: 6,
  },
  ownedBadge: {
    backgroundColor: "rgba(220, 252, 231, 0.95)",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#86EFAC",
  },
  ownedBadgeText: {
    color: "#166534",
    fontWeight: "800",
    fontSize: 16,
  },
  benefitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 4,
  },
  benefitTextSmall: {
    fontSize: 13,
    lineHeight: 18,
  },
  billingUnavailableText: {
    color: "#FECACA",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 18,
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
    letterSpacing: 0.4,
  },
  primaryButtonTextSmall: {
    fontSize: 16,
  },
  restoreButton: {
    paddingVertical: 2,
    alignItems: "center",
  },
  restoreButtonText: {
    color: "rgba(255, 255, 255, 0.75)",
    fontSize: 13,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  errorText: {
    fontSize: 13,
    color: "#FECACA",
    textAlign: "center",
    fontWeight: "600",
  },
});
