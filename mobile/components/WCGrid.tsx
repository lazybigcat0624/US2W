import { WC_YEARS, getRequiredTierForYear, getWCData } from '@/constants/wcData';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import SignUpModal from './SignUpModal';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;
const isTablet = width >= 768;

interface WCButtonGridProps {
  subscriptionTier?: string;
  selectedYear?: number | null; // Year to highlight
}

export default function WCButtonGrid({ subscriptionTier = 'free', selectedYear }: WCButtonGridProps) {
  const router = useRouter();
  const { subscribe } = useSubscription();
  const flatListRef = useRef<FlatList>(null);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Scroll to selected year or 1966 on mount/update
  useEffect(() => {
    const yearToScroll = selectedYear || 1966;
    const index = WC_YEARS.indexOf(yearToScroll);
    if (index >= 0) {
      // Calculate approximate row (3 columns per row)
      const rowIndex = Math.floor(index / 3);
      // Estimate item height (button height + margins)
      const estimatedItemHeight = (isSmallScreen ? 50 : 60) + (isSmallScreen ? 8 : 10);
      const estimatedRowHeight = estimatedItemHeight;
      
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({
          offset: rowIndex * estimatedRowHeight,
          animated: true,
        });
      }, 300);
    }
  }, [selectedYear]);

  const handleWCButtonPress = (year: number, isAccessible: boolean) => {
    if (isAccessible) {
      router.push({
        pathname: '/wc-detail',
        params: { year: year.toString() },
      });
    } else {
      // Show sign-up modal on mobile, show alert and focus form on web
      if (Platform.OS === 'web') {
        const { getRequiredTierForYear } = require('@/constants/wcData');
        const requiredTier = getRequiredTierForYear(year);
        const planName = requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1);
        
        // Show alert with plan details
        if (typeof window !== 'undefined' && window.alert) {
          const planRanges: { [key: string]: string } = {
            'Basic': '1950-1982',
            'Standard': '1986-2006',
            'Premium': '2010-2026'
          };
          window.alert(`Purchase ${planName} plan to access ${year} World Cup\n\n${planName} plan includes: ${planRanges[planName] || 'selected years'}`);
        }
        
        // Focus the subscription form if available
        if (typeof window !== 'undefined' && (window as any).focusSubscriptionForm) {
          setTimeout(() => {
            (window as any).focusSubscriptionForm();
          }, 100);
        }
      } else {
        setShowSignUpModal(true);
      }
    }
  };

  const handleSubscribe = async (isAnnual: boolean) => {
    setIsProcessing(true);
    try {
      await subscribe('basic', isAnnual);
      setShowSignUpModal(false);
      // Optionally navigate to the WC detail after successful subscription
    } catch (error) {
      console.error('Error subscribing:', error);
      // Show error message to user
    } finally {
      setIsProcessing(false);
    }
  };

  const getAccessibleYears = () => {
    switch (subscriptionTier) {
      case 'free':
        return [1966];
      case 'basic':
        return WC_YEARS.filter(y => y >= 1950 && y <= 1982);
      case 'standard':
        return WC_YEARS.filter(y => y >= 1986 && y <= 2006);
      case 'premium':
        return WC_YEARS.filter(y => y >= 2010 && y <= 2026);
      default:
        return [1966];
    }
  };

  const accessibleYears = getAccessibleYears();

  // Plan colors - defined for reuse
  const planColors: { [key: string]: { border: string; bg: string; badge: string } } = {
    'basic': { border: '#3B82F6', bg: 'rgba(59, 130, 246, 0.1)', badge: '#3B82F6' }, // Blue
    'standard': { border: '#10B981', bg: 'rgba(16, 185, 129, 0.1)', badge: '#10B981' }, // Green
    'premium': { border: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)', badge: '#F59E0B' }, // Amber/Gold
    'free': { border: '#FFD700', bg: 'rgba(255, 215, 0, 0.2)', badge: '#FFD700' }, // Gold
  };


  const renderButton = ({ item: year, index }: { item: number; index: number }) => {
    const isAccessible = accessibleYears.includes(year);
    const isLocked = !isAccessible;
    const is1966 = year === 1966;
    const isSelected = selectedYear === year;
    const wcData = getWCData(year, subscriptionTier);
    const host = wcData?.venue || '';
    
    // Get required plan for all years (to show visual indicators)
    const requiredTier = getRequiredTierForYear(year);
    const planNames: { [key: string]: string } = {
      'basic': 'Basic',
      'standard': 'Standard',
      'premium': 'Premium',
      'free': 'Free'
    };
    const planColor = planColors[requiredTier] || planColors['premium'];
    
    return (
      <TouchableOpacity
        style={[
          styles.button,
          isLocked && styles.lockedButton,
          isLocked && { 
            borderColor: planColor.border, 
            borderWidth: 2.5, 
            backgroundColor: planColor.bg,
            shadowColor: planColor.border,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 2,
          },
          !isLocked && !is1966 && !isSelected && { 
            borderWidth: 1.5, 
            borderColor: planColor.border,
            backgroundColor: '#FFFFFF',
            opacity: 0.9,
          },
          is1966 && styles.highlightButton,
          isSelected && !is1966 && styles.selectedButton,
        ]}
        onPress={() => handleWCButtonPress(year, isAccessible)}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.buttonText,
          isLocked && styles.lockedText,
          is1966 && styles.highlightText,
          isLocked && { color: planColor.border },
        ]}>
          {year}
          {isLocked && ' 🔒'}
          {is1966 && ' 🏆'}
        </Text>
        
        {/* Plan indicator badge - show for all boxes to indicate plan grouping */}
        {!is1966 && (
          <View style={[
            styles.planBadge, 
            { backgroundColor: isLocked ? planColor.badge : planColor.border },
            !isLocked && { opacity: 0.6 }
          ]}>
            <Text style={styles.planBadgeText}>
              {planNames[requiredTier]?.charAt(0) || requiredTier.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        
        {/* Plan label for locked boxes */}
        {isLocked && !is1966 && (
          <View style={styles.planLabelContainer}>
            <Text style={[styles.planLabel, { color: planColor.border }]}>
              {planNames[requiredTier] || requiredTier}
            </Text>
          </View>
        )}
        
        {host && (
          <Text style={[
            styles.hostText,
            isLocked && styles.lockedHostText,
            is1966 && styles.highlightHostText,
            isLocked && { color: planColor.border, opacity: 0.8 },
          ]}>
            {host}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item: year, index }: { item: number; index: number }) => {
    return renderButton({ item: year, index });
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={WC_YEARS}
        renderItem={renderItem}
        keyExtractor={(item) => item.toString()}
        numColumns={3}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />
      <SignUpModal
        visible={showSignUpModal}
        onClose={() => setShowSignUpModal(false)}
        onSubscribe={handleSubscribe}
        isProcessing={isProcessing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  grid: {
    padding: isSmallScreen ? 5 : 8,
  },
  row: {
    justifyContent: 'flex-start',
    paddingLeft: isSmallScreen ? 5 : 8,
  },
  button: {
    width: 100,
    height: 100,
    backgroundColor: '#000000',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: isSmallScreen ? 4 : 5,
    marginVertical: isSmallScreen ? 4 : 5,
    padding: isSmallScreen ? 4 : 6,
    position: 'relative',
    overflow: 'hidden',
  },
  lockedButton: {
    backgroundColor: '#F9FAFB',
    opacity: 1,
  },
  buttonText: {
    fontSize: isSmallScreen ? 12 : isTablet ? 16 : 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  hostText: {
    fontSize: isSmallScreen ? 8 : isTablet ? 11 : 9,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: isSmallScreen ? 2 : 3,
    fontWeight: '500',
  },
  lockedText: {
    color: '#888888',
    fontSize: isSmallScreen ? 10 : isTablet ? 14 : 12,
  },
  lockedHostText: {
    color: '#666666',
    fontSize: isSmallScreen ? 7 : isTablet ? 10 : 8,
  },
  highlightButton: {
    backgroundColor: '#FFD700',
    borderWidth: 2,
    borderColor: '#FFA500',
  },
  highlightText: {
    color: '#000000',
    fontSize: isSmallScreen ? 13 : isTablet ? 17 : 15,
  },
  highlightHostText: {
    color: '#000000',
    fontSize: isSmallScreen ? 9 : isTablet ? 12 : 10,
    fontWeight: '600',
  },
  selectedButton: {
    backgroundColor: '#4169E1', // Royal blue for selected (non-1966)
    borderWidth: 3,
    borderColor: '#00BFFF', // Deep sky blue border
  },
  planBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    borderRadius: 10,
    width: isSmallScreen ? 18 : 22,
    height: isSmallScreen ? 18 : 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  planBadgeText: {
    fontSize: isSmallScreen ? 9 : 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  planLabelContainer: {
    position: 'absolute',
    bottom: 2,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  planLabel: {
    fontSize: isSmallScreen ? 7 : 8,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

