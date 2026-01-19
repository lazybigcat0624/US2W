'use client';

import Scoreboard from '@/components/Scoreboard';
import WCGrid from '@/components/WCGrid';
import { WC_DATA } from '@/constants/wcData';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';

type WCDATASEARCHTYPE = {
  losses: number;
  pivots: number;
  wins: number;
  matchedYears: number[];
};

export default function HomeScreen() {
  const router = useRouter();
  const { subscriptionTier } = useSubscription();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [scoreboardStats, setScoreboardStats] = useState({
    losses: 0,
    pivots: 0,
    wins: 0,
  });

  const searchWCData = (query: string): WCDATASEARCHTYPE => {
    const lowerQuery = query.toLowerCase().trim();

    if (!lowerQuery) {
      return {
        losses: 0,
        pivots: 0,
        wins: 0,
        matchedYears: [],
      };
    }

    const matchedYears: number[] = [];
    let totalLosses = 0;
    let totalPivots = 0;
    let totalWins = 0;

    // Extract any digits from query (for partial year matches like "198" matching 1982, 1986)
    const digitMatch = query.match(/\d+/);
    const hasDigits = digitMatch !== null;
    const digitString = digitMatch ? digitMatch[0] : '';

    // Extract venue text (query without digits)
    const venueText = lowerQuery.replace(/\d+/g, '').trim();

    // If query contains digits, search for years containing those digits
    if (hasDigits) {
      for (const year of Object.keys(WC_DATA).map(Number)) {
        const yearString = year.toString();
        // Check if year contains the digit string (e.g., "198" matches 1982, 1986)
        if (yearString.includes(digitString)) {
          const matchedData = WC_DATA[year];

          // If there's also venue text, verify it matches
          if (venueText) {
            const venueLower = matchedData.venue.toLowerCase();
            if (venueLower.includes(venueText)) {
              // Both year and venue match
              if (!matchedYears.includes(year)) {
                matchedYears.push(year);
                totalLosses += matchedData.losses.length;
                totalPivots += matchedData.pivots.length;
                totalWins += matchedData.wins.length;
              }
            }
          } else {
            // Only year digits provided, add match
            if (!matchedYears.includes(year)) {
              matchedYears.push(year);
              totalLosses += matchedData.losses.length;
              totalPivots += matchedData.pivots.length;
              totalWins += matchedData.wins.length;
            }
          }
        }
      }
    }

    // If no year matches found or query doesn't contain digits, search by venue
    if (matchedYears.length === 0 || !hasDigits) {
      for (const data of Object.values(WC_DATA)) {
        const venueLower = data.venue.toLowerCase();
        // Check if venue contains the query (or venue text if digits were present)
        const searchText = venueText || lowerQuery;
        if (venueLower.includes(searchText)) {
          // Avoid duplicates if year was already matched
          if (!matchedYears.includes(data.year)) {
            matchedYears.push(data.year);
            totalLosses += data.losses.length;
            totalPivots += data.pivots.length;
            totalWins += data.wins.length;
          }
        }
      }
    }

    return {
      losses: totalLosses,
      pivots: totalPivots,
      wins: totalWins,
      matchedYears: matchedYears,
    };
  };

  const performSearch = (query: string) => {
    if (!query.trim()) {
      setSelectedYears([]);
      setScoreboardStats({ losses: 0, pivots: 0, wins: 0 });
      return;
    }

    const result = searchWCData(query);

    // Update scoreboard with the sum of array sizes (lengths) from all matched WC boxes
    setScoreboardStats({
      losses: result.losses,
      pivots: result.pivots,
      wins: result.wins,
    });
    setSelectedYears(result.matchedYears);
  };

  // Real-time search - updates whenever search query changes
  useEffect(() => {
    performSearch(searchQuery);
  }, [searchQuery]);

  const handleSearch = () => {
    performSearch(searchQuery);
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
        <WCGrid subscriptionTier={subscriptionTier} selectedYears={selectedYears} hasActiveSearch={searchQuery.trim().length > 0} />
      </div>

      {/* Scoreboard Section */}
      <div className="bg-blue-700 flex justify-center px-4">
        <Scoreboard stats={scoreboardStats} selectedYear={selectedYears.length === 1 ? selectedYears[0] : null} />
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
