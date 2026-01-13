'use client';

import { WC_YEARS, getRequiredTierForYear, getWCData } from '@/constants/wcData';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import SignUpModal from './SignUpModal';

interface WCButtonGridProps {
  subscriptionTier?: string;
  selectedYear?: number | null;
}

export default function WCButtonGrid({ subscriptionTier: propTier, selectedYear }: WCButtonGridProps) {
  const router = useRouter();
  const { subscribe, subscriptionTier: hookTier } = useSubscription();
  const subscriptionTier = propTier || hookTier;
  const gridRef = useRef<HTMLDivElement>(null);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [clickedYear, setClickedYear] = useState<number | null>(null);

  // Scroll to selected year or 1966 on mount/update
  useEffect(() => {
    const yearToScroll = selectedYear || 1966;
    const index = WC_YEARS.indexOf(yearToScroll);
    if (index >= 0 && gridRef.current) {
      const buttonElement = gridRef.current.querySelector(`[data-year="${yearToScroll}"]`);
      if (buttonElement) {
        buttonElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [selectedYear]);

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

  const getAccessibleYears = () => {
    switch (subscriptionTier) {
      case 'free':
        return [1966];
      case 'basic':
        return WC_YEARS.filter(y => y >= 1950 && y <= 1982);
      case 'standard':
        return WC_YEARS.filter(y => y >= 1986 && y <= 2006);
      case 'premium':
        return WC_YEARS.filter(y => y >= 2010 && y <= 2026);
      default:
        return [1966];
    }
  };

  const accessibleYears = getAccessibleYears();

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
        {WC_YEARS.map((year) => {
          const isAccessible = accessibleYears.includes(year);
          const isLocked = !isAccessible;
          const is1966 = year === 1966;
          const isSelected = selectedYear === year;
          const wcData = getWCData(year, subscriptionTier);
          const host = wcData?.venue || '';
          const requiredTier = getRequiredTierForYear(year);
          const planColor = planColors[requiredTier] || planColors['premium'];
          
          return (
            <button
              key={year}
              data-year={year}
              onClick={() => handleWCButtonPress(year, isAccessible)}
              className={`
                w-full h-24 rounded-md justify-center items-center relative overflow-hidden
                ${isLocked ? 'bg-gray-50 border-2.5' : 'bg-black border-1.5'}
                ${is1966 ? 'bg-yellow-400 border-2 border-orange-500' : ''}
                ${isSelected && !is1966 ? 'bg-blue-600 border-3 border-cyan-400' : ''}
                ${!isLocked && !is1966 && !isSelected ? 'border-white opacity-90' : ''}
                ${isLocked ? 'cursor-pointer hover:opacity-80' : 'cursor-pointer hover:opacity-90'}
                transition-all
              `}
              style={{
                borderColor: isLocked ? planColor.border : (is1966 ? '#FFA500' : (isSelected ? '#00BFFF' : '#FFFFFF')),
                backgroundColor: isLocked ? planColor.bg : (is1966 ? '#FFD700' : (isSelected ? '#4169E1' : '#000000')),
                boxShadow: isLocked ? `0 2px 4px ${planColor.border}40` : 'none',
              }}
            >
              <span className={`
                text-sm font-bold text-center
                ${isLocked ? 'text-gray-500 text-xs' : 'text-white'}
                ${is1966 ? 'text-black text-base' : ''}
              `} style={{ color: isLocked ? planColor.border : undefined }}>
                {year}
                {isLocked && ' 🔒'}
                {is1966 && ' 🏆'}
              </span>
              
              {/* Plan indicator badge - only show if locked (user doesn't have access) */}
              {!is1966 && isLocked && (
                <div
                  className="absolute top-1 right-1 rounded-full w-5 h-5 flex items-center justify-center border-2 border-white shadow-md"
                  style={{ backgroundColor: planColor.badge }}
                >
                  <span className="text-xs font-bold text-white">
                    {planNames[requiredTier]?.charAt(0) || requiredTier.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              
              {/* Plan label for locked boxes */}
              {isLocked && !is1966 && (
                <div className="absolute bottom-0.5 left-0 right-0 flex items-center justify-center">
                  <span className="text-xs font-bold uppercase tracking-wide" style={{ color: planColor.border }}>
                    {planNames[requiredTier] || requiredTier}
                  </span>
                </div>
              )}
              
              {host && (
                <span className={`
                  text-xs text-center mt-1 font-medium
                  ${isLocked ? 'text-gray-600 text-xs' : 'text-white'}
                  ${is1966 ? 'text-black font-semibold' : ''}
                `} style={{ color: isLocked ? planColor.border : undefined, opacity: isLocked ? 0.8 : 1 }}>
                  {host}
                </span>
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

