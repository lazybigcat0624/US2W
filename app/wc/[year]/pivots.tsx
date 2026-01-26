import { View, Text, ScrollView, StyleSheet, Dimensions } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { WC_DATA } from "../../../constants/wcdata";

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
      <View style={styles.container}>
        <View style={styles.headerCard}>
          <Text style={styles.headerTitle}>
            ENGLAND PIVOTS / SHIFTS - WC {yearNum}
          </Text>
          <Text style={styles.headerSubtitle}>
            Pivots, shifts, changes, and adaptations in tactics and strategy
          </Text>
        </View>

        <View style={styles.contentList}>
          {pivotsContent.map((item, index) => (
            <View key={index} style={styles.contentCard}>
              <Text style={styles.contentText}>● {item}</Text>
            </View>
          ))}
        </View>
      </View>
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
  container: {
    gap: 16,
  },
  headerCard: {
    backgroundColor: '#FFFBEB',
    borderLeftWidth: 4,
    borderLeftColor: '#D97706',
    padding: isSmallScreen ? 16 : 20,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#B45309',
    fontWeight: '600',
  },
  contentList: {
    gap: 12,
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: isSmallScreen ? 16 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#FB923C',
  },
  contentText: {
    fontSize: isSmallScreen ? 14 : 16,
    lineHeight: isSmallScreen ? 22 : 24,
    color: '#1F2937',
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
