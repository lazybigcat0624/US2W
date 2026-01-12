'use client';

import { useRouter } from 'next/navigation';
import React from 'react';

interface ScoreboardProps {
  stats: {
    losses: number;
    pivots: number;
    wins: number;
  };
  selectedYear?: number | null;
}

export default function Scoreboard({ stats, selectedYear }: ScoreboardProps) {
  const router = useRouter();

  const handleLossesPress = () => {
    if (stats.losses > 0) {
      router.push(`/wc-detail?year=${selectedYear || ''}`);
    }
  };

  const handlePivotsPress = () => {
    if (stats.pivots > 0) {
      router.push(`/wc-detail?year=${selectedYear || ''}`);
    }
  };

  const handleWinsPress = () => {
    if (stats.wins > 0) {
      router.push(`/wc-detail?year=${selectedYear || ''}`);
    }
  };

  return (
    <div className="flex flex-row justify-around items-center flex-1 py-2">
      {/* First L - Cyan, Right-facing (Losses) */}
      <button
        onClick={handleLossesPress}
        disabled={stats.losses === 0}
        className={`flex flex-col items-center flex-1 justify-center px-1 ${
          stats.losses > 0 ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed opacity-50'
        }`}
      >
        <span className="text-4xl font-semibold mb-1 text-cyan-400">L</span>
        <span className="text-2xl font-bold text-white mb-1 min-h-[24px]">{stats.losses}</span>
        <span className="text-xs text-white text-center font-semibold leading-tight px-0.5">
          WC Losses/Failures
        </span>
      </button>

      {/* Second L - Orange, Left-facing (Pivots) */}
      <button
        onClick={handlePivotsPress}
        disabled={stats.pivots === 0}
        className={`flex flex-col items-center flex-1 justify-center px-1 ${
          stats.pivots > 0 ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed opacity-50'
        }`}
      >
        <span className="text-4xl font-semibold mb-1 text-orange-500 scale-x-[-1]">L</span>
        <span className="text-2xl font-bold text-white mb-1 min-h-[24px]">{stats.pivots}</span>
        <span className="text-xs text-white text-center font-semibold leading-tight px-0.5">
          WC Iterations/Pivots
        </span>
      </button>

      {/* W - Yellow (Wins) */}
      <button
        onClick={handleWinsPress}
        disabled={stats.wins === 0}
        className={`flex flex-col items-center flex-1 justify-center px-1 ${
          stats.wins > 0 ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed opacity-50'
        }`}
      >
        <span className="text-4xl font-semibold mb-1 text-yellow-400">W</span>
        <span className="text-2xl font-bold text-white mb-1 min-h-[24px]">{stats.wins}</span>
        <span className="text-xs text-white text-center font-semibold leading-tight px-0.5">
          WC Wins/Successes
        </span>
      </button>
    </div>
  );
}

