import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";
import { getDisplayLevel } from "@/utils/wcLevels";
import { LEVEL1_YEAR } from "@/constants/game";

export const REMOVE_ADS_PRODUCT_ID = "remove_ads";

/** IAP and AdMob require a dev/production build — unavailable in Expo Go. */
export function isNativeMonetizationAvailable(): boolean {
  if (Platform.OS === "web") return false;
  return Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
}

const REMOVE_ADS_KEY = "3l2w_remove_ads_purchased";

/** Level 1 (1966) is ad-free during navigation. Levels 2–21 may show ads unless purchased. */
export function shouldShowAdsForYear(year: number, hasRemovedAds: boolean): boolean {
  if (hasRemovedAds) return false;
  if (year === LEVEL1_YEAR) return false;
  const level = getDisplayLevel(year);
  return level >= 2 && level <= 21;
}

/** One interstitial after completing all four Level 1 quizzes. */
export function shouldShowLevel1CompletionInterstitial(
  hasRemovedAds: boolean,
  alreadyShown: boolean,
): boolean {
  if (hasRemovedAds || alreadyShown) return false;
  return true;
}

/** Rewarded ads are optional and user-triggered; blocked when ads are removed. */
export function shouldShowRewardedAds(hasRemovedAds: boolean): boolean {
  return !hasRemovedAds;
}

/** Payback interstitials when returning from background mid-question.
 * Disabled for closed testing — GPC risk; keep off until policy-safe relaunch. */
export const PAYBACK_ADS_ENABLED = false;

export function shouldShowPaybackAds(hasRemovedAds: boolean): boolean {
  if (!PAYBACK_ADS_ENABLED) return false;
  return !hasRemovedAds;
}

export async function getHasRemovedAds(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(REMOVE_ADS_KEY);
    return value === "true";
  } catch {
    return false;
  }
}

export async function setHasRemovedAds(purchased: boolean): Promise<void> {
  await AsyncStorage.setItem(REMOVE_ADS_KEY, purchased ? "true" : "false");
}
