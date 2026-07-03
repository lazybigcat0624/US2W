export type WCStoryMoment = {
  phase: 'Group' | 'Knockout' | 'Final' | 'Legacy';
  emoji: string;
  title: string;
  teaser: string;
};

export type WCCampaignStats = {
  matchesPlayed: number;
  goalsFor: number;
  goalsAgainst: number;
  topScorerLine: string;
};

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
  summary: string | string[];
  losses: number;
  pivots: number;
  wins: number;
  lossesContent?: string[];
  pivotsContent?: string[];
  winsContent?: string[];
  storyMoments?: WCStoryMoment[];
  campaignStats?: WCCampaignStats;
  conversationStarters?: string[];
};

export type QuizQuestion = {
  id: number;
  year: number;
  level: number;
  /** Emoji fallback when no pictureSource is set */
  picture: string;
  /** Optional illustrated clue image (Football Quiz-style) */
  pictureSource?: number;
  pictureLabel: string;
  /** Short Football Quiz-style hint shown under the picture clue */
  hint: string;
  /** Correct answer — one or more words, e.g. "ENGLAND" or "BOBBY MOORE" */
  answer: string;
  /** Extra decoy letters mixed into the tile bank */
  decoyLetters?: string[];
  /** Optional tile bank row sizes, e.g. [5, 4]. Defaults to the answer grid row layout. */
  tileBankRowLengths?: number[];
  /**
   * Optional explicit answer grid rows. Words in the same string share a row
   * with a visual gap between them, e.g. ["ENGLAND", "WILL WIN"].
   */
  answerRows?: string[];
  fact: string;
};

export type QuizPackId = "main" | "setbacks" | "pivots" | "wins";

export type LetterTile = {
  id: string;
  letter: string;
  /** UK Scrabble point value shown on the tile */
  points: number;
  /** Fixed row in the tile bank — layout does not reflow as tiles are used. */
  bankRow: number;
  bankCol: number;
};

export type LetterSlot = {
  index: number;
  expectedLetter: string;
  tileId: string | null;
  letter: string | null;
  /** Correct letter locked after a check — stays green until next question */
  locked?: boolean;
};

export type SubscriptionTier = 'free' | 'basic' | 'standard' | 'premium';

export interface SubscriptionUnlockContentType {
  content: string;
  planName: SubscriptionTier;
  price: number;
  date: string;
  years: string;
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