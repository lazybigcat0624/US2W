import { SubscriptionTier, useSubscription } from "@/hooks/useSubscription";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PLANS = [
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

export default function PlansPage() {
  const router = useRouter();
  const { subscriptionTier, subscribe, checkSubscription } = useSubscription();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubscribe = async (planId: string, isAnnual: boolean) => {
    setIsProcessing(`${planId}-${isAnnual ? 'annual' : 'monthly'}`);
    setError('');

    try {
      await subscribe(planId, isAnnual);
      await checkSubscription();
      // Navigate back after successful subscription
      router.back();
    } catch (error: any) {
      console.error('Subscribe error:', error);
      setError(error.message || 'Failed to subscribe. Please try again.');
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="auto" hidden={true} translucent={true} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push('/')}
            style={styles.logoButton}
          >
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.logo}
              contentFit="contain"
            />
          </Pressable>
          <Text style={styles.headerTitle}>Plans</Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
          bounces={true}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
        >
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.plansContainer}>
            {PLANS.map((plan) => {
              const isCurrentPlan = subscriptionTier === plan.id;
              const processingKey = `${plan.id}-monthly`;
              const processingAnnualKey = `${plan.id}-annual`;

              return (
                <View
                  key={plan.id}
                  style={[
                    styles.planCard,
                    isCurrentPlan && styles.planCardActive
                  ]}
                >
                  <View style={styles.planHeader}>
                    <Text style={styles.planName}>{plan.name}</Text>
                    {isCurrentPlan && (
                      <View style={styles.currentBadge}>
                        <Text style={styles.currentBadgeText}>Current Plan</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.pricingContainer}>
                    {/* Monthly Plan */}
                    <View style={styles.pricingOption}>
                      <View style={styles.pricingInfo}>
                        <Text style={styles.pricingLabel}>Monthly</Text>
                        <Text style={styles.pricingAmount}>
                          £{plan.monthlyPrice}
                          <Text style={styles.pricingPeriod}>/mo</Text>
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleSubscribe(plan.id, false)}
                        disabled={isCurrentPlan || isProcessing !== null}
                        style={[
                          styles.subscribeButton,
                          (isCurrentPlan || isProcessing !== null) && styles.subscribeButtonDisabled,
                          isProcessing === processingKey && styles.subscribeButtonProcessing
                        ]}
                      >
                        <Text style={[
                          styles.subscribeButtonText,
                          (isCurrentPlan || isProcessing !== null) && styles.subscribeButtonTextDisabled
                        ]}>
                          {isProcessing === processingKey
                            ? 'Processing...'
                            : isCurrentPlan
                              ? 'Current Plan'
                              : 'Subscribe'}
                        </Text>
                      </Pressable>
                    </View>

                    {/* Annual Plan */}
                    <View style={styles.pricingOption}>
                      <View style={styles.pricingInfo}>
                        <Text style={styles.pricingLabel}>Annual</Text>
                        <View style={styles.annualPricingContainer}>
                          <View style={styles.annualPricing}>
                            <Text style={styles.pricingAmount}>
                              £{plan.annualPrice}
                              <Text style={styles.pricingPeriod}>/yr</Text>
                            </Text>
                          </View>
                          <Text style={styles.savingsText}>
                            Save £{plan.monthlyPrice * 12 - plan.annualPrice}
                          </Text>
                        </View>
                      </View>
                      <Pressable
                        onPress={() => handleSubscribe(plan.id, true)}
                        disabled={isCurrentPlan || isProcessing !== null}
                        style={[
                          styles.subscribeButton,
                          (isCurrentPlan || isProcessing !== null) && styles.subscribeButtonDisabled,
                          isProcessing === processingAnnualKey && styles.subscribeButtonProcessing
                        ]}
                      >
                        <Text style={[
                          styles.subscribeButtonText,
                          (isCurrentPlan || isProcessing !== null) && styles.subscribeButtonTextDisabled
                        ]}>
                          {isProcessing === processingAnnualKey
                            ? 'Processing...'
                            : isCurrentPlan
                              ? 'Current Plan'
                              : 'Subscribe'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.featuresContainer}>
                    {plan.features.map((feature, index) => (
                      <Text key={index} style={styles.featureText}>
                        ✓ {feature}
                      </Text>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#DC143C',
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  keyboardView: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 24,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  logoButton: {
    position: 'absolute',
    left: 16,
  },
  logo: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFD700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#DC143C',
    textAlign: 'center',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 24,
  },
  errorContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
  },
  plansContainer: {
    gap: 16,
  },
  planCard: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  planCardActive: {
    borderColor: '#DC143C',
    backgroundColor: '#FEF2F2',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  planName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
  },
  currentBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#DC143C',
    borderRadius: 12,
  },
  currentBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pricingContainer: {
    gap: 12,
    marginBottom: 12,
  },
  pricingOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    gap: 12,
  },
  pricingInfo: {
    flex: 1,
    marginRight: 12,
    minWidth: 0,
  },
  pricingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  pricingAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
  pricingPeriod: {
    fontSize: 14,
    fontWeight: 'normal',
    color: '#6B7280',
  },
  annualPricingContainer: {
    flexDirection: 'column',
    gap: 4,
  },
  annualPricing: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  savingsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22C55E',
    marginTop: 2,
  },
  subscribeButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#DC143C',
    alignSelf: 'flex-start',
    minWidth: 100,
  },
  subscribeButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  subscribeButtonProcessing: {
    opacity: 0.7,
  },
  subscribeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  subscribeButtonTextDisabled: {
    color: '#6B7280',
  },
  featuresContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 4,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
  },
});
