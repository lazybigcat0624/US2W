import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView, Platform } from 'react-native';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;
const isTablet = width >= 768;

interface SubscriptionPlansProps {
  onSubscribe: (planId: string, isAnnual: boolean) => void;
  currentTier: string;
}

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    features: ['1966 World Cup win information only'],
  },
  {
    id: 'basic',
    name: 'Basic',
    monthlyPrice: 3,
    annualPrice: 30, // ~20% discount
    features: [
      'Selected WC tournaments (1950-1982)',
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    monthlyPrice: 5,
    annualPrice: 48, // ~20% discount
    features: [
      'Additional tournaments (1986-2006)',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    monthlyPrice: 8,
    annualPrice: 72, // ~25% discount
    features: [
      'Recent WCs (2010-2026)',
    ],
  },
];

export default function SubscriptionPlans() {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal={Platform.OS !== 'web'}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
        style={styles.scrollView}
        nestedScrollEnabled={true}
        {...(Platform.OS === 'web' && {
          scrollEnabled: true,
          bounces: false,
        })}
      >
        {PLANS.map((plan) => (
          <View key={plan.id} style={[
            styles.planCard,
            // currentTier === plan.id && styles.currentPlanCard,
          ]}>
            <View style={styles.planHeader}>
              <Text style={styles.planName}>{plan.name}</Text>
              {/* {currentTier === plan.id && (
                <Text style={styles.currentBadge}>Current</Text>
              )} */}
            </View>

            <View style={styles.priceContainer}>
              <View style={styles.priceOption}>
                <View style={styles.priceContentWrapper}>
                  <Text style={styles.priceLabel}>Monthly</Text>
                  <Text style={styles.price}>
                    £{plan.monthlyPrice}
                    {plan.monthlyPrice > 0 && <Text style={styles.pricePeriod}>/mo</Text>}
                  </Text>
                </View>
                {plan.monthlyPrice > 0 && (
                  <TouchableOpacity
                    style={[
                      styles.subscribeButton,
                      // currentTier === plan.id && styles.currentButton,
                    ]}
                    // onPress={() => onSubscribe(plan.id, false)}
                    // disabled={currentTier === plan.id}
                  >
                    <Text style={styles.subscribeButtonText}>
                      Subscribe
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {plan.monthlyPrice > 0 && (
                <View style={styles.priceOption}>
                  <View style={styles.priceContentWrapper}>
                    <Text style={styles.priceLabel}>Annual</Text>
                    <View style={styles.priceWrapper}>
                      <Text style={styles.price}>
                        £{plan.annualPrice}
                        <Text style={styles.pricePeriod}>/yr</Text>
                      </Text>
                      <Text style={styles.savings}>
                        - £{plan.monthlyPrice * 12 - plan.annualPrice}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.subscribeButton,
                      styles.annualButton,
                      // currentTier === plan.id && styles.currentButton,
                    ]}
                    // onPress={() => onSubscribe(plan.id, true)}
                    // disabled={currentTier === plan.id}
                  >
                    <Text style={styles.subscribeButtonText}>
                      Subscribe
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View style={styles.featuresContainer}>
              {plan.features.map((feature, index) => (
                <Text key={index} style={styles.feature}>
                  ✓ {feature}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    ...(Platform.OS === 'web' && {
      overflow: 'hidden',
      width: '100%',
    }),
  },
  scrollView: {
    flexGrow: 0,
    ...(Platform.OS === 'web' && {
      overflowX: 'hidden',
      overflowY: 'auto',
      WebkitOverflowScrolling: 'touch',
      width: '100%',
    }),
  },
  container: {
    flexDirection: Platform.OS === 'web' ? 'column' : 'row',
    paddingHorizontal: isSmallScreen ? 8 : 12,
    paddingVertical: isSmallScreen ? 8 : 12,
    ...(Platform.OS === 'web' && {
      display: 'flex',
      flexWrap: 'nowrap',
      alignItems: 'stretch',
    }),
  },
  planCard: {
    backgroundColor: '#121A2A',
    borderRadius: isSmallScreen ? 10 : 12,
    padding: isSmallScreen ? 12 : 20,
    marginRight: Platform.OS === 'web' ? 0 : (isSmallScreen ? 12 : 16),
    marginBottom: Platform.OS === 'web' ? (isSmallScreen ? 12 : 16) : 0,
    borderWidth: 2,
    borderColor: 'transparent',
    ...(Platform.OS === 'web' && {
      flexShrink: 0,
      flexGrow: 0,
      maxWidth: '100%',
    }),
  },
  currentPlanCard: {
    backgroundColor: '#1A2332',
    borderColor: '#FFD700',
    borderWidth: 3,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: isSmallScreen ? 12 : 15,
  },
  planName: {
    fontSize: isSmallScreen ? 20 : isTablet ? 28 : 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  currentBadge: {
    backgroundColor: '#22C55E',
    color: '#FFFFFF',
    paddingHorizontal: isSmallScreen ? 8 : 12,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: isSmallScreen ? 10 : 12,
    fontWeight: 'bold',
  },
  priceContainer: {
    flexDirection: 'row',
    marginBottom: isSmallScreen ? 12 : 15,
    gap: isSmallScreen ? 8 : 12,
  },
  priceOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
  },
  priceContentWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  priceWrapper: {
    position: 'relative',
    width: '100%',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#FFFFFF',
    marginBottom: 5,
  },
  price: {
    fontSize: isSmallScreen ? 22 : isTablet ? 32 : 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  pricePeriod: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: 'normal',
  },
  savings: {
    position: 'absolute',
    top: -4,
    right: 0,
    fontSize: isSmallScreen ? 9 : 11,
    color: '#22C55E',
    fontWeight: '600',
  },
  subscribeButton: {
    backgroundColor: '#11BFA6',
    paddingVertical: isSmallScreen ? 8 : 10,
    paddingHorizontal: isSmallScreen ? 10 : 16,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  annualButton: {
    backgroundColor: '#69E6D3',
  },
  currentButton: {
    backgroundColor: '#666666',
  },
  subscribeButtonText: {
    color: '#000000',
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
  },
  featuresContainer: {
    marginTop: isSmallScreen ? 12 : 15,
    paddingTop: isSmallScreen ? 12 : 15,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  feature: {
    fontSize: isSmallScreen ? 12 : 14,
    color: '#FFFFFF',
    marginBottom: isSmallScreen ? 6 : 8,
    lineHeight: isSmallScreen ? 18 : 20,
  },
  scrollHint: {
    fontSize: 12,
    color: '#69E6D3',
    textAlign: 'center',
    marginBottom: 8,
    fontStyle: 'italic',
    opacity: 0.8,
  },
});

