import { QuizPackId } from "@/constants/types";

/** Clear / Clue — bright blue with white text (all quizzes). */
export const QUIZ_ACTION_BUTTON = {
  backgroundColor: "#2563EB",
  borderColor: "#FFFFFF",
  textColor: "#FFFFFF",
} as const;

/** Check / Next — orange button, yellow text (all quizzes). */
export const QUIZ_FOOTER_BUTTON = {
  backgroundColor: "#FFA500",
  borderColor: "#FFCA28",
  textColor: "#FFEB3B",
  disabledBackgroundColor: "#FFB020",
  disabledBorderColor: "#FFCC66",
  disabledTextColor: "#7F1D1D",
} as const;

export type QuizScreenTheme = {
  screenBg: string;
  cardBg: string;
  cardBorder: string;
  titleColor: string;
  hintColor?: string;
  /** Question counter, body copy on the play card — defaults to light tones when omitted. */
  bodyTextColor?: string;
  progressTrack: string;
  progressFill: string;
  footerBg: string;
  /** Correct! label colour */
  correctLabelColor?: string;
  /** Fact callout below Correct! */
  factBoxBg?: string;
  factTextColor?: string;
};

/** Progress bar fill — bright green (Main Quiz). */
const PROGRESS_MAIN = "#4ADE80";
/** Progress bar fill — bright orange (Setbacks). */
const PROGRESS_SETBACKS = "#FF8C00";
/** Progress bar fill — bright teal (Pivots). */
const PROGRESS_PIVOTS = "#2DD4BF";
/** Progress bar fill — vivid amber (Wins — readable on cream + navy track). */
const PROGRESS_WINS = "#EAB308";

/** Main Quiz — single dominant brown across screen, content, and footer. */
const MAIN_BROWN = "#4A372F";

const MAIN_THEME: QuizScreenTheme = {
  screenBg: MAIN_BROWN,
  cardBg: MAIN_BROWN,
  cardBorder: MAIN_BROWN,
  titleColor: "#F8FAFC",
  hintColor: "#FFD700",
  progressTrack: "#3A2A24",
  progressFill: PROGRESS_MAIN,
  footerBg: MAIN_BROWN,
  correctLabelColor: "#4ADE80",
  factBoxBg: "rgba(0, 0, 0, 0.28)",
  factTextColor: "#F8FAFC",
};

/** Navy & cyan — bonus hub after main quiz (distinct from quiz packs). */
export const BONUS_HUB_THEME: QuizScreenTheme = {
  screenBg: "#0F172A",
  cardBg: "#1E3A8A",
  cardBorder: "#38BDF8",
  titleColor: "#E0F2FE",
  hintColor: "#BAE6FD",
  progressTrack: "#1E40AF",
  progressFill: "#38BDF8",
  footerBg: "#0F172A",
};

/** Setbacks & Controversy — dramatic red (#9B1C2C). */
const SETBACKS_THEME: QuizScreenTheme = {
  screenBg: "#9B1C2C",
  cardBg: "#851925",
  cardBorder: "#FB923C",
  titleColor: "#FFF7ED",
  hintColor: "#FDBA74",
  progressTrack: "#7A1623",
  progressFill: PROGRESS_SETBACKS,
  footerBg: "#9B1C2C",
  factBoxBg: "rgba(0, 0, 0, 0.35)",
  factTextColor: "#F8FAFC",
};

/** Pivots & Tactics — deep blue (#003087). */
const PIVOTS_THEME: QuizScreenTheme = {
  screenBg: "#003087",
  cardBg: "#002766",
  cardBorder: "#FFD700",
  titleColor: "#D4AF37",
  hintColor: "#E0F2FE",
  progressTrack: "#0F766E",
  progressFill: PROGRESS_PIVOTS,
  footerBg: "#003087",
  factBoxBg: "rgba(0, 0, 0, 0.35)",
  factTextColor: "#F8FAFC",
};

/** Wins & Glory — bright gold (#FFD700). */
const WINS_THEME: QuizScreenTheme = {
  screenBg: "#FFD700",
  cardBg: "#F5E6A3",
  cardBorder: "#1E3A8A",
  titleColor: "#1E3A8A",
  hintColor: "#0F172A",
  bodyTextColor: "#0F172A",
  progressTrack: "#1E3A8A",
  progressFill: PROGRESS_WINS,
  footerBg: "#FFD700",
  correctLabelColor: "#16A34A",
  factBoxBg: "rgba(15, 23, 42, 0.2)",
  factTextColor: "#0F172A",
};

export function get1966QuizTheme(pack: QuizPackId): QuizScreenTheme {
  switch (pack) {
    case "setbacks":
      return SETBACKS_THEME;
    case "pivots":
      return PIVOTS_THEME;
    case "wins":
      return WINS_THEME;
    default:
      return MAIN_THEME;
  }
}
