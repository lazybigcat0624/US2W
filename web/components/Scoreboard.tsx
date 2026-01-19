'use client';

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
  return (
    <div className="flex flex-row justify-around items-center flex-1 py-2 px-4">
      {/* First L - Cyan, Right-facing (Losses) */}
      <div className={`flex flex-col items-center flex-1 justify-center px-1 ${
        stats.losses > 0 ? 'cursor-pointer hover:opacity-80' : 'opacity-50'
      }`}>
        <div className="border-2 border-white rounded px-2.5 py-1.5 mb-3 flex items-center justify-center min-w-[40px] min-h-[40px]">
          <span className="text-4xl font-semibold text-cyan-400">L</span>
        </div>
        <span className="text-2xl font-bold text-white mb-1 min-h-[24px]">{stats.losses}</span>
        <span className="text-xs text-white text-center font-semibold leading-tight px-0.5" style={{ lineHeight: '12px' }}>
          WC Losses/Failures
        </span>
      </div>

      {/* Second L - Orange, Left-facing (Pivots) */}
      <div className={`flex flex-col items-center flex-1 justify-center px-1 ${
        stats.pivots > 0 ? 'cursor-pointer hover:opacity-80' : 'opacity-50'
      }`}>
        <div className="border-2 border-white rounded px-2.5 py-1.5 mb-3 flex items-center justify-center min-w-[40px] min-h-[40px]">
          <span className="text-4xl font-semibold text-orange-500" style={{ transform: 'scaleX(-1)' }}>L</span>
        </div>
        <span className="text-2xl font-bold text-white mb-1 min-h-[24px]">{stats.pivots}</span>
        <span className="text-xs text-white text-center font-semibold leading-tight px-0.5" style={{ lineHeight: '12px' }}>
          WC Iterations/Pivots
        </span>
      </div>

      {/* W - Yellow (Wins) */}
      <div className={`flex flex-col items-center flex-1 justify-center px-1 ${
        stats.wins > 0 ? 'cursor-pointer hover:opacity-80' : 'opacity-50'
      }`}>
        <div className="border-2 border-white rounded px-2.5 py-1.5 mb-3 flex items-center justify-center min-w-[40px] min-h-[40px]">
          <span className="text-4xl font-semibold text-yellow-400">W</span>
        </div>
        <span className="text-2xl font-bold text-white mb-1 min-h-[24px]">{stats.wins}</span>
        <span className="text-xs text-white text-center font-semibold leading-tight px-0.5" style={{ lineHeight: '12px' }}>
          WC Wins/Successes
        </span>
      </div>
    </div>
  );
}

