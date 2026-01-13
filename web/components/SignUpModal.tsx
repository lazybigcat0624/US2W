'use client';

import { useSubscription } from '@/hooks/useSubscription';
import { authAPI } from '@/lib/api';
import React, { useState, useEffect } from 'react';
import SubscriptionPlans from './SubscriptionPlans';

interface SignUpModalProps {
  visible: boolean;
  onClose: () => void;
  onSubscribe?: (isAnnual: boolean) => void;
  isProcessing?: boolean;
}

export default function SignUpModal({ visible, onClose, onSubscribe, isProcessing = false }: SignUpModalProps) {
  const { isLoggedIn, login, subscriptionTier, checkLoginStatus } = useSubscription();
  const [isLoginMode, setIsLoginMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthProcessing, setIsAuthProcessing] = useState(false);
  const [error, setError] = useState('');
  const [showLoginSignup, setShowLoginSignup] = useState(true);
  const [prevSubscriptionTier, setPrevSubscriptionTier] = useState(subscriptionTier);

  useEffect(() => {
    if (visible) {
      setShowLoginSignup(!isLoggedIn);
      setPrevSubscriptionTier(subscriptionTier);
      setError('');
    }
  }, [visible, isLoggedIn, subscriptionTier]);

  // Close modal when subscription is successful
  useEffect(() => {
    if (visible && !showLoginSignup && subscriptionTier !== 'free' && subscriptionTier !== prevSubscriptionTier) {
      // Subscription was successful
      setTimeout(() => {
        handleClose();
      }, 1000);
    }
  }, [subscriptionTier, prevSubscriptionTier, visible, showLoginSignup]);

  const handleLoginSignup = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsAuthProcessing(true);
    setError('');

    try {
      if (isLoginMode) {
        // Login
        await authAPI.login(email, password);
      } else {
        // Signup
        await authAPI.signup(email, password);
      }
      
      // Update login status
      await login(email);
      await checkLoginStatus();
      setShowLoginSignup(false);
    } catch (error: any) {
      console.error('Auth error:', error);
      setError(error.message || 'Failed to authenticate. Please try again.');
    } finally {
      setIsAuthProcessing(false);
    }
  };

  const handleSubscribe = async (isAnnual: boolean) => {
    if (onSubscribe) {
      onSubscribe(isAnnual);
    }
  };

  const handleClose = () => {
    setEmail('');
    setPassword('');
    setIsLoginMode(false);
    setError('');
    setShowLoginSignup(true);
    onClose();
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md relative shadow-lg max-h-[90vh] overflow-y-auto">
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center z-10"
        >
          <span className="text-3xl text-gray-600 font-light">×</span>
        </button>

        {showLoginSignup ? (
          <>
            <h2 className="text-2xl font-bold text-black mb-2 text-center mt-2">Sign Up / Login</h2>
            <p className="text-lg text-red-600 mb-6 text-center font-semibold">Unlock World Cup History</p>

            {/* Mode Toggle */}
            <div className="flex flex-row mb-4 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => {
                  setIsLoginMode(false);
                  setError('');
                }}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-colors ${
                  !isLoginMode
                    ? 'bg-red-600 text-white'
                    : 'text-gray-600'
                }`}
              >
                Sign Up
              </button>
              <button
                onClick={() => {
                  setIsLoginMode(true);
                  setError('');
                }}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-colors ${
                  isLoginMode
                    ? 'bg-red-600 text-white'
                    : 'text-gray-600'
                }`}
              >
                Login
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600 text-center">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                placeholder="Email address"
                className={`w-full border-2 rounded-lg p-4 text-base bg-white text-black ${
                  emailFocused ? 'border-red-600' : 'border-gray-200'
                }`}
              />

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  placeholder="Password"
                  className={`w-full border-2 rounded-lg p-4 pr-12 text-base bg-white text-black ${
                    passwordFocused ? 'border-red-600' : 'border-gray-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>

              <button
                onClick={handleLoginSignup}
                disabled={!email.trim() || !password.trim() || isAuthProcessing || isProcessing}
                className={`w-full rounded-lg p-4 text-center ${
                  (!email.trim() || !password.trim() || isAuthProcessing || isProcessing)
                    ? 'bg-gray-300 opacity-60 cursor-not-allowed'
                    : 'bg-red-600 cursor-pointer hover:opacity-90'
                }`}
              >
                <span className="text-lg font-bold text-white">
                  {isAuthProcessing ? 'Processing...' : (isLoginMode ? 'Login' : 'Sign Up')}
                </span>
              </button>

              <p className="text-xs text-gray-500 text-center leading-4">
                By signing up, you agree to our Terms of Service
              </p>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-black mb-2 text-center mt-2">Choose Your Plan</h2>
            <p className="text-lg text-red-600 mb-6 text-center font-semibold">Unlock World Cup History</p>
            <SubscriptionPlans />
          </>
        )}
      </div>
    </div>
  );
}

