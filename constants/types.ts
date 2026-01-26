export type WCDATATYPE = {
  year: number;
  hostNation: string;
  startDate: string;
  endDate: string;
  drawHeading: string;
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
  losses: number;
  pivots: number;
  wins: number;
  lossesContent?: string[];
  pivotsContent?: string[];
  winsContent?: string[];
}

export type WCDATASEARCHTYPE = {
  losses: number;
  pivots: number;
  wins: number;
  matchedYears: number[];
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