const API_BASE_URL = 'https://3l2w.vercel.app';

// Storage keys
const TOKEN_KEY = 'auth_token';

// Get stored token
export const getToken = async (): Promise<string | null> => {
  // For web - use localStorage
  if (typeof window !== 'undefined' && window.localStorage) {
    return localStorage.getItem(TOKEN_KEY);
  }
  
  // For React Native - use AsyncStorage
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.warn('AsyncStorage not available, token will not persist:', error);
    return null;
  }
};

// Store token
export const setToken = async (token: string): Promise<void> => {
  // For web - use localStorage
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.setItem(TOKEN_KEY, token);
    return;
  }
  
  // For React Native - use AsyncStorage
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.warn('AsyncStorage not available, token will not persist:', error);
  }
};

// Remove token
export const removeToken = async (): Promise<void> => {
  // For web - use localStorage
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  
  // For React Native - use AsyncStorage
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.warn('AsyncStorage not available:', error);
  }
};

// API request helper
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // For Android emulator, replace localhost with 10.0.2.2
  // For iOS simulator, localhost works fine
  // Note: Next.js API routes are at /api/*, so we prepend /api to the endpoint
  let url = `${API_BASE_URL}/api${endpoint}`;
  if (url.includes('localhost')) {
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

  updateEmail: async (newEmail: string) => {
    return apiRequest('/auth/update-email', {
      method: 'PUT',
      body: JSON.stringify({ email: newEmail }),
    });
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    return apiRequest('/auth/update-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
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

