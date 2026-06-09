import { QuizPackId } from "@/constants/types";

export type QuizScreenTheme = {
  screenBg: string;
  cardBg: string;
  cardBorder: string;
  titleColor: string;
  hintColor?: string;
  progressTrack: string;
  progressFill: string;
  footerBg: string;
};

const MAIN_THEME: QuizScreenTheme = {
  screenBg: "#A50034",
  cardBg: "#4A3728",
  cardBorder: "#6B4F3A",
  titleColor: "#F8FAFC",
  progressTrack: "#2D2118",
  progressFill: "#22C55E",
  footerBg: "#A50034",
};

/** Navy & cyan — bonus hub after main quiz (distinct from maroon main). */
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

const SETBACKS_THEME: QuizScreenTheme = {
  screenBg: "#422006",
  cardBg: "#292524",
  cardBorder: "#F97316",
  titleColor: "#FFEDD5",
  hintColor: "#FDBA74",
  progressTrack: "#44403C",
  progressFill: "#FB923C",
  footerBg: "#422006",
};

/** Dark blue & gold — Pivots & Tactics */
const PIVOTS_THEME: QuizScreenTheme = {
  screenBg: "#134E4A",
  cardBg: "#115E59",
  cardBorder: "#5EEAD4",
  titleColor: "#CCFBF1",
  hintColor: "#99F6E4",
  progressTrack: "#0F766E",
  progressFill: "#2DD4BF",
  footerBg: "#134E4A",
};

/** Gold & yellow — Wins & Celebrations */
const WINS_THEME: QuizScreenTheme = {
  screenBg: "#4C1D95",
  cardBg: "#5B21B6",
  cardBorder: "#C4B5FD",
  titleColor: "#EDE9FE",
  hintColor: "#DDD6FE",
  progressTrack: "#6D28D9",
  progressFill: "#A78BFA",
  footerBg: "#4C1D95",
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
