// API configuration
// For Android emulator, use 10.0.2.2 instead of localhost
// For physical device, use your computer's IP address
// You can set EXPO_PUBLIC_API_URL in your .env file
const getApiBaseUrl = () => {
  // Check for environment variable first
  if (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  // Default to localhost for web, will be replaced for mobile
  return 'http://localhost:3001/api';
};

const API_BASE_URL = getApiBaseUrl();

// Storage keys
const TOKEN_KEY = 'auth_token';

// Simple in-memory storage for React Native (in production, use AsyncStorage)
let tokenStorage: string | null = null;

// Get stored token
export const getToken = async (): Promise<string | null> => {
  // For web
  if (typeof window !== 'undefined' && window.localStorage) {
    return localStorage.getItem(TOKEN_KEY);
  }
  // For React Native - using in-memory storage for now
  // In production, install @react-native-async-storage/async-storage and use:
  // const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  // return await AsyncStorage.getItem(TOKEN_KEY);
  return tokenStorage;
};

// Store token
export const setToken = async (token: string): Promise<void> => {
  // For web
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.setItem(TOKEN_KEY, token);
    return;
  }
  // For React Native - using in-memory storage for now
  // In production, use AsyncStorage:
  // const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  // await AsyncStorage.setItem(TOKEN_KEY, token);
  tokenStorage = token;
};

// Remove token
export const removeToken = async (): Promise<void> => {
  // For web
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  // For React Native
  // const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  // await AsyncStorage.removeItem(TOKEN_KEY);
  tokenStorage = null;
};

// API request helper
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = await getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // For Android emulator, replace localhost with 10.0.2.2
  // For iOS simulator, localhost works fine
  let url = `${API_BASE_URL}${endpoint}`;
  if (url.includes('localhost') && typeof window === 'undefined') {
    // Check if we're on Android (React Native environment)
    try {
      const { Platform } = require('react-native');
      if (Platform?.OS === 'android') {
        url = url.replace('localhost', '10.0.2.2');
      }
    } catch {
      // Not in React Native environment, keep localhost
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Auth API
export const authAPI = {
  signup: async (email: string, password: string) => {
    const data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (data.token) {
      await setToken(data.token);
    }
    
    return data;
  },

  login: async (email: string, password: string) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (data.token) {
      await setToken(data.token);
    }
    
    return data;
  },

  getMe: async () => {
    return apiRequest('/auth/me');
  },

  logout: async () => {
    await removeToken();
  },
};

// Subscription API
export const subscriptionAPI = {
  getSubscription: async () => {
    return apiRequest('/subscription');
  },

  updateSubscription: async (planId: string, isAnnual: boolean) => {
    return apiRequest('/subscription', {
      method: 'POST',
      body: JSON.stringify({ planId, isAnnual }),
    });
  },
};

