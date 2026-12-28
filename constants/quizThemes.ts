import { QuizPackId } from "@/constants/types";
import { UI } from "@/constants/uiTheme";

/** Clear / Clue — bright blue with white text (all quizzes). */
export const QUIZ_ACTION_BUTTON = {
  backgroundColor: "#2563EB",
  borderColor: "#FFFFFF",
  textColor: "#FFFFFF",
} as const;

/** Check / Next — orange button, yellow text (all quizzes). */
export const QUIZ_FOOTER_BUTTON = {
  backgroundColor: UI.quiz.checkBg,
  borderColor: UI.quiz.checkBorder,
  textColor: UI.quiz.checkText,
  disabledBackgroundColor: UI.quiz.checkDisabledBg,
  disabledBorderColor: UI.quiz.checkDisabledBorder,
  disabledTextColor: UI.quiz.checkDisabledText,
} as const;

/** Watch ad for clue — default for dark quiz cards. */
export const QUIZ_WATCH_AD_BUTTON = {
  backgroundColor: "rgba(245, 158, 11, 0.15)",
  borderColor: "#F59E0B",
  textColor: "#FCD34D",
} as const;

export type QuizButtonTheme = {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  disabledBackgroundColor?: string;
  disabledBorderColor?: string;
  disabledTextColor?: string;
};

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
  factBoxBorder?: string;
  factTextColor?: string;
  /** Tile bank behind draggable letters */
  tileBankBackground?: string;
  /** CLEAR / CLUE buttons — defaults to QUIZ_ACTION_BUTTON */
  actionButton?: QuizButtonTheme;
  /** Check / Next footer — defaults to QUIZ_FOOTER_BUTTON */
  footerButton?: QuizButtonTheme;
  /** Watch ad for clue — defaults to amber on dark backgrounds */
  watchAdButton?: QuizButtonTheme;
  /** Results / total scoreboard — light card needs dark text */
  summaryTone?: "light" | "dark";
  /**
   * Circle behind the Clue and Power icons. Their art is yellow, so light
   * backgrounds (Wins) need a dark backing to keep them visible.
   */
  fabArtBackdrop?: { backgroundColor: string; borderColor: string };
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

const MAIN_THEME: QuizScreenTheme =
  UI.id === "classic"
    ? {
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
      }
    : {
        screenBg: UI.quiz.screenBg,
        cardBg: UI.quiz.screenBg,
        cardBorder: UI.quiz.screenBg,
        titleColor: UI.quiz.titleColor,
        hintColor: UI.quiz.hintColor,
        bodyTextColor: UI.quiz.bodyText,
        progressTrack: UI.quiz.progressTrack,
        progressFill: UI.quiz.progressFill,
        footerBg: UI.quiz.screenBg,
        correctLabelColor: UI.quiz.correct,
        factBoxBg: UI.quiz.factBoxBg,
        factBoxBorder: UI.quiz.factBoxBorder,
        factTextColor: UI.quiz.factText,
        summaryTone: UI.statusBar === "dark" ? "light" : "dark",
        fabArtBackdrop:
          UI.statusBar === "dark"
            ? { backgroundColor: UI.quiz.tileBg, borderColor: UI.quiz.tileBorder }
            : undefined,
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
  correctLabelColor: "#15803D",
  factBoxBg: "#EDE4B8",
  factBoxBorder: "#1E3A8A",
  factTextColor: "#0F172A",
  tileBankBackground: "rgba(30, 58, 138, 0.32)",
  actionButton: {
    backgroundColor: "#1E3A8A",
    borderColor: "#0F172A",
    textColor: "#FFFFFF",
  },
  watchAdButton: {
    backgroundColor: "#1E3A8A",
    borderColor: "#0F172A",
    textColor: "#FFFFFF",
  },
  footerButton: {
    backgroundColor: "#EA580C",
    borderColor: "#1E3A8A",
    textColor: "#FFFFFF",
    disabledBackgroundColor: "#FDBA74",
    disabledBorderColor: "#64748B",
    disabledTextColor: "#1E293B",
  },
  summaryTone: "light",
  fabArtBackdrop: {
    backgroundColor: "#1E3A8A",
    borderColor: "#0F172A",
  },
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

export function resolveActionButton(theme: QuizScreenTheme): QuizButtonTheme {
  return {
    backgroundColor:
      theme.actionButton?.backgroundColor ?? QUIZ_ACTION_BUTTON.backgroundColor,
    borderColor: theme.actionButton?.borderColor ?? QUIZ_ACTION_BUTTON.borderColor,
    textColor: theme.actionButton?.textColor ?? QUIZ_ACTION_BUTTON.textColor,
  };
}

export function resolveFooterButton(theme: QuizScreenTheme): QuizButtonTheme {
  return {
    backgroundColor:
      theme.footerButton?.backgroundColor ?? QUIZ_FOOTER_BUTTON.backgroundColor,
    borderColor: theme.footerButton?.borderColor ?? QUIZ_FOOTER_BUTTON.borderColor,
    textColor: theme.footerButton?.textColor ?? QUIZ_FOOTER_BUTTON.textColor,
    disabledBackgroundColor:
      theme.footerButton?.disabledBackgroundColor ??
      QUIZ_FOOTER_BUTTON.disabledBackgroundColor,
    disabledBorderColor:
      theme.footerButton?.disabledBorderColor ?? QUIZ_FOOTER_BUTTON.disabledBorderColor,
    disabledTextColor:
      theme.footerButton?.disabledTextColor ?? QUIZ_FOOTER_BUTTON.disabledTextColor,
  };
}

export function resolveWatchAdButton(theme: QuizScreenTheme): QuizButtonTheme {
  return {
    backgroundColor:
      theme.watchAdButton?.backgroundColor ?? QUIZ_WATCH_AD_BUTTON.backgroundColor,
    borderColor:
      theme.watchAdButton?.borderColor ?? QUIZ_WATCH_AD_BUTTON.borderColor,
    textColor: theme.watchAdButton?.textColor ?? QUIZ_WATCH_AD_BUTTON.textColor,
  };
}
