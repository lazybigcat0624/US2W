export type SubscriptionTier = 'free' | 'basic' | 'standard' | 'premium';

export interface WCData {
  year: number;
  venue: string;
  dates?: string;
  matches?: string[];
  goals?: string;
  synopsis?: string;
  losses?: string[];
  pivots?: string[];
  wins?: string[];
  tacticalOptions?: string[];
}

export interface ScoreboardProps {
  stats: {
    losses: number;
    pivots: number;
    wins: number;
  };
  selectedYear?: number | null;
}

export interface SubscriptionContextType {
  subscriptionTier: SubscriptionTier;
  isLoggedIn: boolean;
  login: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  subscribe: (planId: string, isAnnual: boolean) => Promise<void>;
  checkSubscription: () => Promise<void>;
}

export type WCDetailData = {
  year: number;
  hostNation: string;
  startDate: string;
  endDate: string;
  drawHeading: string; // e.g., "England Draw"
  groupStage: {
    date: string;
    match: string;
    result: string;
  }[];
  quarterFinal?: {
    date: string;
    match: string;
    result: string;
  };
  semiFinal?: {
    date: string;
    match: string;
    result: string;
  };
  final?: {
    date: string;
    match: string;
    result: string;
  };
  goalScorers?: string;
  summary: string;
};
