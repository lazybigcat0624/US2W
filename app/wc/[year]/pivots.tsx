import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { WC_DATA } from '../../../constants/wcdata';
import WcNarrativeList from '@/components/WcNarrativeList';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

export default function PivotsPage() {
  const { year } = useLocalSearchParams();
  const yearNum = year ? parseInt(year.toString()) : null;
  const data = yearNum ? WC_DATA[yearNum] : null;
  const pivotsContent = data?.pivotsContent || [];

  if (!data || pivotsContent.length === 0) {
    return (
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            No pivots content available for {yearNum} World Cup.
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <WcNarrativeList year={yearNum!} variant="pivots" items={pivotsContent} />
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
