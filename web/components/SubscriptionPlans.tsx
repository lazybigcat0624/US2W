'use client';

import { useSubscription } from '@/hooks/useSubscription';
import React, { useState } from 'react';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    features: ['1966 World Cup win information only'],
  },
  {
    id: 'basic',
    name: 'Basic',
    monthlyPrice: 3,
    annualPrice: 30,
    features: [
      'Selected WC tournaments (1950-1982)',
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    monthlyPrice: 5,
    annualPrice: 48,
    features: [
      'Additional tournaments (1986-2006)',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    monthlyPrice: 8,
    annualPrice: 72,
    features: [
      'Recent WCs (2010-2026)',
    ],
  },
];

export default function SubscriptionPlans() {
  const { subscribe, subscriptionTier } = useSubscription();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const handleSubscribe = async (planId: string, isAnnual: boolean) => {
    if (planId === 'free') return;
    
    // Prevent repurchasing the exact same plan
    if (subscriptionTier === planId) {
      return;
    }
    
    setIsProcessing(`${planId}-${isAnnual ? 'annual' : 'monthly'}`);
    try {
      await subscribe(planId, isAnnual);
      // Success message will be handled by parent component
    } catch (error) {
      console.error('Error subscribing:', error);
      alert('Failed to subscribe. Please try again.');
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4 p-3">
        {PLANS.map((plan) => {
          const isCurrentPlan = subscriptionTier === plan.id;
          const processingKey = `${plan.id}-monthly`;
          const processingAnnualKey = `${plan.id}-annual`;
          
          return (
            <div 
              key={plan.id} 
              className={`bg-[#121A2A] rounded-xl p-5 border-2 ${
                isCurrentPlan ? 'border-yellow-400' : 'border-transparent'
              }`}
            >
              <div className="flex flex-row justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-yellow-400">{plan.name}</h3>
                {isCurrentPlan && (
                  <span className="bg-green-500 text-white px-3 py-1 rounded-xl text-xs font-bold">
                    Current
                  </span>
                )}
              </div>

              <div className="flex flex-row mb-4 gap-3">
                <div className="flex-1 flex flex-col items-center justify-between gap-5">
                  <div className="w-full flex flex-col items-center">
                    <p className="text-sm text-white mb-1">Monthly</p>
                    <p className="text-3xl font-bold text-white">
                      £{plan.monthlyPrice}
                      {plan.monthlyPrice > 0 && <span className="text-base font-normal">/mo</span>}
                    </p>
                  </div>
                  {plan.monthlyPrice > 0 && (
                    <button
                      onClick={() => handleSubscribe(plan.id, false)}
                      disabled={isCurrentPlan || isProcessing !== null}
                      className={`py-2.5 px-4 rounded-lg w-full items-center ${
                        isCurrentPlan
                          ? 'bg-gray-600 cursor-not-allowed'
                          : 'bg-[#11BFA6] cursor-pointer hover:opacity-90'
                      } ${isProcessing === processingKey ? 'opacity-60' : ''}`}
                    >
                      <span className="text-base font-semibold text-black">
                        {isProcessing === processingKey ? 'Processing...' : isCurrentPlan ? 'Current Plan' : 'Subscribe'}
                      </span>
                    </button>
                  )}
                </div>

                {plan.monthlyPrice > 0 && (
                  <div className="flex-1 flex flex-col items-center justify-between gap-5">
                    <div className="w-full flex flex-col items-center relative">
                      <p className="text-sm text-white mb-1">Annual</p>
                      <div className="relative w-full flex flex-col items-center">
                        <p className="text-3xl font-bold text-white">
                          £{plan.annualPrice}
                          <span className="text-base font-normal">/yr</span>
                        </p>
                        <span className="absolute -top-1 right-0 text-xs text-green-500 font-semibold">
                          - £{plan.monthlyPrice * 12 - plan.annualPrice}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleSubscribe(plan.id, true)}
                      disabled={isCurrentPlan || isProcessing !== null}
                      className={`py-2.5 px-4 rounded-lg w-full items-center ${
                        isCurrentPlan
                          ? 'bg-gray-600 cursor-not-allowed'
                          : 'bg-[#69E6D3] cursor-pointer hover:opacity-90'
                      } ${isProcessing === processingAnnualKey ? 'opacity-60' : ''}`}
                    >
                      <span className="text-base font-semibold text-black">
                        {isProcessing === processingAnnualKey ? 'Processing...' : isCurrentPlan ? 'Current Plan' : 'Subscribe'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-600">
                {plan.features.map((feature, index) => (
                  <p key={index} className="text-sm text-white mb-2 leading-5">
                    ✓ {feature}
                  </p>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

