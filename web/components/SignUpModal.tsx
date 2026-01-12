'use client';

import React, { useState } from 'react';

interface SignUpModalProps {
  visible: boolean;
  onClose: () => void;
  onSubscribe: (isAnnual: boolean) => void;
  isProcessing?: boolean;
}

export default function SignUpModal({ visible, onClose, onSubscribe, isProcessing = false }: SignUpModalProps) {
  const [email, setEmail] = useState('');
  const [isAnnual, setIsAnnual] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = () => {
    if (email.trim()) {
      onSubscribe(isAnnual);
    }
  };

  const handleClose = () => {
    setEmail('');
    setIsAnnual(false);
    onClose();
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md relative shadow-lg">
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center z-10"
        >
          <span className="text-3xl text-gray-600 font-light">×</span>
        </button>

        <h2 className="text-2xl font-bold text-black mb-2 text-center mt-2">Sign Up for Basic Plan</h2>
        <p className="text-lg text-red-600 mb-6 text-center font-semibold">Unlock World Cup History</p>

        <div className="flex gap-3 mb-5">
          <button
            onClick={() => setIsAnnual(false)}
            className={`flex-1 border-2 rounded-xl p-4 items-center bg-gray-50 ${
              !isAnnual ? 'border-red-600 bg-red-50' : 'border-gray-200'
            }`}
          >
            <p className="text-xs text-gray-600 mb-1.5">Monthly</p>
            <p className="text-2xl font-bold text-black">£3<span className="text-base font-normal">/mo</span></p>
          </button>
          <button
            onClick={() => setIsAnnual(true)}
            className={`flex-1 border-2 rounded-xl p-4 items-center bg-gray-50 relative ${
              isAnnual ? 'border-red-600 bg-red-50' : 'border-gray-200'
            }`}
          >
            <p className="text-xs text-gray-600 mb-1.5">Annual</p>
            <p className="text-2xl font-bold text-black">£30<span className="text-base font-normal">/yr</span></p>
            <p className="text-xs text-green-600 mt-1 font-semibold">Save £6</p>
          </button>
        </div>

        <div className="mb-5 space-y-2">
          <p className="text-sm text-gray-800">✓ Selected WC tournaments (1950-1982)</p>
          <p className="text-sm text-gray-800">✓ Detailed match analysis</p>
          <p className="text-sm text-gray-800">✓ Historical insights</p>
        </div>

        <div className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Email address"
            className={`w-full border-2 rounded-lg p-4 text-base bg-white text-black ${
              isFocused ? 'border-red-600' : 'border-gray-200'
            }`}
          />

          <button
            onClick={handleSubmit}
            disabled={!email.trim() || isProcessing}
            className={`w-full rounded-lg p-4 text-center ${
              !email.trim() || isProcessing
                ? 'bg-gray-300 opacity-60 cursor-not-allowed'
                : 'bg-red-600 cursor-pointer hover:opacity-90'
            }`}
          >
            <span className="text-lg font-bold text-white">
              {isProcessing ? 'Processing...' : 'Get Started'}
            </span>
          </button>

          <p className="text-xs text-gray-500 text-center leading-4">
            By signing up, you agree to our Terms of Service
          </p>
        </div>
      </div>
    </div>
  );
}

