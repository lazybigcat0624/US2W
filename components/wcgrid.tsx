import { WCDATATYPE } from "@/constants/types";
import { WC_DATA } from "@/constants/wcdata";
import { useMonetization } from "@/hooks/useMonetization";
import { showInterstitialAd } from "@/utils/ads";
import { shouldShowAdsForYear } from "@/utils/monetization";
import { getDisplayLevel, getOrderedWcYears } from "@/utils/wcLevels";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { width } = Dimensions.get("window");
const isSmallScreen = width <= 375;

interface WCBoxItemProps {
  item: WCDATATYPE;
  hasRemovedAds: boolean;
  onPress: (year: number) => void;
}

function WCBoxItem({ item, hasRemovedAds, onPress }: WCBoxItemProps) {
  const is1966 = item.year === 1966;
  const level = getDisplayLevel(item.year);
  const showAds = shouldShowAdsForYear(item.year, hasRemovedAds);

  return (
    <View style={[styles.wcBox, is1966 && styles.wcBox1966]}>
      <TouchableOpacity
        style={[
          styles.wcButton,
          !is1966 && styles.wcButtonLocked,
          is1966 && styles.wcButton1966,
        ]}
        onPress={() => onPress(item.year)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.wcYear,
            is1966 && styles.wcYear1966,
            !is1966 && styles.wcYearLocked,
          ]}
        >
          {item.year}
        </Text>
        <Text
          style={[
            styles.wcVenue,
            is1966 && styles.wcVenue1966,
            !is1966 && styles.wcVenueLocked,
          ]}
        >
          {item.hostNation}
        </Text>
        <Text
          style={[
            styles.levelText,
            is1966 && styles.levelText1966,
            !is1966 && styles.levelTextLocked,
          ]}
        >
          LEVEL {level}
        </Text>
        {is1966 && (
          <View style={styles.trophyBadge}>
            <Text style={styles.trophyBadgeText}>🏆</Text>
          </View>
        )}
        {!is1966 && showAds && (
          <View style={styles.lockBadge}>
            <Ionicons name="play-circle" size={isSmallScreen ? 12 : 14} color="#FFFFFF" />
          </View>
        )}
        {is1966 && (
          <View style={styles.quizBadge}>
            <Text style={styles.quizBadgeText}>FREE • AD-FREE</Text>
          </View>
        )}
        {!is1966 && (
          <View style={styles.comingSoonBadge}>
            <Text style={styles.comingSoonText}>
              {showAds ? "FREE • ADS" : "FREE • NO ADS"}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

interface WCGridProps {
  selectedYears?: number[];
  hasActiveSearch?: boolean;
}

export default function WCGrid({
  selectedYears = [],
  hasActiveSearch = false,
}: WCGridProps) {
  const router = useRouter();
  const { hasRemovedAds } = useMonetization();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleWCButtonPress = useCallback(
    async (year: number) => {
      if (isNavigating) return;
      setIsNavigating(true);
      try {
        if (year === 1966) {
          router.push("/quiz/1966" as never);
          return;
        }
        if (shouldShowAdsForYear(year, hasRemovedAds)) {
          await showInterstitialAd();
        }
        router.push(`/wc/${year}` as never);
      } finally {
        setIsNavigating(false);
      }
    },
    [hasRemovedAds, isNavigating, router]
  );

  const renderItem = ({ item }: { item: WCDATATYPE }) => (
    <WCBoxItem item={item} hasRemovedAds={hasRemovedAds} onPress={handleWCButtonPress} />
  );

  const orderedYears = useMemo(() => getOrderedWcYears(), []);

  const displayData = useMemo(() => {
    const toItems = (years: number[]) =>
      years.map((year) => WC_DATA[year]).filter(Boolean) as WCDATATYPE[];

    if (selectedYears.length > 0) {
      const order = new Map(orderedYears.map((y, i) => [y, i]));
      return toItems(selectedYears).sort(
        (a, b) => (order.get(a.year) ?? 0) - (order.get(b.year) ?? 0)
      );
    }
    if (hasActiveSearch) return [];
    return toItems(orderedYears);
  }, [selectedYears, hasActiveSearch, orderedYears]);

  const flatListKey = `grid-${selectedYears.length > 0 ? selectedYears.join("-") : "all"}`;

  return (
    <FlatList
      key={flatListKey}
      data={displayData}
      renderItem={renderItem}
      keyExtractor={(item) => item.year.toString()}
      numColumns={3}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  wcBox: {
    width: "33.33%",
    aspectRatio: 1,
    padding: isSmallScreen ? 8 : 12,
  },
  wcBox1966: {
    zIndex: 20,
    transform: [{ scale: 1.05 }],
  },
  wcButton: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
    padding: isSmallScreen ? 4 : 5,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  wcButtonLocked: {
    backgroundColor: "#BFDBFE",
    borderWidth: 2.5,
    borderColor: "#3B82F6",
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  wcButton1966: {
    backgroundColor: "#FFD700",
    borderWidth: 3,
    borderColor: "#F59E0B",
    shadowColor: "#FCD34D",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  wcYear: {
    fontSize: isSmallScreen ? 16 : 20,
    color: "#FFFFFF",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 2,
  },
  wcYear1966: {
    fontSize: isSmallScreen ? 20 : 24,
    color: "#1C1917",
    fontWeight: "800",
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  wcYearLocked: {
    color: "#1D4ED8",
    fontWeight: "800",
  },
  wcVenue: {
    fontSize: isSmallScreen ? 12 : 14,
    color: "#FFFFFF",
    textAlign: "center",
  },
  wcVenue1966: {
    fontSize: isSmallScreen ? 13 : 15,
    color: "#1C1917",
    fontWeight: "600",
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  wcVenueLocked: {
    color: "#2563EB",
    fontWeight: "600",
  },
  levelText: {
    marginTop: 4,
    fontSize: isSmallScreen ? 10 : 11,
    fontWeight: "700",
    color: "#475569",
    textTransform: "uppercase",
  },
  levelText1966: {
    color: "#92400E",
  },
  levelTextLocked: {
    color: "#64748B",
  },
  trophyBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    transform: [{ translateX: 10 }, { translateY: -10 }],
    width: isSmallScreen ? 32 : 36,
    height: isSmallScreen ? 32 : 36,
    borderRadius: 999,
    backgroundColor: "#F59E0B",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#FCD34D",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 30,
  },
  trophyBadgeText: {
    fontSize: isSmallScreen ? 18 : 20,
  },
  lockBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    transform: [{ translateX: 8 }, { translateY: -8 }],
    borderRadius: 999,
    width: isSmallScreen ? 24 : 28,
    height: isSmallScreen ? 24 : 28,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  comingSoonBadge: {
    position: "absolute",
    bottom: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "#334155",
  },
  comingSoonText: {
    fontSize: isSmallScreen ? 7 : 8,
    fontWeight: "800",
    color: "#F8FAFC",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  quizBadge: {
    position: "absolute",
    bottom: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "#0F172A",
  },
  quizBadgeText: {
    fontSize: isSmallScreen ? 7 : 8,
    fontWeight: "800",
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
});
