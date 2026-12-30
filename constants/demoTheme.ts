import { Platform, useColorScheme } from "react-native";

/**
 * The stripped-down US2W demo (Ieti's Dec 2026 design): Home, 12 questions
 * with answers and explanations, then a score out of 12 and Play Again.
 * No points, power-ups, clues, ads or congratulations.
 *
 * false brings back the full 3L2W-based game (level grid, points, packs).
 */
export const SIMPLE_DEMO = true;

export type DemoMode = "dark" | "light";

export type DemoPalette = {
  mode: DemoMode;
  bg: string;
  headerBg: string;
  line: string;
  text: string;
  body: string;
  muted: string;
  red: string;
  onRed: string;
  cardBg: string;
  cardBorder: string;
  track: string;
  factBg: string;
  factBorder: string;
  tabBg: string;
  slotBg: string;
  slotBorder: string;
  tileBg: string;
  tileBorder: string;
  tileText: string;
};

const RED = "#E41722";

export const DEMO_PALETTES: Record<DemoMode, DemoPalette> = {
  dark: {
    mode: "dark",
    bg: "#0B0B0C",
    headerBg: "#000000",
    line: "#26262A",
    text: "#FFFFFF",
    body: "#B8B8BD",
    muted: "#8E8E95",
    red: RED,
    onRed: "#FFFFFF",
    cardBg: "#17171A",
    cardBorder: "#2E2E33",
    track: "#2A2A2E",
    factBg: "#17171A",
    factBorder: "#2E2E33",
    tabBg: "#0E0E10",
    slotBg: "#1C1C1F",
    slotBorder: "#8A8A90",
    tileBg: "#F4F4F5",
    tileBorder: "#F4F4F5",
    tileText: "#16161A",
  },
  light: {
    mode: "light",
    bg: "#F5F5F6",
    headerBg: "#FFFFFF",
    line: "#E3E3E6",
    text: "#111114",
    body: "#45454B",
    muted: "#6B6B72",
    red: RED,
    onRed: "#FFFFFF",
    cardBg: "#FFFFFF",
    cardBorder: "#E1E1E5",
    track: "#E4E4E7",
    factBg: "#F0F0F2",
    factBorder: "#DADADF",
    tabBg: "#FFFFFF",
    slotBg: "#ECECEE",
    slotBorder: "#8E8E95",
    tileBg: "#FFFFFF",
    tileBorder: "#CFCFD4",
    tileText: "#16161A",
  },
};

/** Web preview: ?mode=dark or ?mode=light forces a mode for the visit. */
function webModeOverride(): DemoMode | null {
  if (Platform.OS !== "web" || typeof window === "undefined") return null;
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("mode");
    if (fromUrl === "dark" || fromUrl === "light") {
      window.sessionStorage.setItem("us2w-mode", fromUrl);
      return fromUrl;
    }
    const saved = window.sessionStorage.getItem("us2w-mode");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Storage blocked: follow the system setting.
  }
  return null;
}

const MODE_OVERRIDE = webModeOverride();

/** Dark or light, following the phone's appearance setting. */
export function useDemoPalette(): DemoPalette {
  const scheme = useColorScheme();
  const mode: DemoMode = MODE_OVERRIDE ?? (scheme === "light" ? "light" : "dark");
  return DEMO_PALETTES[mode];
}
