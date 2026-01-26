import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authAPI, subscriptionAPI, getToken } from "@/utils/api";

export type SubscriptionTier = 'free' | 'basic' | 'standard' | 'premium';

export interface SubscriptionContextType {
  subscriptionTier: SubscriptionTier;
  isLoggedIn: boolean;
  login: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  subscribe: (planId: string, isAnnual: boolean) => Promise<void>;
  checkSubscription: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('free');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    checkSubscription();
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const token = await getToken();
      if (token) {
        try {
          await authAPI.getMe();
          setIsLoggedIn(true);
        } catch (error) {
          setIsLoggedIn(false);
        }
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error('Error checking login status: ', error);
      setIsLoggedIn(false);
    }
  };

  const login = async (email: string) => {
    setIsLoggedIn(true);
    await checkLoginStatus();
  };

  const logout = async () => {
    try {
      await authAPI.logout();
      setIsLoggedIn(false);
      setSubscriptionTier('free');
    } catch (error) {
      console.error('Error logging out: ', error);
    }
  };

  const checkSubscription = async () => {
    try {
      const token = await getToken();
      if (!token) {
        setSubscriptionTier('free');
        return;
      }

      const data = await subscriptionAPI.getSubscription();
      setSubscriptionTier(data.subscriptionTier || 'free');
    } catch (error) {
      console.error('Error checking subscription: ', error);
      setSubscriptionTier('free');
    }
  };

  const subscribe = async (planId: string, isAnnual: boolean) => {
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Please login first');
      }

      const data = await subscriptionAPI.updateSubscription(planId, isAnnual);
      setSubscriptionTier(data.subscriptionTier);
      await checkSubscription();

      console.log(`Successfully subscribed to ${planId} plan (${isAnnual ? 'annual' : 'monthly'})`);
    } catch (error) {
      console.error('Error subscribing: ', error);
      throw error;
    }
  };

  return (
    <SubscriptionContext.Provider
      value={{
        subscriptionTier,
        isLoggedIn,
        login,
        logout,
        subscribe,
        checkSubscription,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}
