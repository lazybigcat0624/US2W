'use client';

import { WC_YEARS, getRequiredTierForYear, getWCData, WC_DATA } from '@/constants/wcData';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import SignUpModal from './SignUpModal';

interface WCButtonGridProps {
  subscriptionTier?: string;
  selectedYears?: number[];
  hasActiveSearch?: boolean;
}

// Helper function to check if user has access (matches mobile logic)
const hasAccess = (userTier: string, requiredTier: string): boolean => {
  const tierOrder = ['free', 'basic', 'standard', 'premium'];
  const userIndex = tierOrder.indexOf(userTier);
  const requiredIndex = tierOrder.indexOf(requiredTier);
  return userIndex >= requiredIndex;
};

export default function WCButtonGrid({ subscriptionTier: propTier, selectedYears = [], hasActiveSearch = false }: WCButtonGridProps) {
  const router = useRouter();
  const { subscribe, subscriptionTier: hookTier } = useSubscription();
  const subscriptionTier = propTier || hookTier;
  const gridRef = useRef<HTMLDivElement>(null);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [clickedYear, setClickedYear] = useState<number | null>(null);

  // Scroll to first selected year or 1966 on mount/update
  useEffect(() => {
    const yearToScroll = selectedYears.length > 0 ? selectedYears[0] : 1966;
    const index = WC_YEARS.indexOf(yearToScroll);
    if (index >= 0 && gridRef.current) {
      const buttonElement = gridRef.current.querySelector(`[data-year="${yearToScroll}"]`);
      if (buttonElement) {
        buttonElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [selectedYears]);

  const handleWCButtonPress = (year: number, isAccessible: boolean) => {
    if (isAccessible) {
      router.push(`/wc-detail?year=${year}`);
    } else {
      setClickedYear(year);
      setShowSignUpModal(true);
    }
  };

  const handleSubscribe = async (isAnnual: boolean) => {
    setIsProcessing(true);
    try {
      // Determine which plan to subscribe to based on the clicked year
      if (clickedYear) {
        const requiredTier = getRequiredTierForYear(clickedYear);
        await subscribe(requiredTier, isAnnual);
      } else {
        await subscribe('basic', isAnnual);
      }
      setShowSignUpModal(false);
      setClickedYear(null);
    } catch (error) {
      console.error('Error subscribing:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Filter data based on search state (matches mobile logic):
  // - If there are selected years, show only those
  // - If there's an active search but no matches, show nothing
  // - If there's no active search, show all
  const displayData = selectedYears.length > 0
    ? selectedYears
        .map(year => WC_DATA[year])
        .filter(Boolean)
    : hasActiveSearch
    ? [] // Active search with no results - show nothing
    : Object.values(WC_DATA); // No search - show all

  // Plan colors
  const planColors: { [key: string]: { border: string; bg: string; badge: string } } = {
    'basic': { border: '#3B82F6', bg: 'rgba(59, 130, 246, 0.1)', badge: '#3B82F6' },
    'standard': { border: '#10B981', bg: 'rgba(16, 185, 129, 0.1)', badge: '#10B981' },
    'premium': { border: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)', badge: '#F59E0B' },
    'free': { border: '#FFD700', bg: 'rgba(255, 215, 0, 0.2)', badge: '#FFD700' },
  };

  const planNames: { [key: string]: string } = {
    'basic': 'Basic',
    'standard': 'Standard',
    'premium': 'Premium',
    'free': 'Free'
  };

  return (
    <div className="flex-1 bg-white p-2 overflow-auto" ref={gridRef}>
      <div className="grid grid-cols-3 gap-2 p-2">
        {displayData.map((item) => {
          const year = item.year;
          const is1966 = year === 1966;
          const requiredTier = getRequiredTierForYear(year);
          // Check if user has access to this year
          const userHasAccess = is1966 ? true : hasAccess(subscriptionTier, requiredTier);
          const planColor = planColors[requiredTier] || planColors['premium'];
          
          return (
            <button
              key={year}
              data-year={year}
              onClick={() => handleWCButtonPress(year, userHasAccess)}
              className={`
                w-full aspect-square rounded-md justify-center items-center relative overflow-hidden
                ${!userHasAccess ? 'bg-gray-50 border-2.5' : 'bg-black border-1.5'}
                ${is1966 ? 'bg-yellow-400 border-2 border-orange-500' : ''}
                ${!userHasAccess && !is1966 ? 'cursor-pointer hover:opacity-80' : 'cursor-pointer hover:opacity-90'}
                transition-all
              `}
              style={{
                borderColor: !userHasAccess ? planColor.border : (is1966 ? '#FFA500' : '#FFFFFF'),
                backgroundColor: !userHasAccess ? planColor.bg : (is1966 ? '#FFD700' : '#000000'),
                boxShadow: !userHasAccess ? `0 2px 4px ${planColor.border}40` : 'none',
              }}
            >
              <span className={`
                text-sm font-bold text-center
                ${!userHasAccess ? 'text-gray-500 text-xs' : 'text-white'}
                ${is1966 ? 'text-black text-base' : ''}
              `} style={{ color: !userHasAccess ? planColor.border : undefined }}>
                {year}
              </span>
              
              <span className={`
                text-xs text-center mt-1 font-medium
                ${!userHasAccess ? 'text-gray-600 text-xs' : 'text-white'}
                ${is1966 ? 'text-black font-semibold' : ''}
              `} style={{ color: !userHasAccess ? planColor.border : undefined, opacity: !userHasAccess ? 0.8 : 1 }}>
                {item.venue}
              </span>
              
              {/* Plan badge - only show if user doesn't have access (locked) */}
              {!userHasAccess && (
                <div
                  className="absolute top-0 right-0 rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow-md"
                  style={{ 
                    backgroundColor: planColor.border,
                    transform: 'translate(25%, -25%)'
                  }}
                >
                  <span className="text-xs font-bold text-white">
                    {is1966 ? '🏆' : planNames[requiredTier]?.charAt(0) || requiredTier.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
      <SignUpModal
        visible={showSignUpModal}
        onClose={() => {
          setShowSignUpModal(false);
          setClickedYear(null);
        }}
        onSubscribe={handleSubscribe}
        isProcessing={isProcessing}
      />
    </div>
  );
}

