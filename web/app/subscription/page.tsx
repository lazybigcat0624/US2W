'use client';

import SubscriptionPlans from '@/components/SubscriptionPlans';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

export default function SubscriptionScreen() {
  const router = useRouter();
  const { subscriptionTier } = useSubscription();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [prevTier, setPrevTier] = useState(subscriptionTier);

  useEffect(() => {
    // Show success message when subscription tier changes
    if (subscriptionTier !== prevTier && subscriptionTier !== 'free') {
      const tierName = subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1);
      setMessage({ type: 'success', text: `Successfully subscribed to ${tierName} plan!` });
      setPrevTier(subscriptionTier);
      
      setTimeout(() => {
        router.push('/');
      }, 2000);
    }
  }, [subscriptionTier, prevTier, router]);

  return (
    <div className="flex flex-col min-h-screen bg-black">
      {/* Header */}
      <div className="bg-red-600 pt-8 px-4 flex flex-row justify-center items-center relative">
        <button
          onClick={() => router.back()}
          className="absolute left-4 p-2.5 z-10 min-w-[44px] min-h-[44px] flex items-center justify-center"
        >
          <span className="text-white text-lg font-bold">←</span>
        </button>
        <h1 className="text-2xl font-bold text-yellow-400 flex-1 text-center py-2.5">Plans</h1>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 overflow-auto">
        {message && (
          <div className={`p-4 rounded-lg mb-5 ${
            message.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          }`}>
            <p className="text-white text-base font-semibold text-center">{message.text}</p>
          </div>
        )}

        <SubscriptionPlans />
      </div>
    </div>
  );
}

