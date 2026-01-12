export type WCDATATYPE = {
  year: number;
  venue: string;
  losses: string[];
  pivots: string[];
  wins: string[];
}

export type WCDATASEARCHTYPE = {
  losses: number;
  pivots: number;
  wins: number;
  matchedYears: number[];
}