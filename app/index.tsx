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
import { Image } from 'expo-image';
import WCGrid from '@/components/wcgrid';
import { WC_DATA } from '@/constants/wcdata';
import { LinearGradient } from 'expo-linear-gradient';
import { useSubscription } from '@/hooks/useSubscription';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

export default function HomeScreen() {
  const router = useRouter();
  const { subscriptionTier } = useSubscription();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYears, setSelectedYears] = useState<number[]>([]);

  useEffect(() => {
    handleSearch();
  }, [searchQuery]);

  const handleSearch = () => {
    const lowerQuery = searchQuery.toLowerCase().trim();

    if (!lowerQuery) {
      setSelectedYears([]);
      return;
    }

    const digitMatch = lowerQuery.match(/\d+/);
    const hasDigits = digitMatch !== null;
    const digitString = digitMatch ? digitMatch[0] : '';
    const venueText = lowerQuery.replace(/\d+/g, '').trim();

    if (hasDigits) {
      const matchedYears: number[] = [];
      
      for (const year of Object.keys(WC_DATA).map(Number)) {
        const yearString = year.toString();
        
        // Match if year starts with the digit string (e.g., "1" matches 1950, 1966, etc. but not 2026)
        if (yearString.startsWith(digitString)) {
          const matchedData = WC_DATA[year];
          
          if (venueText) {
            const venueLower = matchedData.hostNation.toLowerCase();
            if (venueLower.includes(venueText)) {
              if (!matchedYears.includes(year)) {
                matchedYears.push(year);
              }
            }
          } else {
            if (!matchedYears.includes(year)) {
              matchedYears.push(year);
            }
          }
        }
      }
      
      setSelectedYears(matchedYears);
    }

    if ((!hasDigits || selectedYears.length === 0) && venueText) {
      const matchedYears: number[] = hasDigits ? [...selectedYears] : [];
      
      for (const data of Object.values(WC_DATA)) {
        const venueLower = data.hostNation.toLowerCase();
        if (venueLower.includes(venueText)) {
          if (!matchedYears.includes(data.year)) {
            matchedYears.push(data.year);
          }
        }
      }
      
      setSelectedYears(matchedYears);
    }
  };

  return (
    <SafeAreaView edges={[]} style={styles.container}>
      <StatusBar style="light" hidden={true} translucent={true} />
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Image
            source={require('../assets/images/logo.png')}
            style={styles.logo}
            contentFit="contain"
          />
          <View style={styles.titleContainer}>
            <Text style={styles.title}>3L2W</Text>
            <Text style={styles.subtitle}>Lions to Win</Text>
          </View>
        </View>
      </View>
      <View style={styles.contentWrapper}>
        <View style={styles.wccontainer}>
          <WCGrid 
            subscriptionTier={subscriptionTier}
            selectedYears={selectedYears} 
            hasActiveSearch={searchQuery.trim().length > 0} 
          />
        </View>
        <LinearGradient
          colors={['#1e40af', '#2563eb', '#1e40af']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.searchSection}
        >
          <TextInput
            style={styles.searchBar}
            placeholder="Search (1950, Brazil, Brazil 1950)"
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
        </LinearGradient>
      </View>
    </SafeAreaView>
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
    paddingHorizontal: 16,
    flexShrink: 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
  },
  logo: {
    width: isSmallScreen ? 60 : 80,
    height: isSmallScreen ? 60 : 80,
    position: 'absolute',
    left: 0,
  },
  titleContainer: {
    alignItems: 'center',
    flex: 1,
  },
  title: {
    color: '#FFD700',
    fontWeight: '700',
    fontSize: isSmallScreen ? 32 : 40,
    letterSpacing: 2,
  },
  subtitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: isSmallScreen ? 18 : 22,
    marginTop: 4,
    opacity: 0.95,
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  wccontainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    padding: isSmallScreen ? 10 : 20,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    flexShrink: 0,
  },
  searchBar: {
    backgroundColor: '#FFFFFF',
    height: 44,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#000000',
  },
})
