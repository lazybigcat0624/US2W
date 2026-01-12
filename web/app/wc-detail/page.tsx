'use client';

import { getWCData } from '@/constants/wcData';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';

export default function WCDetailScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const yearParam = searchParams.get('year');
  const { subscriptionTier } = useSubscription();
  const [wcData, setWcData] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState<'losses' | 'pivots' | 'wins' | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (yearParam) {
      const data = getWCData(parseInt(yearParam), subscriptionTier);
      setWcData(data);
    }
  }, [yearParam, subscriptionTier]);

  useEffect(() => {
    if (modalVisible) {
      setIsAnimating(true);
    } else {
      setIsAnimating(false);
    }
  }, [modalVisible]);

  if (!wcData) {
    return (
      <div className="flex flex-col min-h-screen bg-black items-center justify-center">
        <p className="text-white text-lg text-center mt-12">Loading...</p>
      </div>
    );
  }

  const year = yearParam || '';

  return (
    <div className="flex flex-col min-h-screen bg-black">
      {/* Header */}
      <div className="bg-red-600 pt-8 px-4 flex flex-row justify-center items-center relative z-5">
        <button
          onClick={() => router.back()}
          className="absolute left-4 p-2.5 z-10 min-w-[44px] min-h-[44px] flex items-center justify-center"
        >
          <span className="text-white text-lg font-bold">←</span>
        </button>
        <h1 className="text-2xl font-bold text-yellow-400 flex-1 text-center py-2.5">{year} World Cup</h1>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-auto">
        {/* Venue Card */}
        {wcData.venue && (
          <div className="bg-[#121A2A] rounded-xl p-5 mb-5 border border-[#1E293B]">
            <p className="text-sm text-[#69E6D3] mb-1.5 font-semibold">📍 Host Nation</p>
            <p className="text-2xl font-bold text-white">{wcData.venue}</p>
          </div>
        )}

        {/* Dates */}
        {wcData.dates && (
          <div className="bg-[#121A2A] rounded-xl p-5 mb-5 border border-[#1E293B]">
            <p className="text-sm text-[#69E6D3] mb-1.5 font-semibold">📅 Dates</p>
            <p className="text-2xl font-bold text-white">{wcData.dates}</p>
          </div>
        )}

        {/* Matches */}
        {wcData.matches && wcData.matches.length > 0 && (
          <div className="bg-[#121A2A] rounded-xl p-5 mb-5 border border-[#1E293B]">
            <h2 className="text-xl font-bold text-yellow-400 mb-4">Matches</h2>
            {wcData.matches.map((match: string, index: number) => (
              <div key={index} className="flex flex-row items-start mb-3.5">
                <div className="w-2 h-2 rounded-full bg-yellow-400 mt-1.5 mr-3" />
                <p className="flex-1 text-base text-white leading-6">{match}</p>
              </div>
            ))}
          </div>
        )}

        {/* Goals */}
        {wcData.goals && (
          <div className="bg-[#121A2A] rounded-xl p-5 mb-5 border border-[#1E293B]">
            <p className="text-sm text-[#69E6D3] mb-1.5 font-semibold">⚽ Goals</p>
            <p className="text-2xl font-bold text-white">{wcData.goals}</p>
          </div>
        )}

        {/* Synopsis */}
        {wcData.synopsis && (
          <div className="bg-[#121A2A] rounded-xl p-5 mb-5 border border-[#1E293B]">
            <h2 className="text-xl font-bold text-yellow-400 mb-4">Synopsis</h2>
            <p className="text-base text-white leading-6">{wcData.synopsis}</p>
          </div>
        )}

        {/* Clickable Boxes */}
        <div className="flex flex-row justify-between mb-5 gap-4">
          {/* Cyan L Box - Losses */}
          <button
            onClick={() => wcData.losses && wcData.losses.length > 0 && setModalVisible('losses')}
            disabled={!wcData.losses || wcData.losses.length === 0}
            className={`flex-1 aspect-square rounded-xl justify-center items-center border-2 min-h-[70px] ${
              (!wcData.losses || wcData.losses.length === 0) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:opacity-80'
            }`}
            style={{ backgroundColor: '#121A2A', borderColor: '#1E293B' }}
          >
            <span className="text-4xl font-bold text-cyan-400">L</span>
          </button>

          {/* Orange J Box - Pivots */}
          <button
            onClick={() => wcData.pivots && wcData.pivots.length > 0 && setModalVisible('pivots')}
            disabled={!wcData.pivots || wcData.pivots.length === 0}
            className={`flex-1 aspect-square rounded-xl justify-center items-center border-2 min-h-[70px] ${
              (!wcData.pivots || wcData.pivots.length === 0) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:opacity-80'
            }`}
            style={{ backgroundColor: '#121A2A', borderColor: '#1E293B' }}
          >
            <span className="text-4xl font-bold text-orange-500">J</span>
          </button>

          {/* Yellow W Box - Wins */}
          <button
            onClick={() => wcData.wins && wcData.wins.length > 0 && setModalVisible('wins')}
            disabled={!wcData.wins || wcData.wins.length === 0}
            className={`flex-1 aspect-square rounded-xl justify-center items-center border-2 min-h-[70px] ${
              (!wcData.wins || wcData.wins.length === 0) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:opacity-80'
            }`}
            style={{ backgroundColor: '#121A2A', borderColor: '#1E293B' }}
          >
            <span className="text-4xl font-bold text-yellow-400">W</span>
          </button>
        </div>

        {/* Performance Summary */}
        <div className="bg-[#121A2A] rounded-xl p-5 mb-5 border border-[#1E293B]">
          <h2 className="text-base text-[#69E6D3] mb-4 font-semibold">Performance Overview</h2>
          <div className="flex flex-row justify-around items-center">
            <div className="flex-1 flex items-center flex-col">
              <p className="text-3xl font-bold text-yellow-400 mb-1">{wcData.wins?.length || 0}</p>
              <p className="text-sm text-white opacity-80">Wins</p>
            </div>
            <div className="w-px h-10 bg-[#1E293B]" />
            <div className="flex-1 flex items-center flex-col">
              <p className="text-3xl font-bold text-yellow-400 mb-1">{wcData.losses?.length || 0}</p>
              <p className="text-sm text-white opacity-80">Losses</p>
            </div>
            <div className="w-px h-10 bg-[#1E293B]" />
            <div className="flex-1 flex items-center flex-col">
              <p className="text-3xl font-bold text-yellow-400 mb-1">{wcData.pivots?.length || 0}</p>
              <p className="text-sm text-white opacity-80">Pivots</p>
            </div>
          </div>
        </div>

        {/* 2026 Campaign Path */}
        {year === '2026' && (
          <div className="bg-[#121A2A] rounded-xl p-5 mb-5 border border-[#1E293B]">
            <div className="flex flex-row items-center mb-4">
              <span className="text-2xl mr-2.5">🗓️</span>
              <h2 className="text-xl font-bold text-yellow-400">2026 Campaign Path</h2>
            </div>
            <div className="flex flex-row items-start mb-3.5">
              <div className="w-2 h-2 rounded-full bg-yellow-400 mt-1.5 mr-3" />
              <p className="flex-1 text-base text-white leading-6">Pre-tournament matches: Uruguay, Japan</p>
            </div>
            <div className="flex flex-row items-start mb-3.5">
              <div className="w-2 h-2 rounded-full bg-yellow-400 mt-1.5 mr-3" />
              <p className="flex-1 text-base text-white leading-6">Real-time updates will appear here during the tournament</p>
            </div>
          </div>
        )}

        {/* Tactical Options */}
        {wcData.tacticalOptions && wcData.tacticalOptions.length > 0 && (
          <div className="bg-[#121A2A] rounded-xl p-5 mb-5 border border-[#1E293B]">
            <div className="flex flex-row items-center mb-4">
              <span className="text-2xl mr-2.5">⚙️</span>
              <h2 className="text-xl font-bold text-yellow-400">Strategic Recommendations</h2>
            </div>
            {wcData.tacticalOptions.map((option: string, index: number) => (
              <div key={index} className="flex flex-row items-start mb-3.5">
                <div className="w-2 h-2 rounded-full bg-[#69E6D3] mt-1.5 mr-3" />
                <p className="flex-1 text-base text-white leading-6">{option}</p>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {(!wcData.wins || wcData.wins.length === 0) &&
         (!wcData.pivots || wcData.pivots.length === 0) &&
         (!wcData.losses || wcData.losses.length === 0) &&
         (!wcData.tacticalOptions || wcData.tacticalOptions.length === 0) && (
          <div className="bg-[#121A2A] rounded-xl p-10 items-center border border-[#1E293B]">
            <p className="text-5xl mb-4 text-center">📊</p>
            <p className="text-base text-white opacity-60 text-center">Detailed data available with subscription upgrade</p>
          </div>
        )}
      </div>

      {/* Losses Modal */}
      {modalVisible === 'losses' && (
        <div className="fixed inset-0 z-[1000] flex justify-end">
          <div
            className="absolute inset-0 bg-black bg-opacity-80"
            onClick={() => setModalVisible(null)}
          />
          <div
            className={`relative bg-[#121A2A] rounded-t-3xl max-h-[90%] border border-[#1E293B] z-[1001] w-full transition-transform duration-300 ${
              isAnimating ? 'translate-y-0' : 'translate-y-full'
            }`}
          >
            <div className="flex flex-row justify-between items-center p-5 border-b border-[#1E293B]">
              <h2 className="text-xl font-bold text-yellow-400 flex-1">ENGLAND LOSSES - WC {year}</h2>
              <button
                onClick={() => setModalVisible(null)}
                className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <span className="text-2xl text-white font-bold">✕</span>
              </button>
            </div>
            <div className="flex-1 p-5 overflow-auto max-h-[calc(90vh-80px)]">
              <p className="text-base text-white opacity-80 mb-4 italic">Losses, failures, disappointments, setbacks and controversies</p>
              {wcData.losses && wcData.losses.map((loss: string, index: number) => (
                <div key={index} className="flex flex-row items-start mb-3.5">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 mr-3" />
                  <p className="flex-1 text-base text-white leading-6">{loss}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pivots Modal */}
      {modalVisible === 'pivots' && (
        <div className="fixed inset-0 z-[1000] flex justify-end">
          <div
            className="absolute inset-0 bg-black bg-opacity-80"
            onClick={() => setModalVisible(null)}
          />
          <div
            className={`relative bg-[#121A2A] rounded-t-3xl max-h-[90%] border border-[#1E293B] z-[1001] w-full transition-transform duration-300 ${
              isAnimating ? 'translate-y-0' : 'translate-y-full'
            }`}
          >
            <div className="flex flex-row justify-between items-center p-5 border-b border-[#1E293B]">
              <h2 className="text-xl font-bold text-yellow-400 flex-1">ENGLAND PIVOTS - WC {year}</h2>
              <button
                onClick={() => setModalVisible(null)}
                className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <span className="text-2xl text-white font-bold">✕</span>
              </button>
            </div>
            <div className="flex-1 p-5 overflow-auto max-h-[calc(90vh-80px)]">
              <p className="text-base text-white opacity-80 mb-4 italic">Pivots, shifts, changes, and adaptions in tactics and strategy</p>
              {wcData.pivots && wcData.pivots.map((pivot: string, index: number) => (
                <div key={index} className="flex flex-row items-start mb-3.5">
                  <div className="w-2 h-2 rounded-full bg-teal-500 mt-1.5 mr-3" />
                  <p className="flex-1 text-base text-white leading-6">{pivot}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Wins Modal */}
      {modalVisible === 'wins' && (
        <div className="fixed inset-0 z-[1000] flex justify-end">
          <div
            className="absolute inset-0 bg-black bg-opacity-80"
            onClick={() => setModalVisible(null)}
          />
          <div
            className={`relative bg-[#121A2A] rounded-t-3xl max-h-[90%] border border-[#1E293B] z-[1001] w-full transition-transform duration-300 ${
              isAnimating ? 'translate-y-0' : 'translate-y-full'
            }`}
          >
            <div className="flex flex-row justify-between items-center p-5 border-b border-[#1E293B]">
              <h2 className="text-xl font-bold text-yellow-400 flex-1">ENGLAND WINS - WC {year}</h2>
              <button
                onClick={() => setModalVisible(null)}
                className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <span className="text-2xl text-white font-bold">✕</span>
              </button>
            </div>
            <div className="flex-1 p-5 overflow-auto max-h-[calc(90vh-80px)]">
              <p className="text-base text-white opacity-80 mb-4 italic">Wins, successes, triumphs and celebrations</p>
              {wcData.wins && wcData.wins.map((win: string, index: number) => (
                <div key={index} className="flex flex-row items-start mb-3.5">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 mr-3" />
                  <p className="flex-1 text-base text-white leading-6">{win}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

