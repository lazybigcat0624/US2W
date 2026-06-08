import UnlockLevelScreen from '@/components/UnlockLevelScreen';
import WorldCupDetail from '@/components/WorldCupDetail';
import { useSubscription } from '@/hooks/useSubscription';
import { getRequiredTierForYear, hasAccess } from '@/utils/subscription';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function WCDetailPage() {
  const { year } = useLocalSearchParams();
  const yearNum = year ? parseInt(year.toString(), 10) : null;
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

  if (!userHasAccess && yearNum) {
    return <UnlockLevelScreen year={yearNum} />;
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {yearNum ? (
        <WorldCupDetail
          year={yearNum}
          onFixturesPress={scrollToFixtures}
          onFixturesLayout={(y) => setFixturesScrollY(y)}
        />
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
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
