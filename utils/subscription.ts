import { LEVEL1_YEAR } from "@/constants/game";
// Using a simple in-memory storage for now
// In production, this would use AsyncStorage or SecureStore
let subscriptionTier: SubscriptionTier = 'free';
let subscriptionExpiry: string | null = null;
let isLoggedIn: boolean = false;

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
  if (year === LEVEL1_YEAR) return 'free';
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

// Login state management
export const setIsLoggedIn = (loggedIn: boolean): void => {
  isLoggedIn = loggedIn;
};

export const getIsLoggedIn = async (): Promise<boolean> => {
  return isLoggedIn;
};

// Login function (simple implementation - in production, use authAPI)
export const login = async (email: string): Promise<void> => {
  // Simple login implementation
  // In production, you would use authAPI.login here
  isLoggedIn = true;
  return Promise.resolve();
};
