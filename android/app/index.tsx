import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import WCGrid from '@/components/wcgrid';
import Scoreboard from '@/components/scoreboard';
import { WCDATASEARCHTYPE } from '@/constants/types';
import WC_DATA from '@/constants/wcdata';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [scoreboardStats, setScoreboardStats] = useState({
    losses: 0,
    pivots: 0,
    wins: 0,
  });

  const searchWCData = (query: string): WCDATASEARCHTYPE => {
    const lowerQuery = query.toLowerCase().trim();
    
    if (!lowerQuery) {
      return {
        losses: 0,
        pivots: 0,
        wins: 0,
        matchedYears: [],
      };
    }

    const matchedYears: number[] = [];
    let totalLosses = 0;
    let totalPivots = 0;
    let totalWins = 0;

    // Extract any digits from query (for partial year matches like "198" matching 1982, 1986)
    const digitMatch = query.match(/\d+/);
    const hasDigits = digitMatch !== null;
    const digitString = digitMatch ? digitMatch[0] : '';
    
    // Extract venue text (query without digits)
    const venueText = lowerQuery.replace(/\d+/g, '').trim();

    // If query contains digits, search for years containing those digits
    if (hasDigits) {
      for (const year of Object.keys(WC_DATA).map(Number)) {
        const yearString = year.toString();
        // Check if year contains the digit string (e.g., "198" matches 1982, 1986)
        if (yearString.includes(digitString)) {
          const matchedData = WC_DATA[year];
          
          // If there's also venue text, verify it matches
          if (venueText) {
            const venueLower = matchedData.venue.toLowerCase();
            if (venueLower.includes(venueText)) {
              // Both year and venue match
              if (!matchedYears.includes(year)) {
                matchedYears.push(year);
                totalLosses += matchedData.losses.length;
                totalPivots += matchedData.pivots.length;
                totalWins += matchedData.wins.length;
              }
            }
          } else {
            // Only year digits provided, add match
            if (!matchedYears.includes(year)) {
              matchedYears.push(year);
              totalLosses += matchedData.losses.length;
              totalPivots += matchedData.pivots.length;
              totalWins += matchedData.wins.length;
            }
          }
        }
      }
    }

    // If no year matches found or query doesn't contain digits, search by venue
    if (matchedYears.length === 0 || !hasDigits) {
      for (const data of Object.values(WC_DATA)) {
        const venueLower = data.venue.toLowerCase();
        // Check if venue contains the query (or venue text if digits were present)
        const searchText = venueText || lowerQuery;
        if (venueLower.includes(searchText)) {
          // Avoid duplicates if year was already matched
          if (!matchedYears.includes(data.year)) {
            matchedYears.push(data.year);
            totalLosses += data.losses.length;
            totalPivots += data.pivots.length;
            totalWins += data.wins.length;
          }
        }
      }
    }

    return {
      losses: totalLosses,
      pivots: totalPivots,
      wins: totalWins,
      matchedYears: matchedYears,
    };
  }

  const performSearch = (query: string) => {
    if (!query.trim()) {
      setSelectedYears([]);
      setScoreboardStats({ losses: 0, pivots: 0, wins: 0 });
      return;
    }

    const result = searchWCData(query);
    
    // Update scoreboard with the sum of array sizes (lengths) from all matched WC boxes
    setScoreboardStats({
      losses: result.losses,
      pivots: result.pivots,
      wins: result.wins,
    });
    setSelectedYears(result.matchedYears);
  };

  // Real-time search - updates whenever search query changes
  useEffect(() => {
    performSearch(searchQuery);
  }, [searchQuery]);

  const handleSearch = () => {
    performSearch(searchQuery);
  };

  return (
    <>
      <StatusBar style="light" hidden={true} translucent={true} />
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>3L2W</Text>
          <Text style={styles.subtitle}>Lions to Win</Text>
        </View>
        <View style={styles.wccontainer}>
          <WCGrid selectedYears={selectedYears} hasActiveSearch={searchQuery.trim().length > 0} />
        </View>
        <View style={styles.scoreboardSection}>
          <Scoreboard stats={scoreboardStats} selectedYear={selectedYears.length === 1 ? selectedYears[0] : null} />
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
      </SafeAreaView>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    backgroundColor: '#DC143C',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  title: {
    color: '#FFD700',
    fontWeight: '700',
    fontSize: isSmallScreen ? 32 : 40,
  }, 
  subtitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: isSmallScreen ? 20 : 24
  },
  wccontainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    padding: isSmallScreen ? 10 : 20,
  },
  scoreboardSection: {
    backgroundColor: '#0047AB', // Cobalt blue
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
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
})