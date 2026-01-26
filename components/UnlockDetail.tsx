import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SubscriptionTier } from "../utils/subscription";
import { useSubscription } from "@/hooks/useSubscription";
import { getIsLoggedIn } from "../utils/subscription";
import { useState } from "react";
import SubscribeModal from "./SubscribeModal";
import SignUpModal from "./SignUpModal";

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

const WC_UNLOCK_CONTENT: Record<SubscriptionTier, { content: string; planName: string; price: string }> = {
  basic: {
    content: `Enjoy the iconic moments of 1966 again with our FREE plan— Bobby Moore lifting the Jules Rimet Trophy at Wembley, Geoff Hurst's legendary hat-trick, the roar of 90,000+ fans as England became world champions — scenes that still give true England supporters goosebumps!

It's that time, and the fever is real! The Three Lions are roaring louder than ever. The squad is stacked, and belief is sky-high. After 60 long years, could the cup be coming home again?

Relive the ups and downs of previous campaigns. The set backs and pivots. The stunning goals, near-misses, and heart aches. Show your interest, by signing up for our Basic Plan, due out at the end of January. For just £3/month, you will get access to a history of England's campaigns from 1950 to 1982!`,
    planName: 'Basic Plan',
    price: '£3/month',
  },
  standard: {
    content: `Relive the ups and downs of previous campaigns. The set backs and pivots. The stunning goals, near-misses, and heart aches. Start today by signing up for our Standard Plan, due out at the end of January. For just £5/month, you will get access to England's campaigns from 1986 to 2002!`,
    planName: 'Standard Plan',
    price: '£5/month',
  },
  premium: {
    content: `Relive the ups and downs of previous campaigns. The set backs and pivots. The stunning goals, near-misses, and heart aches. Show your interest by signing up for our Premium Plan, due out at the start of February. For just £7/month, you will get access to England's campaigns from 2006 to 2022- including the build up to 2026!`,
    planName: 'Premium Plan',
    price: '£7/month',
  },
  free: {
    content: '',
    planName: 'Free Plan',
    price: 'Free',
  },
};

export default function UnlockDetail({ year, tier }: { year: number; tier: SubscriptionTier }) {
  const { isLoggedIn } = useSubscription();
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);

  const unlockContent = WC_UNLOCK_CONTENT[tier];

  const handleClick = async () => {
    const loggedIn = await getIsLoggedIn();
    if (isLoggedIn || loggedIn) {
      setShowSubscribeModal(true);
    } else {
      setShowSignupModal(true);
    }
  };

  return (
    <>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.emoji}>🔒</Text>
          <Text style={styles.title}>
            Unlock {year} World Cup
          </Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.contentText}>{unlockContent.content}</Text>
        </View>
        <TouchableOpacity
          style={styles.button}
          onPress={handleClick}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            Subscribe to {unlockContent.planName}
          </Text>
          <Text style={styles.buttonPrice}>{unlockContent.price}</Text>
        </TouchableOpacity>
      </View>
      <SignUpModal
        visible={showSignupModal}
        onClose={() => setShowSignupModal(false)}
        isProcessing={false}
        onLoginSuccess={() => {
          setShowSignupModal(false);
          setTimeout(() => {
            setShowSubscribeModal(true);
          }, 500);
        }}
      />
      <SubscribeModal
        visible={showSubscribeModal}
        onClose={() => setShowSubscribeModal(false)}
        onSubscribeSuccess={() => {
          setShowSubscribeModal(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: isSmallScreen ? 20 : 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: '#DC143C',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
  },
  emoji: {
    fontSize: 24,
  },
  title: {
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: '800',
    color: '#DC143C',
    letterSpacing: 0.5,
  },
  content: {
    marginBottom: 24,
  },
  contentText: {
    fontSize: isSmallScreen ? 15 : 16,
    lineHeight: isSmallScreen ? 24 : 26,
    color: '#374151',
  },
  button: {
    backgroundColor: '#DC143C',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#DC143C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  buttonText: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  buttonPrice: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '600',
    color: '#FFD700',
  },
});
