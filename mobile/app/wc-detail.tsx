import { getWCData } from '@/constants/wcData';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;
const isTablet = width >= 768;

export default function WCDetailScreen() {
  const router = useRouter();
  const { year } = useLocalSearchParams<{ year: string }>();
  const [wcData, setWcData] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState<'losses' | 'pivots' | 'wins' | null>(null);
  const [slideAnim] = useState(new Animated.Value(0));
  const subscriptionTier = 'free'; // Default to free tier for now

  useEffect(() => {
    if (year) {
      const data = getWCData(parseInt(year), subscriptionTier);
      setWcData(data);
    }
  }, [year, subscriptionTier]);

  useEffect(() => {
    if (modalVisible) {
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [modalVisible]);

  if (!wcData) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {year} World Cup
          </Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Venue Card */}
          {wcData.venue && (
            <View style={styles.venueCard}>
              <Text style={styles.venueLabel}>📍 Host Nation</Text>
              <Text style={styles.venue}>{wcData.venue}</Text>
            </View>
          )}

          {/* Dates */}
          {wcData.dates && (
            <View style={styles.venueCard}>
              <Text style={styles.venueLabel}>📅 Dates</Text>
              <Text style={styles.venue}>{wcData.dates}</Text>
            </View>
          )}

          {/* Matches */}
          {wcData.matches && wcData.matches.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Matches</Text>
              {wcData.matches.map((match: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <View style={styles.infoDot} />
                  <Text style={styles.listItemText}>{match}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Goals */}
          {wcData.goals && (
            <View style={styles.venueCard}>
              <Text style={styles.venueLabel}>⚽ Goals</Text>
              <Text style={styles.venue}>{wcData.goals}</Text>
            </View>
          )}

          {/* Synopsis */}
          {wcData.synopsis && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Synopsis</Text>
              <Text style={styles.listItemText}>{wcData.synopsis}</Text>
            </View>
          )}

          {/* Clickable Boxes */}
          <View style={styles.boxesContainer}>
            {/* Cyan L Box - Losses */}
            <TouchableOpacity
              style={[styles.infoBox, styles.lossesBox]}
              onPress={() => wcData.losses && wcData.losses.length > 0 && setModalVisible('losses')}
              activeOpacity={0.7}
              disabled={!wcData.losses || wcData.losses.length === 0}
            >
              <Text style={[styles.boxLetter, styles.cyanLetter]}>L</Text>
            </TouchableOpacity>

            {/* Orange J Box - Pivots */}
            <TouchableOpacity
              style={[styles.infoBox, styles.pivotsBox]}
              onPress={() => wcData.pivots && wcData.pivots.length > 0 && setModalVisible('pivots')}
              activeOpacity={0.7}
              disabled={!wcData.pivots || wcData.pivots.length === 0}
            >
              <Text style={[styles.boxLetter, styles.orangeLetter]}>J</Text>
            </TouchableOpacity>

            {/* Yellow W Box - Wins */}
            <TouchableOpacity
              style={[styles.infoBox, styles.winsBox]}
              onPress={() => wcData.wins && wcData.wins.length > 0 && setModalVisible('wins')}
              activeOpacity={0.7}
              disabled={!wcData.wins || wcData.wins.length === 0}
            >
              <Text style={[styles.boxLetter, styles.yellowLetter]}>W</Text>
            </TouchableOpacity>
          </View>

          {/* Performance Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Performance Overview</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>{wcData.wins?.length || 0}</Text>
                <Text style={styles.summaryLabel}>Wins</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>{wcData.losses?.length || 0}</Text>
                <Text style={styles.summaryLabel}>Losses</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>{wcData.pivots?.length || 0}</Text>
                <Text style={styles.summaryLabel}>Pivots</Text>
              </View>
            </View>
          </View>

          {/* 2026 Campaign Path */}
          {year === '2026' && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionIcon}>🗓️</Text>
                <Text style={styles.sectionTitle}>2026 Campaign Path</Text>
              </View>
              <View style={styles.listItem}>
                <View style={styles.infoDot} />
                <Text style={styles.listItemText}>Pre-tournament matches: Uruguay, Japan</Text>
              </View>
              <View style={styles.listItem}>
                <View style={styles.infoDot} />
                <Text style={styles.listItemText}>Real-time updates will appear here during the tournament</Text>
              </View>
            </View>
          )}

          {/* Tactical Options */}
          {wcData.tacticalOptions && wcData.tacticalOptions.length > 0 && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionIcon}>⚙️</Text>
                <Text style={styles.sectionTitle}>Strategic Recommendations</Text>
              </View>
              {wcData.tacticalOptions.map((option: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <View style={styles.tacticalDot} />
                  <Text style={styles.listItemText}>{option}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Empty State */}
          {(!wcData.wins || wcData.wins.length === 0) &&
           (!wcData.pivots || wcData.pivots.length === 0) &&
           (!wcData.losses || wcData.losses.length === 0) &&
           (!wcData.tacticalOptions || wcData.tacticalOptions.length === 0) && (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>📊</Text>
              <Text style={styles.emptyText}>Detailed data available with subscription upgrade</Text>
            </View>
          )}
        </ScrollView>

        {/* Losses Modal - Contained within mobile frame */}
        {modalVisible === 'losses' && (
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setModalVisible(null)}
            />
            <Animated.View
              style={[
                styles.modalContent,
                {
                  transform: [
                    {
                      translateY: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [600, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>ENGLAND LOSSES - WC {year}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(null)}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalScrollView} showsVerticalScrollIndicator={false}>
                <Text style={styles.modalSubtitle}>Losses, failures, disappointments, setbacks and controversies</Text>
                {wcData.losses && wcData.losses.map((loss: string, index: number) => (
                  <View key={index} style={styles.listItem}>
                    <View style={styles.lossDot} />
                    <Text style={styles.listItemText}>{loss}</Text>
                  </View>
                ))}
              </ScrollView>
            </Animated.View>
          </View>
        )}

        {/* Pivots Modal - Contained within mobile frame */}
        {modalVisible === 'pivots' && (
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setModalVisible(null)}
            />
            <Animated.View
              style={[
                styles.modalContent,
                {
                  transform: [
                    {
                      translateY: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [600, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>ENGLAND PIVOTS - WC {year}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(null)}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalScrollView} showsVerticalScrollIndicator={false}>
                <Text style={styles.modalSubtitle}>Pivots, shifts, changes, and adaptions in tactics and strategy</Text>
                {wcData.pivots && wcData.pivots.map((pivot: string, index: number) => (
                  <View key={index} style={styles.listItem}>
                    <View style={styles.pivotDot} />
                    <Text style={styles.listItemText}>{pivot}</Text>
                  </View>
                ))}
              </ScrollView>
            </Animated.View>
          </View>
        )}

        {/* Wins Modal - Contained within mobile frame */}
        {modalVisible === 'wins' && (
          <View style={styles.modalContainer}>
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setModalVisible(null)}
            />
            <Animated.View
              style={[
                styles.modalContent,
                {
                  transform: [
                    {
                      translateY: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [600, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>ENGLAND WINS - WC {year}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(null)}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalScrollView} showsVerticalScrollIndicator={false}>
                <Text style={styles.modalSubtitle}>Wins, successes, triumphs and celebrations</Text>
                {wcData.wins && wcData.wins.map((win: string, index: number) => (
                  <View key={index} style={styles.listItem}>
                    <View style={styles.successDot} />
                    <Text style={styles.listItemText}>{win}</Text>
                  </View>
                ))}
              </ScrollView>
            </Animated.View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    backgroundColor: '#DC143C', // Bright red like England flag
    paddingTop: 30,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    zIndex: 5,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    padding: 10,
    zIndex: 10,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: 'bold',
  },
  headerTitle: {
    padding: 10,
    textAlign: 'center',
    fontSize: isSmallScreen ? 18 : isTablet ? 28 : 24,
    fontWeight: 'bold',
    color: '#FFD700',
    flex: 1,
  },
  content: {
    flex: 1,
    padding: isSmallScreen ? 12 : 16,
  },
  venueCard: {
    backgroundColor: '#121A2A',
    borderRadius: 12,
    padding: isSmallScreen ? 16 : 20,
    marginBottom: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  venueLabel: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#69E6D3',
    marginBottom: 6,
    fontWeight: '600',
  },
  venue: {
    fontSize: isSmallScreen ? 20 : isTablet ? 28 : 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  summaryCard: {
    backgroundColor: '#121A2A',
    borderRadius: 12,
    padding: isSmallScreen ? 16 : 20,
    marginBottom: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  summaryTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#69E6D3',
    marginBottom: isSmallScreen ? 12 : 16,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: isSmallScreen ? 28 : isTablet ? 36 : 32,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#1E293B',
  },
  sectionCard: {
    backgroundColor: '#121A2A',
    borderRadius: 12,
    padding: isSmallScreen ? 16 : 20,
    marginBottom: isSmallScreen ? 16 : 20,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: isSmallScreen ? 12 : 16,
  },
  sectionIcon: {
    fontSize: isSmallScreen ? 20 : 24,
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: isSmallScreen ? 18 : isTablet ? 24 : 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: isSmallScreen ? 12 : 14,
  },
  listItemText: {
    flex: 1,
    fontSize: isSmallScreen ? 14 : isTablet ? 18 : 16,
    color: '#FFFFFF',
    lineHeight: isSmallScreen ? 20 : 24,
  },
  successDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginTop: 6,
    marginRight: 12,
  },
  pivotDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#11BFA6',
    marginTop: 6,
    marginRight: 12,
  },
  lossDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginTop: 6,
    marginRight: 12,
  },
  tacticalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#69E6D3',
    marginTop: 6,
    marginRight: 12,
  },
  infoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFD700',
    marginTop: 6,
    marginRight: 12,
  },
  emptyCard: {
    backgroundColor: '#121A2A',
    borderRadius: 12,
    padding: isSmallScreen ? 32 : 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#FFFFFF',
    opacity: 0.6,
    textAlign: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: isSmallScreen ? 16 : 18,
    textAlign: 'center',
    marginTop: 50,
  },
  boxesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: isSmallScreen ? 16 : 20,
    gap: isSmallScreen ? 12 : 16,
  },
  infoBox: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    minHeight: isSmallScreen ? 70 : 80,
  },
  lossesBox: {
    backgroundColor: '#121A2A', // Same blue as UI screen
    borderColor: '#1E293B',
  },
  pivotsBox: {
    backgroundColor: '#121A2A', // Same blue as UI screen
    borderColor: '#1E293B',
  },
  winsBox: {
    backgroundColor: '#121A2A', // Same blue as UI screen
    borderColor: '#1E293B',
  },
  boxLetter: {
    fontSize: isSmallScreen ? 32 : isTablet ? 48 : 40,
    fontWeight: 'bold',
  },
  cyanLetter: {
    color: '#00FFFF', // Cyan
  },
  orangeLetter: {
    color: '#FF8C00', // Orange
  },
  yellowLetter: {
    color: '#FFD700', // Yellow
  },
  modalContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    justifyContent: 'flex-end',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  modalContent: {
    backgroundColor: '#121A2A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: '#1E293B',
    position: 'relative',
    zIndex: 1001,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: isSmallScreen ? 16 : 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  modalTitle: {
    fontSize: isSmallScreen ? 18 : isTablet ? 24 : 20,
    fontWeight: 'bold',
    color: '#FFD700',
    flex: 1,
  },
  modalSubtitle: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#FFFFFF',
    opacity: 0.8,
    marginBottom: isSmallScreen ? 12 : 16,
    fontStyle: 'italic',
  },
  closeButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: isSmallScreen ? 20 : 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  modalScrollView: {
    flex: 1,
    padding: isSmallScreen ? 16 : 20,
  },
});

