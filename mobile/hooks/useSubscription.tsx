import { SubscriptionContextType, SubscriptionTier } from "@/constants/types";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";

const SUBSCRIPTION_KEY = 'subscription_tier';
const SUBSCRIPTION_EXPIRY_KEY = 'subscription_expiry';
const USER_LOGGED_IN_KEY = 'user_logged_in';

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

  const storage = {
    async getItem(key: string): Promise<string | null> {
      if (Platform.OS === 'web') {
        return await AsyncStorage.getItem(key);
      } else {
        return await SecureStore.getItemAsync(key);
      }
    },
    async setItem(key: string, value: string): Promise<void> {
      if (Platform.OS === 'web') {
        return await AsyncStorage.setItem(key, value);
      } else {
        return await SecureStore.setItemAsync(key, value);
      }
    },
  };

  useEffect(() => {
    checkSubscription();
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      const loggedIn = await storage.getItem(USER_LOGGED_IN_KEY);
      setIsLoggedIn(loggedIn === 'true');
    } catch (error) {
      console.error('Error checking login status:', error);
      setIsLoggedIn(false);
    }
  };

  const login = async (email: string) => {
    try {
      await storage.setItem(USER_LOGGED_IN_KEY, 'true');
      setIsLoggedIn(true);
      console.log(`User logged in: ${email}`);
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await storage.setItem(USER_LOGGED_IN_KEY, 'false');
      setIsLoggedIn(false);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const checkSubscription = async () => {
    try {
      const tier = await storage.getItem(SUBSCRIPTION_KEY);
      const expiry = await storage.getItem(SUBSCRIPTION_EXPIRY_KEY);

      if (tier && expiry) {
        const expiryDate = new Date(expiry);
        if (expiryDate > new Date()) {
          setSubscriptionTier(tier as SubscriptionTier);
          return;
        }
      }

      setSubscriptionTier('free');
      await storage.setItem(SUBSCRIPTION_KEY, 'free');
    } catch (error) {
      console.error('Error checking subscription:', error);
      setSubscriptionTier('free');
    }
  };

  const subscribe = async (planId: string, isAnnual: boolean) => {
    try {
      // For now, just store the subscription locally
      // In production, this would call the payment service
      const tier = planId as SubscriptionTier;

      const expiryDate = new Date();
      if (isAnnual) {
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      } else {
        expiryDate.setMonth(expiryDate.getMonth() + 1);
      }

      await storage.setItem(SUBSCRIPTION_KEY, tier);
      await storage.setItem(SUBSCRIPTION_EXPIRY_KEY, expiryDate.toISOString());
      
      // Auto-login when subscribing
      if (!isLoggedIn) {
        await storage.setItem(USER_LOGGED_IN_KEY, 'true');
        setIsLoggedIn(true);
      }

      setSubscriptionTier(tier);

      console.log(`Successfully subscribed to ${tier} plan (${isAnnual ? 'annual' : 'monthly'})`);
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