import { Dimensions } from "react-native";

const isSmallScreen = Dimensions.get("window").width <= 375;

/** England flag width in app headers — kept large so branding stands out. */
export const BRAND_FLAG_WIDTH = isSmallScreen ? 82 : 94;

/** 3L2W crest height in app headers (width derived from logo aspect). */
export const BRAND_LOGO_SIZE = isSmallScreen ? 88 : 102;

/** Source aspect ratios for header PNGs (matches optimized assets). */
export const ENGLAND_FLAG_ASPECT = 2214 / 3030;
export const BRAND_LOGO_ASPECT = 186 / 241;

export function brandFlagHeight(flagWidth = BRAND_FLAG_WIDTH): number {
  return Math.round(flagWidth * ENGLAND_FLAG_ASPECT);
}

export function brandLogoWidth(logoHeight = BRAND_LOGO_SIZE): number {
  return Math.round(logoHeight * BRAND_LOGO_ASPECT);
}

export function brandFlagSlotSize(flagWidth = BRAND_FLAG_WIDTH): number {
  return Math.max(flagWidth, brandFlagHeight(flagWidth)) + 8;
}

export function brandLogoSlotSize(logoHeight = BRAND_LOGO_SIZE): number {
  return Math.max(brandLogoWidth(logoHeight), logoHeight) + 8;
}
