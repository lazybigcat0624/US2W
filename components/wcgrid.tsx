import { AUTHORED_QUIZ_YEARS } from "@/constants/quizzes";
import { WCDATATYPE } from "@/constants/types";
import { WC_DATA } from "@/constants/wcdata";
import { getMainLevelScores, MainLevelScores } from "@/utils/quizProgress";
import { getDisplayLevel, getOrderedWcYears } from "@/utils/wcLevels";
import { useScreenLayout } from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

function isPlayableYear(year: number): boolean {
  return AUTHORED_QUIZ_YEARS.has(year);
}

/** Closed-test home tile subtitles (host / DNQ). */
function getTileSubtitle(year: number, hostNation: string): string {
  if (year === 1974 || year === 1978 || year === 1994) {
    return "Did not qualify";
  }
  return hostNation;
}

interface WCBoxItemProps {
  item: WCDATATYPE;
  isSmallPhone: boolean;
  levelScore: number | null;
  onPress: (year: number) => void;
}

function WCBoxItem({ item, isSmallPhone, levelScore, onPress }: WCBoxItemProps) {
  const playable = isPlayableYear(item.year);
  const is1966 = item.year === 1966;
  const level = getDisplayLevel(item.year);
  const completed = playable && levelScore !== null;
  const scoreLabel =
    completed && levelScore !== null ? `${levelScore.toLocaleString()} PTS` : null;
  const tileSubtitle = getTileSubtitle(item.year, item.hostNation);

  return (
    <View style={[styles.wcBox, isSmallPhone && styles.wcBoxSmall, playable && styles.wcBox1966, playable && isSmallPhone && styles.wcBox1966Small]}>
      <TouchableOpacity
        style={[
          styles.wcButton,
          !playable && styles.wcButtonLocked,
          playable && styles.wcButton1966,
        ]}
        onPress={() => onPress(item.year)}
        disabled={!playable}
        activeOpacity={playable ? 0.7 : 1}
        accessibilityState={{ disabled: !playable }}
        accessibilityLabel={
          !playable
            ? `Level ${level} · ${item.year} · ${tileSubtitle} · coming soon`
            : completed
              ? `Level ${level} · ${item.year} · ${levelScore?.toLocaleString()} points`
              : `Level ${level} · ${item.year} · play quiz`
        }
      >
        <Text
          style={[
            styles.wcYear,
            isSmallPhone && styles.wcYearSmall,
            playable && styles.wcYear1966,
            playable && isSmallPhone && styles.wcYear1966Small,
            !playable && styles.wcYearLocked,
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          {item.year}
        </Text>
        <Text
          style={[
            styles.wcVenue,
            isSmallPhone && styles.wcVenueSmall,
            playable && styles.wcVenue1966,
            playable && isSmallPhone && styles.wcVenue1966Small,
            !playable && styles.wcVenueLocked,
            (item.year === 1974 || item.year === 1978 || item.year === 1994) &&
              styles.wcVenueDidNotQualify,
            (item.year === 1974 || item.year === 1978 || item.year === 1994) &&
              isSmallPhone &&
              styles.wcVenueDidNotQualifySmall,
          ]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {tileSubtitle}
        </Text>
        <Text
          style={[
            styles.levelText,
            isSmallPhone && styles.levelTextSmall,
            playable && styles.levelText1966,
            !playable && styles.levelTextLocked,
          ]}
          numberOfLines={1}
        >
          LEVEL {level}
        </Text>
        {is1966 && (
          <View style={[styles.trophyBadge, isSmallPhone && styles.trophyBadgeSmall]}>
            <Text style={[styles.trophyBadgeText, isSmallPhone && styles.trophyBadgeTextSmall]}>
              🏆
            </Text>
          </View>
        )}
        {!playable && (
          <View style={[styles.lockBadge, isSmallPhone && styles.lockBadgeSmall]}>
            <Ionicons name="lock-closed" size={isSmallPhone ? 11 : 14} color="#FFFFFF" />
          </View>
        )}
        {completed && scoreLabel ? (
          <View
            style={[
              styles.scoreBadge,
              isSmallPhone && styles.scoreBadgeSmall,
            ]}
          >
            <Text
              style={[styles.scoreBadgeText, isSmallPhone && styles.badgeTextSmall]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {scoreLabel}
            </Text>
          </View>
        ) : playable ? (
          <View style={[styles.quizBadge, isSmallPhone && styles.quizBadgeSmall]}>
            <Text style={[styles.quizBadgeText, isSmallPhone && styles.badgeTextSmall]}>
              PLAY QUIZ
            </Text>
          </View>
        ) : (
          <View style={[styles.comingSoonBadge, isSmallPhone && styles.comingSoonBadgeSmall]}>
            <Text style={[styles.comingSoonText, isSmallPhone && styles.badgeTextSmall]}>
              COMING SOON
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
  const { isSmallPhone } = useScreenLayout();
  const [levelScores, setLevelScores] = useState<MainLevelScores>({});

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void getMainLevelScores().then((scores) => {
        if (!cancelled) setLevelScores(scores);
      });
      return () => {
        cancelled = true;
      };
    }, []),
  );

  // Authored quizzes (1966, 1950, …) are playable; other years stay locked.
  const handleWCButtonPress = useCallback(
    (year: number) => {
      if (!isPlayableYear(year)) return;
      router.push(`/quiz/${year}` as never);
    },
    [router]
  );

  const renderItem = ({ item }: { item: WCDATATYPE }) => {
    const saved = levelScores[String(item.year)];
    return (
      <WCBoxItem
        item={item}
        isSmallPhone={isSmallPhone}
        levelScore={saved ? saved.score : null}
        onPress={handleWCButtonPress}
      />
    );
  };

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

  const showComingSoonBanner = selectedYears.length === 0 && !hasActiveSearch;

  return (
    <FlatList
      key={flatListKey}
      data={displayData}
      renderItem={renderItem}
      keyExtractor={(item) => item.year.toString()}
      numColumns={3}
      showsVerticalScrollIndicator={false}
      style={styles.list}
      contentContainerStyle={isSmallPhone ? styles.listContentSmall : styles.listContent}
      ListHeaderComponent={
        showComingSoonBanner ? (
          <View style={[styles.comingSoonBanner, isSmallPhone && styles.comingSoonBannerSmall]}>
            <Ionicons name="time-outline" size={isSmallPhone ? 14 : 16} color="#1D4ED8" />
            <Text style={[styles.comingSoonBannerText, isSmallPhone && styles.comingSoonBannerTextSmall]}>
              19 levels from 1950 to 2022 ready to play. Level 1 is ad-free. 2026 coming soon.
            </Text>
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  // Top padding keeps the 1966 tile's trophy badge (which sticks out above the
  // tile) from being clipped against the Daily Challenge card.
  listContent: {
    paddingTop: 4,
    paddingBottom: 8,
  },
  listContentSmall: {
    paddingTop: 4,
    paddingBottom: 4,
  },
  comingSoonBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  comingSoonBannerSmall: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 6,
  },
  comingSoonBannerText: {
    flexShrink: 1,
    color: "#1D4ED8",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  comingSoonBannerTextSmall: {
    fontSize: 11,
  },
  wcBox: {
    width: "33.33%",
    aspectRatio: 1,
    padding: 12,
  },
  wcBoxSmall: {
    padding: 6,
  },
  wcBox1966: {
    zIndex: 20,
    transform: [{ scale: 1.05 }],
  },
  wcBox1966Small: {
    transform: [{ scale: 1.02 }],
  },
  wcButton: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
    padding: 5,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  wcButtonLocked: {
    backgroundColor: "#E2E8F0",
    borderWidth: 2,
    borderColor: "#CBD5E1",
    opacity: 0.92,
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
    fontSize: 20,
    color: "#FFFFFF",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 2,
  },
  wcYearSmall: {
    fontSize: 16,
  },
  wcYear1966: {
    fontSize: 24,
    color: "#1C1917",
    fontWeight: "800",
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  wcYear1966Small: {
    fontSize: 19,
  },
  wcYearLocked: {
    color: "#64748B",
    fontWeight: "800",
  },
  wcVenue: {
    fontSize: 14,
    color: "#FFFFFF",
    textAlign: "center",
  },
  wcVenueSmall: {
    fontSize: 11,
  },
  wcVenue1966: {
    fontSize: 15,
    color: "#1C1917",
    fontWeight: "600",
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  wcVenue1966Small: {
    fontSize: 12,
  },
  wcVenueLocked: {
    color: "#94A3B8",
    fontWeight: "600",
  },
  wcVenueDidNotQualify: {
    fontSize: 12,
    lineHeight: 14,
    textAlign: "center",
  },
  wcVenueDidNotQualifySmall: {
    fontSize: 10,
    lineHeight: 12,
  },
  levelText: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
    textTransform: "uppercase",
  },
  levelTextSmall: {
    marginTop: 2,
    fontSize: 9,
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
    width: 36,
    height: 36,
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
  trophyBadgeSmall: {
    width: 28,
    height: 28,
    transform: [{ translateX: 6 }, { translateY: -6 }],
    borderWidth: 2,
  },
  trophyBadgeText: {
    fontSize: 20,
  },
  trophyBadgeTextSmall: {
    fontSize: 15,
  },
  lockBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    transform: [{ translateX: 8 }, { translateY: -8 }],
    borderRadius: 999,
    width: 28,
    height: 28,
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
  lockBadgeSmall: {
    width: 22,
    height: 22,
    transform: [{ translateX: 4 }, { translateY: -4 }],
  },
  comingSoonBadge: {
    position: "absolute",
    bottom: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "#334155",
  },
  comingSoonBadgeSmall: {
    bottom: 2,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  comingSoonText: {
    fontSize: 8,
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
  quizBadgeSmall: {
    bottom: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  quizBadgeText: {
    fontSize: 8,
    fontWeight: "800",
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  scoreBadge: {
    position: "absolute",
    bottom: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "#14532D",
    maxWidth: "92%",
  },
  scoreBadgeSmall: {
    bottom: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  scoreBadgeText: {
    fontSize: 8,
    fontWeight: "800",
    color: "#FFFFFF",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    textAlign: "center",
  },
  badgeTextSmall: {
    fontSize: 6,
    letterSpacing: 0.2,
  },
});
