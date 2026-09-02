/**
 * Web stubs for AdMob — native ads package is not bundled for browser testing.
 */

export const INTERSTITIAL_AD_UNIT_ID = "";
export const REWARDED_AD_UNIT_ID = "";
export const PRODUCTION_ANDROID_APP_ID = "";
export const FORCE_TEST_ADS = true;

export type RewardedAdResult =
  | { success: true }
  | { success: false; reason: "unavailable" | "not_loaded" | "dismissed" | "error" };

export async function initializeAds(): Promise<void> {}

export async function preloadAds(): Promise<void> {}

export async function showInterstitialAd(): Promise<boolean> {
  return true;
}

export async function showRewardedAd(): Promise<RewardedAdResult> {
  return { success: true };
}

export function rewardedAdFailureMessage(
  result: Extract<RewardedAdResult, { success: false }>,
): string {
  switch (result.reason) {
    case "not_loaded":
      return "Ad couldn't load. Check your connection and try again.";
    case "dismissed":
      return "Watch the full ad to unlock another clue.";
    case "unavailable":
      return "Ads aren't available on this device right now.";
    default:
      return "Ad couldn't play. Please try again.";
  }
}
