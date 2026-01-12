'use client';

import Scoreboard from '@/components/Scoreboard';
import WCGrid from '@/components/WCGrid';
import { searchWCData } from '@/constants/wcData';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

export default function HomeScreen() {
  const router = useRouter();
  const { subscriptionTier } = useSubscription();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [scoreboardStats, setScoreboardStats] = useState({
    losses: 0,
    pivots: 0,
    wins: 0,
  });

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setSelectedYear(null);
      setScoreboardStats({ losses: 0, pivots: 0, wins: 0 });
      return;
    }

    const result = searchWCData(searchQuery, subscriptionTier);
    
    // Check if upgrade is required
    if (result.requiresUpgrade && result.matchedYear) {
      const tierName = result.requiredTier 
        ? result.requiredTier.charAt(0).toUpperCase() + result.requiredTier.slice(1)
        : 'Basic';
      
      const confirmed = window.confirm(
        `Access to the ${result.matchedYear} World Cup requires a ${tierName} plan or higher. Would you like to view subscription plans?`
      );
      
      if (confirmed) {
        router.push('/subscription');
        setSelectedYear(null);
        setScoreboardStats({ losses: 0, pivots: 0, wins: 0 });
      } else {
        setSelectedYear(null);
        setScoreboardStats({ losses: 0, pivots: 0, wins: 0 });
      }
      return;
    }

    setScoreboardStats({
      losses: result.losses,
      pivots: result.pivots,
      wins: result.wins,
    });
    setSelectedYear(result.matchedYear || null);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-black">
      {/* Header Section */}
      <div className="bg-red-600 flex justify-center items-center px-4 pt-8 pb-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-yellow-400 tracking-wider text-center">3L2W</h1>
          <p className="text-lg font-bold text-white mt-1.5 text-center opacity-95">Lions to Win</p>
        </div>
      </div>

      {/* Viewing Section */}
      <div className="flex-1 min-h-[250px] bg-white p-2.5 overflow-hidden">
        <WCGrid subscriptionTier={subscriptionTier} selectedYear={selectedYear} />
      </div>

      {/* Scoreboard Section */}
      <div className="bg-blue-700 flex justify-center px-4">
        <Scoreboard stats={scoreboardStats} selectedYear={selectedYear} />
      </div>

      {/* Search Section */}
      <div className="bg-black flex flex-row items-center px-4 py-2 pb-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Search (1950, Brazil, Brazil 1950)"
          className="flex-1 bg-white h-11 rounded-lg px-3 text-base text-black placeholder-gray-500"
        />
        <button
          onClick={handleSearch}
          className="bg-green-400 h-11 w-15 rounded-lg flex justify-center items-center ml-2 cursor-pointer hover:opacity-90"
        >
          <span className="text-lg font-bold text-black">GO</span>
        </button>
      </div>
    </div>
  );
}
