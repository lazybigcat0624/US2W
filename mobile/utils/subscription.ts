// Using a simple in-memory storage for now
// In production, this would use AsyncStorage or SecureStore
let subscriptionTier: SubscriptionTier = 'free';
let subscriptionExpiry: string | null = null;

export type SubscriptionTier = 'free' | 'basic' | 'standard' | 'premium';

export const getSubscriptionTier = (): SubscriptionTier => {
  // Check if subscription is still valid
  if (subscriptionExpiry) {
    const expiryDate = new Date(subscriptionExpiry);
    if (expiryDate > new Date()) {
      return subscriptionTier;
    } else {
      // Expired, reset to free
      subscriptionTier = 'free';
      subscriptionExpiry = null;
    }
  }
  return subscriptionTier;
};

export const setSubscriptionTier = (tier: SubscriptionTier, expiryDate?: Date) => {
  subscriptionTier = tier;
  if (expiryDate) {
    subscriptionExpiry = expiryDate.toISOString();
  }
};

export const getRequiredTierForYear = (year: number): SubscriptionTier => {
  if (year === 1966) return 'free';
  if (year >= 1950 && year <= 1982) return 'basic';
  if (year >= 1986 && year <= 2002) return 'standard';
  if (year >= 2006 && year <= 2026) return 'premium';
  return 'premium';
};

export const hasAccess = (userTier: SubscriptionTier, requiredTier: SubscriptionTier): boolean => {
  const tierOrder: SubscriptionTier[] = ['free', 'basic', 'standard', 'premium'];
  const userIndex = tierOrder.indexOf(userTier);
  const requiredIndex = tierOrder.indexOf(requiredTier);
  return userIndex >= requiredIndex;
};
