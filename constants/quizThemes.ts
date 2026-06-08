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

const SETBACKS_THEME: QuizScreenTheme = {
  screenBg: "#7f1d1d",
  cardBg: "#3d1f0f",
  cardBorder: "#ea580c",
  titleColor: "#FFFFFF",
  hintColor: "#111827",
  progressTrack: "#2D2118",
  progressFill: "#22C55E",
  footerBg: "#7f1d1d",
};

/** Dark blue & gold — Pivots & Tactics */
const PIVOTS_THEME: QuizScreenTheme = {
  screenBg: "#0f172a",
  cardBg: "#172554",
  cardBorder: "#EAB308",
  titleColor: "#FCD34D",
  progressTrack: "#1e3a8a",
  progressFill: "#FACC15",
  footerBg: "#1e3a8a",
};

/** Gold & yellow — Wins & Celebrations */
const WINS_THEME: QuizScreenTheme = {
  screenBg: "#CA8A04",
  cardBg: "#713F12",
  cardBorder: "#FDE047",
  titleColor: "#FEF9C3",
  progressTrack: "#A16207",
  progressFill: "#FACC15",
  footerBg: "#EAB308",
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
