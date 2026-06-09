import { Dimensions } from "react-native";

const isSmallScreen = Dimensions.get("window").width <= 375;

/** England flag width in app headers — kept large so branding stands out. */
export const BRAND_FLAG_WIDTH = isSmallScreen ? 64 : 74;

/** 3L2W crest size in app headers. */
export const BRAND_LOGO_SIZE = isSmallScreen ? 68 : 80;

export function brandFlagSlotSize(flagWidth = BRAND_FLAG_WIDTH): number {
  return flagWidth + 8;
}

export function brandLogoSlotSize(logoSize = BRAND_LOGO_SIZE): number {
  return logoSize + 8;
}
