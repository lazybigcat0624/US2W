import SubscriptionPlans from '@/components/SubscriptionPlans';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  Platform,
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

export default function SubscriptionScreen() {
  const router = useRouter();
  const { subscribe } = useSubscription();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubscribe = async (isAnnual: boolean) => {
    setIsProcessing(true);
    setMessage(null);
    try {
      await subscribe('basic', isAnnual);
      setMessage({ type: 'success', text: 'Successfully subscribed to Basic plan!' });
      setTimeout(() => {
        router.back();
      }, 2000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Failed to subscribe. Please try again.' });
    } finally {
      setIsProcessing(false);
    }
  };

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webContainer}>
        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >
          {message && (
            <View style={[styles.messageContainer, message.type === 'success' ? styles.successMessage : styles.errorMessage]}>
              <Text style={styles.messageText}>{message.text}</Text>
            </View>
          )}

          {isProcessing && (
            <View style={styles.processingContainer}>
              <Text style={styles.processingText}>Processing payment...</Text>
            </View>
          )}

          <SubscriptionPlans />
        </ScrollView>
      </View>
    );
  }

  // Mobile version: Show subscription plans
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
            Plans
          </Text>
        </View>

        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >
          {message && (
            <View style={[styles.messageContainer, message.type === 'success' ? styles.successMessage : styles.errorMessage]}>
              <Text style={styles.messageText}>{message.text}</Text>
            </View>
          )}

          {isProcessing && (
            <View style={styles.processingContainer}>
              <Text style={styles.processingText}>Processing payment...</Text>
            </View>
          )}

          <SubscriptionPlans />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    backgroundColor: '#DC143C',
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
    padding: isSmallScreen ? 12 : 20,
  },
  currentPlan: {
    fontSize: isSmallScreen ? 16 : isTablet ? 22 : 18,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: isSmallScreen ? 20 : 30,
    fontWeight: '600',
  },
  messageContainer: {
    padding: isSmallScreen ? 12 : 15,
    borderRadius: 8,
    marginBottom: isSmallScreen ? 15 : 20,
  },
  successMessage: {
    backgroundColor: '#22C55E',
  },
  errorMessage: {
    backgroundColor: '#EF4444',
  },
  messageText: {
    color: '#FFFFFF',
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  processingContainer: {
    padding: isSmallScreen ? 12 : 15,
    borderRadius: 8,
    marginBottom: isSmallScreen ? 15 : 20,
    backgroundColor: '#11BFA6',
  },
  processingText: {
    color: '#000000',
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

