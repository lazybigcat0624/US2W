import { useRouter } from 'expo-router';
import React, { useState, useEffect, useRef } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import AppScreenHeader from '@/components/AppScreenHeader';
import WCGrid from '@/components/wcgrid';
import { WC_DATA } from '@/constants/wcdata';
import { LinearGradient } from 'expo-linear-gradient';
import { useSubscription } from '@/hooks/useSubscription';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

function computeSelectedYears(query: string): number[] {
  const lowerQuery = query.toLowerCase().trim();
  if (!lowerQuery) return [];

  const digitMatch = lowerQuery.match(/\d+/);
  const hasDigits = digitMatch !== null;
  const digitString = digitMatch ? digitMatch[0] : '';
  const venueText = lowerQuery.replace(/\d+/g, '').trim();

  let fromDigits: number[] | null = null;
  if (hasDigits) {
    const matchedYears: number[] = [];
    for (const year of Object.keys(WC_DATA).map(Number)) {
      const yearString = year.toString();
      if (yearString.startsWith(digitString)) {
        const matchedData = WC_DATA[year];
        if (venueText) {
          const venueLower = matchedData.hostNation.toLowerCase();
          if (venueLower.includes(venueText) && !matchedYears.includes(year)) {
            matchedYears.push(year);
          }
        } else if (!matchedYears.includes(year)) {
          matchedYears.push(year);
        }
      }
    }
    fromDigits = matchedYears;
  }

  if ((!hasDigits || (fromDigits !== null && fromDigits.length === 0)) && venueText) {
    const matchedYears: number[] = hasDigits && fromDigits ? [...fromDigits] : [];
    for (const data of Object.values(WC_DATA)) {
      const venueLower = data.hostNation.toLowerCase();
      if (venueLower.includes(venueText) && !matchedYears.includes(data.year)) {
        matchedYears.push(data.year);
      }
    }
    return matchedYears;
  }

  if (hasDigits && fromDigits) return fromDigits;
  return [];
}

export default function HomeScreen() {
  const router = useRouter();
  const searchInputRef = useRef<TextInput>(null);
  const { subscriptionTier } = useSubscription();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setSelectedYears(computeSelectedYears(searchQuery));
  }, [searchQuery]);

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  const toggleSearch = () => {
    if (searchOpen) {
      setSearchQuery('');
      setSearchOpen(false);
    } else {
      setSearchOpen(true);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <AppScreenHeader
        title="3L2W England Football Quiz"
        rightElement={
          <TouchableOpacity
            onPress={toggleSearch}
            accessibilityLabel={searchOpen ? 'Close search' : 'Open search'}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={searchOpen ? 'close' : 'search'}
              size={isSmallScreen ? 22 : 26}
              color="#FFD700"
            />
          </TouchableOpacity>
        }
      />
      {searchOpen && (
        <View style={styles.searchExpanded}>
          <TextInput
            ref={searchInputRef}
            style={styles.searchBar}
            placeholder="1950, Brazil, Brazil 1950…"
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => setSelectedYears(computeSelectedYears(searchQuery))}
            returnKeyType="search"
          />
        </View>
      )}
      <View style={styles.contentWrapper}>
        <View style={styles.wccontainer}>
          <View style={styles.promoBanner}>
            <LinearGradient
              colors={['#0f172a', '#7f1d1d', '#0f172a']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.promoGradient}
            >
              <Text style={styles.promoTitle}>FREE- 1966 England World Cup Glory.</Text>
              <TouchableOpacity
                style={styles.promoPlayButton}
                onPress={() => router.push('/quiz/1966' as never)}
                activeOpacity={0.85}
              >
                <Text style={styles.promoPlayButtonText}>PLAY 1966 QUIZ NOW</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
          <WCGrid 
            subscriptionTier={subscriptionTier}
            selectedYears={selectedYears} 
            hasActiveSearch={searchQuery.trim().length > 0} 
          />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  searchExpanded: {
    backgroundColor: '#DC143C',
    paddingHorizontal: 16,
    paddingBottom: 10,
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
    gap: 12,
  },
  promoBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  promoGradient: {
    padding: isSmallScreen ? 16 : 18,
    gap: 14,
    alignItems: 'stretch',
  },
  promoTitle: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
  },
  promoPlayButton: {
    backgroundColor: '#FBBF24',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  promoPlayButtonText: {
    fontSize: isSmallScreen ? 15 : 17,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.5,
  },
  searchBar: {
    backgroundColor: '#FFFFFF',
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#000000',
  },
})
