import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { Dimensions } from "react-native";
import { getSubscriptionTier, setSubscriptionTier, getIsLoggedIn, SubscriptionTier } from "../utils/subscription";

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

const PLANS = [
  {
    id: 'free' as SubscriptionTier,
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    features: ['1966 World Cup win information only'],
  },
  {
    id: 'basic' as SubscriptionTier,
    name: 'Basic',
    monthlyPrice: 3,
    annualPrice: 30,
    features: ['Selected WC tournaments (1950-1982)'],
  },
  {
    id: 'standard' as SubscriptionTier,
    name: 'Standard',
    monthlyPrice: 5,
    annualPrice: 48,
    features: ['Additional tournaments (1986-2002)'],
  },
  {
    id: 'premium' as SubscriptionTier,
    name: 'Premium',
    monthlyPrice: 8,
    annualPrice: 72,
    features: ['Recent WCs (2006-2026)'],
  },
];

export default function SubscriptionScreen() {
  const router = useRouter();
  const [subscriptionTier, setSubscriptionTierState] = useState<SubscriptionTier>('free');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // Refresh subscription tier when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadSubscription = () => {
        try {
          const tier = getSubscriptionTier();
          setSubscriptionTierState(tier);
        } catch (error) {
          console.error('Error loading subscription tier:', error);
          setSubscriptionTierState('free');
        }
      };
      loadSubscription();
    }, [])
  );

  const handleSubscribe = async (planId: SubscriptionTier, isAnnual: boolean) => {
    if (planId === 'free') return;
    
    // Prevent repurchasing the exact same plan
    if (subscriptionTier === planId) {
      return;
    }
    
    const processingKey = `${planId}-${isAnnual ? 'annual' : 'monthly'}`;
    setIsProcessing(processingKey);
    try {
      const expiryDate = new Date();
      if (isAnnual) {
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      } else {
        expiryDate.setMonth(expiryDate.getMonth() + 1);
      }
      
      setSubscriptionTier(planId, expiryDate);
      setSubscriptionTierState(planId);
      
      // Navigate back after successful subscription
      setTimeout(() => {
        router.back();
      }, 1000);
    } catch (error) {
      console.error('Error subscribing:', error);
      alert('Failed to subscribe. Please try again.');
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" hidden={true} translucent={true} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={isSmallScreen ? 24 : 28} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Plans</Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {PLANS.map((plan) => {
          const isCurrentPlan = subscriptionTier === plan.id;
          const processingKey = `${plan.id}-monthly`;
          const processingAnnualKey = `${plan.id}-annual`;
          
          return (
            <View
              key={plan.id}
              style={[
                styles.planCard,
                isCurrentPlan && styles.planCardCurrent
              ]}
            >
              <View style={styles.planHeader}>
                <Text style={styles.planName}>{plan.name}</Text>
                {isCurrentPlan && (
                  <View style={styles.currentBadge}>
                    <Text style={styles.currentBadgeText}>Current</Text>
                  </View>
                )}
              </View>

              <View style={styles.priceContainer}>
                {plan.monthlyPrice > 0 && (
                  <View style={styles.priceOption}>
                    <View style={styles.priceInfo}>
                      <Text style={styles.priceLabel}>Monthly</Text>
                      <Text style={styles.price}>
                        £{plan.monthlyPrice}
                        <Text style={styles.priceUnit}>/mo</Text>
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.subscribeButton,
                        isCurrentPlan && styles.subscribeButtonDisabled,
                        isProcessing === processingKey && styles.subscribeButtonProcessing
                      ]}
                      onPress={() => handleSubscribe(plan.id, false)}
                      disabled={isCurrentPlan || isProcessing !== null}
                    >
                      <Text style={styles.subscribeButtonText}>
                        {isProcessing === processingKey ? 'Processing...' : isCurrentPlan ? 'Current Plan' : 'Subscribe'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {plan.monthlyPrice > 0 && (
                  <View style={styles.priceOption}>
                    <View style={styles.priceInfo}>
                      <Text style={styles.priceLabel}>Annual</Text>
                      <View style={styles.annualPriceContainer}>
                        <Text style={styles.price}>
                          £{plan.annualPrice}
                          <Text style={styles.priceUnit}>/yr</Text>
                        </Text>
                        <Text style={styles.savingsText}>
                          -£{plan.monthlyPrice * 12 - plan.annualPrice}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.subscribeButton,
                        styles.subscribeButtonAnnual,
                        isCurrentPlan && styles.subscribeButtonDisabled,
                        isProcessing === processingAnnualKey && styles.subscribeButtonProcessing
                      ]}
                      onPress={() => handleSubscribe(plan.id, true)}
                      disabled={isCurrentPlan || isProcessing !== null}
                    >
                      <Text style={styles.subscribeButtonText}>
                        {isProcessing === processingAnnualKey ? 'Processing...' : isCurrentPlan ? 'Current Plan' : 'Subscribe'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <View style={styles.featuresContainer}>
                {plan.features.map((feature, index) => (
                  <View key={index} style={styles.featureRow}>
                    <Text style={styles.featureText}>✓ {feature}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    backgroundColor: '#DC143C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    position: 'relative',
    minHeight: isSmallScreen ? 60 : 70,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    padding: 8,
    zIndex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFD700',
    fontWeight: '800',
    fontSize: isSmallScreen ? 22 : 26,
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: isSmallScreen ? 16 : 20,
    paddingBottom: 40,
  },
  planCard: {
    backgroundColor: '#121A2A',
    borderRadius: 16,
    padding: isSmallScreen ? 20 : 24,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  planCardCurrent: {
    borderColor: '#FFD700',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  planName: {
    fontSize: isSmallScreen ? 22 : 26,
    fontWeight: '800',
    color: '#FFD700',
  },
  currentBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  currentBadgeText: {
    color: '#FFFFFF',
    fontSize: isSmallScreen ? 11 : 12,
    fontWeight: '700',
  },
  priceContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  priceOption: {
    flex: 1,
    alignItems: 'center',
    gap: 12,
  },
  priceInfo: {
    alignItems: 'center',
    width: '100%',
  },
  priceLabel: {
    fontSize: isSmallScreen ? 13 : 14,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  price: {
    fontSize: isSmallScreen ? 28 : 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  priceUnit: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '400',
  },
  annualPriceContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  savingsText: {
    position: 'absolute',
    right: 0,
    top: 0,
    transform: [{ translateX: '100%'}, { translateY: '-50%' }],
    fontSize: isSmallScreen ? 11 : 12,
    color: '#10B981',
    fontWeight: '600',
    marginTop: 2,
  },
  subscribeButton: {
    backgroundColor: '#11BFA6',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#11BFA6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  subscribeButtonAnnual: {
    backgroundColor: '#69E6D3',
  },
  subscribeButtonDisabled: {
    backgroundColor: '#6B7280',
    opacity: 0.6,
  },
  subscribeButtonProcessing: {
    opacity: 0.6,
  },
  subscribeButtonText: {
    color: '#000000',
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '700',
  },
  featuresContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  featureRow: {
    marginBottom: 8,
  },
  featureText: {
    fontSize: isSmallScreen ? 13 : 14,
    color: '#FFFFFF',
    lineHeight: 20,
  },
});

