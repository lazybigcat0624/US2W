import { Platform } from "react-native";

/**
 * App-wide colour themes, so US2W can get its own look apart from the 3L2W
 * base. "classic" is the inherited 3L2W look and stays the default until a
 * theme is chosen.
 *
 * Web preview: add ?theme=navy (or medal, light, classic) to the demo URL.
 * The choice is remembered in localStorage for the rest of the visit.
 */
export type UiThemeId = "classic" | "navy" | "medal" | "light";

export const DEFAULT_UI_THEME: UiThemeId = "classic";

export type UiTheme = {
  id: UiThemeId;
  label: string;
  statusBar: "light" | "dark";
  header: {
    bg: string;
    title: string;
    subtitle: string;
    icon: string;
    pointsLabel: string;
    pointsValue: string;
    borderBottom?: string;
  };
  tabBar: {
    bg: string;
    icon: string;
    label: string;
    activeBg: string;
    activeBorder: string;
    activeIcon: string;
    activeLabel: string;
    borderTop?: string;
  };
  home: {
    bg: string;
    promoGradient: [string, string, string];
    promoTitle: string;
    promoButtonBg: string;
    promoButtonText: string;
    dailyBg: string;
    dailyBorder: string;
    dailyTitle: string;
    dailyText: string;
    dailyChipBg: string;
    dailyChipText: string;
    tileActiveBg: string;
    tileActiveBorder: string;
    tileActiveGlow: string;
    tileActiveText: string;
    tileActiveSub: string;
    tileBadgeBg: string;
    tileBadgeText: string;
    trophyBg: string;
    tileLockedBg: string;
    tileLockedBorder: string;
    tileLockedText: string;
    tileLockedSub: string;
    lockBadgeBg: string;
    comingSoonBg: string;
    comingSoonText: string;
  };
  quiz: {
    screenBg: string;
    titleColor: string;
    hintColor: string;
    bodyText: string;
    accent: string;
    progressTrack: string;
    progressFill: string;
    correct: string;
    factBoxBg: string;
    factBoxBorder?: string;
    factText: string;
    slotBg: string;
    slotBorder: string;
    tileBg: string;
    tileBorder: string;
    tileText: string;
    tileRadius: number;
    checkBg: string;
    checkBorder: string;
    checkText: string;
    checkDisabledBg: string;
    checkDisabledBorder: string;
    checkDisabledText: string;
    cardBg: string;
    cardBorder: string;
  };
};

const CLASSIC: UiTheme = {
  id: "classic",
  label: "Current (3L2W look)",
  statusBar: "light",
  header: {
    bg: "#DC143C",
    title: "#FFD700",
    subtitle: "#FFFFFF",
    icon: "#FFD700",
    pointsLabel: "rgba(255, 255, 255, 0.85)",
    pointsValue: "#FFD700",
  },
  tabBar: {
    bg: "#DC143C",
    icon: "#FFFFFF",
    label: "#FFFFFF",
    activeBg: "#7F1D1D",
    activeBorder: "#FFD700",
    activeIcon: "#FFD700",
    activeLabel: "#FFD700",
  },
  home: {
    bg: "#FFFFFF",
    promoGradient: ["#0f172a", "#7f1d1d", "#0f172a"],
    promoTitle: "#FFFFFF",
    promoButtonBg: "#FBBF24",
    promoButtonText: "#0F172A",
    dailyBg: "#FDF0A6",
    dailyBorder: "#FCD34D",
    dailyTitle: "#0F172A",
    dailyText: "#1C1917",
    dailyChipBg: "#FFD84D",
    dailyChipText: "#0F172A",
    tileActiveBg: "#FFD700",
    tileActiveBorder: "#F59E0B",
    tileActiveGlow: "#FCD34D",
    tileActiveText: "#1C1917",
    tileActiveSub: "#1C1917",
    tileBadgeBg: "#0F172A",
    tileBadgeText: "#FFFFFF",
    trophyBg: "#F59E0B",
    tileLockedBg: "#E2E8F0",
    tileLockedBorder: "#CBD5E1",
    tileLockedText: "#64748B",
    tileLockedSub: "#94A3B8",
    lockBadgeBg: "rgba(15, 23, 42, 0.9)",
    comingSoonBg: "#334155",
    comingSoonText: "#F8FAFC",
  },
  quiz: {
    screenBg: "#4A372F",
    titleColor: "#F8FAFC",
    hintColor: "#FFD700",
    bodyText: "#E2E8F0",
    accent: "#FCD34D",
    progressTrack: "#3A2A24",
    progressFill: "#4ADE80",
    correct: "#4ADE80",
    factBoxBg: "rgba(0, 0, 0, 0.28)",
    factText: "#F8FAFC",
    slotBg: "#D4A574",
    slotBorder: "#8B6914",
    tileBg: "#F5E6C8",
    tileBorder: "#8B6914",
    tileText: "#0F172A",
    tileRadius: 6,
    checkBg: "#FFA500",
    checkBorder: "#FFCA28",
    checkText: "#FFEB3B",
    checkDisabledBg: "#FFB020",
    checkDisabledBorder: "#FFCC66",
    checkDisabledText: "#7F1D1D",
    cardBg: "#2D2118",
    cardBorder: "#6B4F3A",
  },
};

/** Navy & red, matching the americanwinningness.com landing page. */
const NAVY: UiTheme = {
  id: "navy",
  label: "Americana Navy",
  statusBar: "light",
  header: {
    bg: "#0B1130",
    title: "#FFFFFF",
    subtitle: "#AEB6D6",
    icon: "#FFFFFF",
    pointsLabel: "#AEB6D6",
    pointsValue: "#FFFFFF",
    borderBottom: "#D7263D",
  },
  tabBar: {
    bg: "#0B1130",
    icon: "#AEB6D6",
    label: "#AEB6D6",
    activeBg: "#1A2350",
    activeBorder: "#D7263D",
    activeIcon: "#FFFFFF",
    activeLabel: "#FFFFFF",
    borderTop: "#1F2A5C",
  },
  home: {
    bg: "#F8F9FB",
    promoGradient: ["#0B1130", "#16205A", "#0B1130"],
    promoTitle: "#FFFFFF",
    promoButtonBg: "#D7263D",
    promoButtonText: "#FFFFFF",
    dailyBg: "#FFFFFF",
    dailyBorder: "#E5E7EB",
    dailyTitle: "#0B1130",
    dailyText: "#4B5563",
    dailyChipBg: "#F1F3F8",
    dailyChipText: "#0B1130",
    tileActiveBg: "#D7263D",
    tileActiveBorder: "#A81B2F",
    tileActiveGlow: "#D7263D",
    tileActiveText: "#FFFFFF",
    tileActiveSub: "#FFE4E8",
    tileBadgeBg: "#0B1130",
    tileBadgeText: "#FFFFFF",
    trophyBg: "#0B1130",
    tileLockedBg: "#FFFFFF",
    tileLockedBorder: "#E5E7EB",
    tileLockedText: "#9AA3B8",
    tileLockedSub: "#B4BBCC",
    lockBadgeBg: "#0B1130",
    comingSoonBg: "#0B1130",
    comingSoonText: "#FFFFFF",
  },
  quiz: {
    screenBg: "#0B1130",
    titleColor: "#FFFFFF",
    hintColor: "#FFFFFF",
    bodyText: "#C9CFE6",
    accent: "#FF5A6E",
    progressTrack: "#1F2A5C",
    progressFill: "#D7263D",
    correct: "#4ADE80",
    factBoxBg: "#141C45",
    factBoxBorder: "#2A3670",
    factText: "#F1F3F8",
    slotBg: "#141C45",
    slotBorder: "#3A4785",
    tileBg: "#FFFFFF",
    tileBorder: "#D7263D",
    tileText: "#0B1130",
    tileRadius: 4,
    checkBg: "#D7263D",
    checkBorder: "#D7263D",
    checkText: "#FFFFFF",
    checkDisabledBg: "#5A2236",
    checkDisabledBorder: "#5A2236",
    checkDisabledText: "#E7B7C0",
    cardBg: "#141C45",
    cardBorder: "#2A3670",
  },
};

/** Royal blue & gold — a medal-podium look. */
const MEDAL: UiTheme = {
  id: "medal",
  label: "Gold Medal",
  statusBar: "light",
  header: {
    bg: "#0A2463",
    title: "#F2C94C",
    subtitle: "#DDE6FA",
    icon: "#F2C94C",
    pointsLabel: "#DDE6FA",
    pointsValue: "#F2C94C",
    borderBottom: "#F2C94C",
  },
  tabBar: {
    bg: "#0A2463",
    icon: "#DDE6FA",
    label: "#DDE6FA",
    activeBg: "#143A8C",
    activeBorder: "#F2C94C",
    activeIcon: "#F2C94C",
    activeLabel: "#F2C94C",
    borderTop: "#F2C94C",
  },
  home: {
    bg: "#EEF2FB",
    promoGradient: ["#0A2463", "#1E4FB5", "#0A2463"],
    promoTitle: "#FFFFFF",
    promoButtonBg: "#F2C94C",
    promoButtonText: "#0A2463",
    dailyBg: "#FFFFFF",
    dailyBorder: "#F2C94C",
    dailyTitle: "#0A2463",
    dailyText: "#334155",
    dailyChipBg: "#0A2463",
    dailyChipText: "#F2C94C",
    tileActiveBg: "#F2C94C",
    tileActiveBorder: "#B8860B",
    tileActiveGlow: "#F2C94C",
    tileActiveText: "#0A2463",
    tileActiveSub: "#0A2463",
    tileBadgeBg: "#0A2463",
    tileBadgeText: "#F2C94C",
    trophyBg: "#0A2463",
    tileLockedBg: "#DCE3F3",
    tileLockedBorder: "#C3CDE6",
    tileLockedText: "#5B6B91",
    tileLockedSub: "#8391B3",
    lockBadgeBg: "#0A2463",
    comingSoonBg: "#0A2463",
    comingSoonText: "#F2C94C",
  },
  quiz: {
    screenBg: "#0A2463",
    titleColor: "#FFFFFF",
    hintColor: "#F2C94C",
    bodyText: "#DDE6FA",
    accent: "#F2C94C",
    progressTrack: "#06183F",
    progressFill: "#F2C94C",
    correct: "#6EE7A8",
    factBoxBg: "#06183F",
    factBoxBorder: "#B8860B",
    factText: "#F8FAFC",
    slotBg: "#143A8C",
    slotBorder: "#F2C94C",
    tileBg: "#FFF6DA",
    tileBorder: "#B8860B",
    tileText: "#0A2463",
    tileRadius: 10,
    checkBg: "#F2C94C",
    checkBorder: "#B8860B",
    checkText: "#0A2463",
    checkDisabledBg: "#1D3B7A",
    checkDisabledBorder: "#2C4E96",
    checkDisabledText: "#8FA3D1",
    cardBg: "#06183F",
    cardBorder: "#B8860B",
  },
};

/** Clean white & red, light quiz screen with navy tiles. */
const LIGHT: UiTheme = {
  id: "light",
  label: "Stars & Stripes Light",
  statusBar: "dark",
  header: {
    bg: "#FFFFFF",
    title: "#0B1130",
    subtitle: "#D7263D",
    icon: "#D7263D",
    pointsLabel: "#6B7280",
    pointsValue: "#D7263D",
    borderBottom: "#E5E7EB",
  },
  tabBar: {
    bg: "#FFFFFF",
    icon: "#6B7280",
    label: "#6B7280",
    activeBg: "#FDECEE",
    activeBorder: "#D7263D",
    activeIcon: "#D7263D",
    activeLabel: "#D7263D",
    borderTop: "#E5E7EB",
  },
  home: {
    bg: "#F8F9FB",
    promoGradient: ["#D7263D", "#B81D33", "#D7263D"],
    promoTitle: "#FFFFFF",
    promoButtonBg: "#FFFFFF",
    promoButtonText: "#D7263D",
    dailyBg: "#FFFFFF",
    dailyBorder: "#E5E7EB",
    dailyTitle: "#0B1130",
    dailyText: "#4B5563",
    dailyChipBg: "#EEF1FA",
    dailyChipText: "#0B1130",
    tileActiveBg: "#0B1130",
    tileActiveBorder: "#0B1130",
    tileActiveGlow: "#0B1130",
    tileActiveText: "#FFFFFF",
    tileActiveSub: "#C9CFE6",
    tileBadgeBg: "#D7263D",
    tileBadgeText: "#FFFFFF",
    trophyBg: "#D7263D",
    tileLockedBg: "#FFFFFF",
    tileLockedBorder: "#E5E7EB",
    tileLockedText: "#9AA3B8",
    tileLockedSub: "#B4BBCC",
    lockBadgeBg: "#9AA3B8",
    comingSoonBg: "#EEF1F6",
    comingSoonText: "#6B7280",
  },
  quiz: {
    screenBg: "#F8F9FB",
    titleColor: "#0B1130",
    hintColor: "#0B1130",
    bodyText: "#4B5563",
    accent: "#D7263D",
    progressTrack: "#E5E7EB",
    progressFill: "#D7263D",
    correct: "#15803D",
    factBoxBg: "#FFFFFF",
    factBoxBorder: "#E5E7EB",
    factText: "#1F2937",
    slotBg: "#FFFFFF",
    slotBorder: "#C3C9D9",
    tileBg: "#0B1130",
    tileBorder: "#0B1130",
    tileText: "#FFFFFF",
    tileRadius: 8,
    checkBg: "#D7263D",
    checkBorder: "#D7263D",
    checkText: "#FFFFFF",
    checkDisabledBg: "#F3B5BE",
    checkDisabledBorder: "#F3B5BE",
    checkDisabledText: "#FFFFFF",
    cardBg: "#FFFFFF",
    cardBorder: "#E5E7EB",
  },
};

export const UI_THEMES: Record<UiThemeId, UiTheme> = {
  classic: CLASSIC,
  navy: NAVY,
  medal: MEDAL,
  light: LIGHT,
};

const STORAGE_KEY = "us2w-ui-theme";

function isThemeId(v: unknown): v is UiThemeId {
  return typeof v === "string" && v in UI_THEMES;
}

function resolveThemeId(): UiThemeId {
  if (Platform.OS !== "web" || typeof window === "undefined") return DEFAULT_UI_THEME;
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("theme");
    if (isThemeId(fromUrl)) {
      window.localStorage.setItem(STORAGE_KEY, fromUrl);
      return fromUrl;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isThemeId(saved)) return saved;
  } catch {
    // Storage blocked (private mode): fall back to the default.
  }
  return DEFAULT_UI_THEME;
}

/** The active theme, fixed for the session (styles are built once at load). */
export const UI: UiTheme = UI_THEMES[resolveThemeId()];
