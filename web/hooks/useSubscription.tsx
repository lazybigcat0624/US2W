'use client';

import { SubscriptionContextType, SubscriptionTier } from "@/constants/types";
import { getToken, authAPI, subscriptionAPI } from "@/lib/api";
import React, { createContext, useContext, useEffect, useState } from "react";

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider');
  }
  return context;
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('free');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    checkSubscription();
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const token = getToken();
      if (token) {
        // Verify token is valid by checking user info
        try {
          await authAPI.getMe();
          setIsLoggedIn(true);
        } catch {
          // Token is invalid
          setIsLoggedIn(false);
        }
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error('Error checking login status:', error);
      setIsLoggedIn(false);
    }
  };

  const login = async (email: string) => {
    // This is called after successful auth, token is already stored
    setIsLoggedIn(true);
    await checkLoginStatus();
  };

  const logout = async () => {
    try {
      await authAPI.logout();
      setIsLoggedIn(false);
      setSubscriptionTier('free');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const checkSubscription = async () => {
    try {
      const token = getToken();
      if (!token) {
        setSubscriptionTier('free');
        return;
      }

      // Fetch from API
      const data = await subscriptionAPI.getSubscription();
      setSubscriptionTier(data.subscriptionTier || 'free');
    } catch (error) {
      console.error('Error checking subscription:', error);
      setSubscriptionTier('free');
    }
  };

  const subscribe = async (planId: string, isAnnual: boolean) => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please login first');
      }

      // Update via API
      const data = await subscriptionAPI.updateSubscription(planId, isAnnual);
      setSubscriptionTier(data.subscriptionTier);

      console.log(`Successfully subscribed to ${planId} plan (${isAnnual ? 'annual' : 'monthly'})`);
    } catch (error) {
      console.error('Error subscribing:', error);
      throw error;
    }
  };

  return (
    <SubscriptionContext.Provider value={{ subscriptionTier, isLoggedIn, login, logout, subscribe, checkSubscription }}>
      {children}
    </SubscriptionContext.Provider>
  )
}

