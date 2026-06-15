import UnlockLevelScreen from '@/components/UnlockLevelScreen';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function WCUnlockPage() {
  const { year } = useLocalSearchParams();
  const yearNum = year ? parseInt(year.toString(), 10) : null;

  if (yearNum === 1966) {
    return <Redirect href="/quiz/1966" />;
  }

  if (!yearNum) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Content not available</Text>
      </View>
    );
  }

  return <UnlockLevelScreen year={yearNum} />;
}

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#DC143C',
  },
  emptyText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
  },
});
