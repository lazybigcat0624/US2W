import { getToken } from './api';
import { subscriptionAPI } from './api';

// Using in-memory storage for caching
let subscriptionTier: SubscriptionTier = 'free';
let subscriptionExpiry: string | null = null;
let isLoggedIn: boolean = false;

export type SubscriptionTier = 'free' | 'basic' | 'standard' | 'premium';

export const getIsLoggedIn = async (): Promise<boolean> => {
  const token = await getToken();
  isLoggedIn = token !== null;
  return isLoggedIn;
};

export const setIsLoggedIn = (loggedIn: boolean) => {
  isLoggedIn = loggedIn;
};

export const getSubscriptionTier = async (): Promise<SubscriptionTier> => {
  try {
    const token = await getToken();
    if (!token) {
      return 'free';
    }

    // Fetch from API
    const data = await subscriptionAPI.getSubscription();
    subscriptionTier = data.subscriptionTier || 'free';
    subscriptionExpiry = data.subscriptionExpiry || null;

    // Check if subscription is still valid
    if (subscriptionExpiry) {
      const expiryDate = new Date(subscriptionExpiry);
      if (expiryDate <= new Date()) {
        // Expired, reset to free
        subscriptionTier = 'free';
        subscriptionExpiry = null;
      }
    }

    return subscriptionTier;
  } catch (error) {
    console.error('Error getting subscription tier:', error);
    return 'free';
  }
};

export const setSubscriptionTier = async (tier: SubscriptionTier, expiryDate?: Date) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    // Update via API
    const isAnnual = expiryDate ? 
      (expiryDate.getTime() - new Date().getTime() > 365 * 24 * 60 * 60 * 1000 / 2) : 
      false;
    
    await subscriptionAPI.updateSubscription(tier, isAnnual);
    
    // Update local cache
    subscriptionTier = tier;
    if (expiryDate) {
      subscriptionExpiry = expiryDate.toISOString();
    }
  } catch (error) {
    console.error('Error setting subscription tier:', error);
    throw error;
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
