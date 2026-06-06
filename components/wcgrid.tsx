import { WCDATATYPE } from "@/constants/types";
import { WC_DATA } from "@/constants/wcdata";
import { PLAN_COLORS } from "@/constants/constant";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getSubscriptionTier, hasAccess } from "../utils/subscription";
import { getDisplayLevel, getOrderedWcYears } from "../utils/wcLevels";
import { useState, useCallback, useMemo } from "react";

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

interface WCBoxItemProps {
  item: WCDATATYPE;
  subscriptionTier: 'free' | 'basic' | 'standard' | 'premium';
  onPress: (year: number) => void;
}

function WCBoxItem({ item, subscriptionTier, onPress }: WCBoxItemProps) {
  const is1966 = item.year === 1966;
  const level = getDisplayLevel(item.year);
  const requiredTier = getRequiredTierForYear(item.year);
  // Check if user has access to this year
  const isLocked = !is1966;
  const planColor = PLAN_COLORS[requiredTier];

  return (
    <View 
      style={[
        styles.wcBox,
        is1966 && styles.wcBox1966
      ]}
    >
      <TouchableOpacity 
        style={[
          styles.wcButton,
          {
            borderColor: planColor.border,
            borderWidth: 2.5,
            backgroundColor: planColor.bg,
            shadowColor: planColor.border,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 2,
          },
          is1966 && {
            backgroundColor: '#FFD700',
            borderWidth: 3,
            borderColor: '#F59E0B',
            shadowColor: '#FCD34D',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.5,
            shadowRadius: 12,
            elevation: 8,
          },
        ]}
        onPress={() => onPress(item.year)}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.wcYear,
          is1966 && styles.wcYear1966,
          !is1966 && {
            color: planColor.border,
          }
        ]}>
          {item.year}
        </Text>
        <Text style={[
          styles.wcVenue,
          is1966 && styles.wcVenue1966,
          !is1966 && {
            color: planColor.border,
          }
        ]}>
          {item.hostNation}
        </Text>
        <Text style={[styles.levelText, is1966 && styles.levelText1966]}>
          Level {level}
        </Text>
        {/* Trophy badge for 1966 - always show */}
        {is1966 && (
          <View style={styles.trophyBadge}>
            <Text style={styles.trophyBadgeText}>🏆</Text>
          </View>
        )}
        {isLocked && (
          <View style={styles.lockBadge}>
            <Ionicons name="lock-closed" size={isSmallScreen ? 12 : 14} color="#FFFFFF" />
          </View>
        )}
        {is1966 && (
          <View style={styles.quizBadge}>
            <Text style={styles.quizBadgeText}>Free · Quiz</Text>
          </View>
        )}
        {isLocked && (
          <View style={styles.comingSoonBadge}>
            <Text style={styles.comingSoonText}>Coming 2026</Text>
          </View>
        )}
        </TouchableOpacity>
      </View>
    );
}

function getRequiredTierForYear(year: number): 'free' | 'basic' | 'standard' | 'premium' {
  if (year === 1966) return 'free';
  if (year >= 1950 && year <= 1982) return 'basic';
  if (year >= 1986 && year <= 2002) return 'standard';
  if (year >= 2006 && year <= 2026) return 'premium';
  return 'premium';
}

interface WCGridProps {
  subscriptionTier?: 'free' | 'basic' | 'standard' | 'premium';
  selectedYears?: number[];
  hasActiveSearch?: boolean;
}

export default function WCGrid({ subscriptionTier: propSubscriptionTier, selectedYears = [], hasActiveSearch = false }: WCGridProps) {
  const router = useRouter();
  const [subscriptionTier, setSubscriptionTier] = useState<'free' | 'basic' | 'standard' | 'premium'>(propSubscriptionTier || 'free');

  // Refresh subscription tier when screen comes into focus or prop changes
  useFocusEffect(
    useCallback(() => {
      const loadSubscription = () => {
        try {
          if (propSubscriptionTier) {
            setSubscriptionTier(propSubscriptionTier);
          } else {
            const tier = getSubscriptionTier();
            setSubscriptionTier(tier);
          }
        } catch (error) {
          console.error('Error loading subscription tier:', error);
          setSubscriptionTier(propSubscriptionTier || 'free');
        }
      };
      loadSubscription();
    }, [propSubscriptionTier])
  );

  const handleWCButtonPress = (year: number) => {
    if (year === 1966) {
      router.push("/quiz/1966" as never);
      return;
    }
    router.push(`/wc/${year}` as never);
  };

  const renderItem = ({ item }: { item: WCDATATYPE }) => {
    return (
      <WCBoxItem
        item={item}
        subscriptionTier={subscriptionTier}
        onPress={handleWCButtonPress}
      />
    );
  }

  // Filter data based on search state:
  // - If there are selected years, show only those
  // - If there's an active search but no matches, show nothing
  // - If there's no active search, show all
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

  const flatListKey = `grid-${selectedYears.length > 0 ? selectedYears.join('-') : 'all'}`;

  return (
    <>
      <FlatList
        key={flatListKey}
        data={displayData}
        renderItem={renderItem}
        keyExtractor={(item) => item.year.toString()}
        numColumns={3}
        showsVerticalScrollIndicator={false}
      />
    </>
  )
}

const styles = StyleSheet.create({
  wcBox: {
    width: '33.33%',
    aspectRatio: 1,
    padding: isSmallScreen ? 8 : 12,
  },
  wcBox1966: {
    zIndex: 20,
    transform: [{ scale: 1.05 }],
  },
  wcButton: {
    backgroundColor: '#000000',
    width: '100%',
    height: '100%',
    borderRadius: 8,
    padding: isSmallScreen ? 4 : 5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  wcYear: {
    fontSize: isSmallScreen ? 16 : 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 2,
  },
  wcYear1966: {
    fontSize: isSmallScreen ? 20 : 24,
    color: '#1C1917',
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  wcVenue: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  wcVenue1966: {
    fontSize: isSmallScreen ? 13 : 15,
    color: '#1C1917',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  levelText: {
    marginTop: 4,
    fontSize: isSmallScreen ? 10 : 11,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  levelText1966: {
    color: '#92400E',
  },
  trophyBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    transform: [{ translateX: 10 }, { translateY: -10 }],
    width: isSmallScreen ? 32 : 36,
    height: isSmallScreen ? 32 : 36,
    borderRadius: 999,
    backgroundColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#FCD34D',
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
    position: 'absolute',
    top: 0,
    right: 0,
    transform: [{ translateX: 8 }, { translateY: -8 }],
    borderRadius: 999,
    width: isSmallScreen ? 24 : 28,
    height: isSmallScreen ? 24 : 28,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  comingSoonBadge: {
    position: 'absolute',
    bottom: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
  },
  comingSoonText: {
    fontSize: isSmallScreen ? 8 : 9,
    fontWeight: '800',
    color: '#E2E8F0',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quizBadge: {
    position: 'absolute',
    bottom: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: '#0F172A',
  },
  quizBadgeText: {
    fontSize: isSmallScreen ? 7 : 8,
    fontWeight: '800',
    color: '#FCD34D',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
})