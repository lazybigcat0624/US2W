import { WCDATATYPE } from "@/constants/types";
import { WC_DATA } from "@/constants/wcdata";
import { PLAN_COLORS } from "@/constants/constant";
import { useRouter, useFocusEffect } from "expo-router";
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getSubscriptionTier, getRequiredTierForYear, hasAccess } from "../utils/subscription";
import { useState, useCallback } from "react";

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

const planNames: { [key: string]: string } = {
  'free': 'Free',
  'basic': 'Basic',
  'standard': 'Standard',
  'premium': 'Premium',
};

interface WCGridProps {
  selectedYears?: number[];
  hasActiveSearch?: boolean;
}

export default function WCGrid({ selectedYears = [], hasActiveSearch = false }: WCGridProps) {
  const router = useRouter();
  const [subscriptionTier, setSubscriptionTier] = useState<'free' | 'basic' | 'standard' | 'premium'>('free');

  // Refresh subscription tier when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadSubscription = () => {
        try {
          const tier = getSubscriptionTier();
          setSubscriptionTier(tier);
        } catch (error) {
          console.error('Error loading subscription tier:', error);
          setSubscriptionTier('free');
        }
      };
      loadSubscription();
    }, [])
  );

  const handleWCButtonPress = (year: number) => {
    router.push({
      pathname: '/(tabs)/wc-detail',
      params: { year: year.toString()}
    } as any)
  }

  const getRequiredTierForYear = (year: number): 'free' | 'basic' | 'standard' | 'premium' => {
    if (year === 1966) return 'free';
    if (year >= 1950 && year <= 1982) return 'basic';
    if (year >= 1986 && year <= 2002) return 'standard';
    if (year >= 2006 && year <= 2026) return 'premium';
    return 'premium';
  }

  const renderItem = ({ item }: { item: WCDATATYPE }) => {
    const is1966 = item.year === 1966;
    const requiredTier = getRequiredTierForYear(item.year);
    // Check if user has access to this year
    const userHasAccess = is1966 ? true : hasAccess(subscriptionTier, requiredTier);
    const planColor = PLAN_COLORS[requiredTier];

    return (
      <View style={styles.wcBox}>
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
              borderWidth: 2,
              borderColor: '#FFA500',
            },
          ]}
          onPress={() => handleWCButtonPress(item.year)}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.wcYear,
            is1966 && {
              color: '#000000',
            },
            !is1966 && {
              color: planColor.border,
            }
          ]}>
            {item.year}
          </Text>
          <Text style={[
            styles.wcVenue,
            is1966 && {
              color: '#000000',
            },
            !is1966 && {
              color: planColor.border,
            }
          ]}>
            {item.venue}
          </Text>
          {/* Plan badge - only show if user doesn't have access (locked) */}
          {!userHasAccess && (
            <View style={[
              styles.planBadge,
              {
                backgroundColor: planColor.border,
              }
            ]}>
              <Text style={[
                styles.planBadgeText,
              ]}>
                {is1966 ? '🏆' : planNames[requiredTier]?.charAt(0)}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    )
  }

  // Filter data based on search state:
  // - If there are selected years, show only those
  // - If there's an active search but no matches, show nothing
  // - If there's no active search, show all
  const displayData = selectedYears.length > 0
    ? selectedYears
        .map(year => WC_DATA[year])
        .filter(Boolean) as WCDATATYPE[]
    : hasActiveSearch
    ? [] // Active search with no results - show nothing
    : (Object.values(WC_DATA) as WCDATATYPE[]); // No search - show all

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
  // grid: {
  //   padding: isSmallScreen ? 5 : 8,
  // },
  // row: {
  // justifyContent: 'flex-start',
  // paddingLeft: isSmallScreen ? 5 : 8,
  // },
  wcBox: {
    width: '33.33%',
    aspectRatio: 1,
    padding: isSmallScreen ? 8 : 12,
  },
  wcButton: {
    backgroundColor: '#000000',
    width: '100%',
    height: '100%',
    borderRadius: 6,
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
  wcVenue: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  planBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    transform: [{ translateX: 10 }, { translateY: -10 }],
    borderRadius: 999,
    width: isSmallScreen ? 28 : 32,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  planBadgeText: {
    fontSize: isSmallScreen ? 16 : 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
})