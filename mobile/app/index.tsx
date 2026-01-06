import Scoreboard from '@/components/Scoreboard';
import WCGrid from '@/components/WCGrid';
import { searchWCData } from '@/constants/wcData';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;
const isTablet = width >= 768;

export default function HomeScreen() {
  const router = useRouter();
  const { subscriptionTier } = useSubscription();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [scoreboardStats, setScoreboardStats] = useState({
    losses: 0,
    pivots: 0,
    wins: 0,
  });

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setSelectedYear(null);
      setScoreboardStats({ losses: 0, pivots: 0, wins: 0 });
      return;
    }

    const result = searchWCData(searchQuery, subscriptionTier);
    
    // Check if upgrade is required
    if (result.requiresUpgrade && result.matchedYear) {
      const tierName = result.requiredTier 
        ? result.requiredTier.charAt(0).toUpperCase() + result.requiredTier.slice(1)
        : 'Basic';
      
      Alert.alert(
        'Subscription Required',
        `Access to the ${result.matchedYear} World Cup requires a ${tierName} plan or higher. Would you like to view subscription plans?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => {
              // Clear search results
              setSelectedYear(null);
              setScoreboardStats({ losses: 0, pivots: 0, wins: 0 });
            },
          },
          {
            text: 'View Plans',
            onPress: () => {
              router.push('/subscription');
              // Clear search results
              setSelectedYear(null);
              setScoreboardStats({ losses: 0, pivots: 0, wins: 0 });
            },
          },
        ]
      );
      return;
    }

    setScoreboardStats({
      losses: result.losses,
      pivots: result.pivots,
      wins: result.wins,
    });
    setSelectedYear(result.matchedYear || null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <Text style={styles.title}>3L2W</Text>
          <Text style={styles.subtitle}>Lions to Win</Text>
        </View>

        <View style={styles.viewingSection}>
          <WCGrid subscriptionTier={subscriptionTier} selectedYear={selectedYear} />
        </View>

        <View style={styles.scoreboardSection}>
          <Scoreboard stats={scoreboardStats} selectedYear={selectedYear} />
        </View>

        <View style={styles.searchSection}>
          <TextInput
            style={styles.searchBar}
            placeholder="Search (1950, Brazil, Brazil 1950)"
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.goButton} onPress={handleSearch}>
            <Text style={styles.goButtonText}>GO</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  headerSection: {
    backgroundColor: '#DC143C', // Bright red like England flag
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 30
  },
  title: {
    fontSize: isSmallScreen ? 36 : isTablet ? 56 : 48,
    fontWeight: '700',
    color: '#FFD700',
    letterSpacing: isSmallScreen ? 2 : 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: isSmallScreen ? 14 : isTablet ? 20 : 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: isSmallScreen ? 4 : 6,
    textAlign: 'center',
    opacity: 0.95,
  },
  viewingSection: {
    flex: 1,
    minHeight: isSmallScreen ? 200 : 250,
    backgroundColor: '#FFFFFF', // White like England flag
    padding: isSmallScreen ? 5 : 10,
    overflow: 'hidden',
  },
  scoreboardSection: {
    backgroundColor: '#0047AB', // Cobalt blue
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  searchSection: {
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    padding: 8,
    paddingBottom: 16,
  },
  searchBar: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    height: isSmallScreen ? 40 : 45,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: isSmallScreen ? 14 : 16,
    color: '#000000',
  },
  goButton: {
    backgroundColor: '#39FF14', // Fluoro green
    height: isSmallScreen ? 40 : 45,
    width: isSmallScreen ? 50 : 60,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  goButtonText: {
    color: '#000000',
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: 'bold',
  },
});

