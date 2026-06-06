import { useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { getRequiredTierForYear, hasAccess } from '../../../utils/subscription';
import { useSubscription } from '@/hooks/useSubscription';
import WorldCupDetail from '@/components/WorldCupDetail';
import UnlockDetail from '@/components/UnlockDetail';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

export default function WCDetailPage() {
  const { year } = useLocalSearchParams();
  const yearNum = year ? parseInt(year.toString()) : null;
  const { subscriptionTier } = useSubscription();
  const requiredTier = yearNum ? getRequiredTierForYear(yearNum) : 'free';
  const userHasAccess = yearNum === 1966 ? true : (yearNum ? hasAccess(subscriptionTier, requiredTier) : false);

  const scrollRef = useRef<ScrollView>(null);
  const [fixturesScrollY, setFixturesScrollY] = useState(0);

  const scrollToFixtures = () => {
    if (fixturesScrollY > 0) {
      scrollRef.current?.scrollTo({ y: fixturesScrollY, animated: true });
    }
  };

  if (yearNum === 1966) {
    return <Redirect href="/quiz/1966" />;
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {userHasAccess && yearNum ? (
        <WorldCupDetail
          year={yearNum}
          onFixturesPress={scrollToFixtures}
          onFixturesLayout={(y) => setFixturesScrollY(y)}
        />
      ) : yearNum ? (
        <UnlockDetail year={yearNum} tier={requiredTier} />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Content not available</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: isSmallScreen ? 16 : 20,
    paddingTop: isSmallScreen ? 16 : 20,
    paddingBottom: isSmallScreen ? 40 : 40,
    gap: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 16,
    textAlign: 'center',
  },
});
