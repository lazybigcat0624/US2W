import { Platform } from "react-native";
import { hasGoogleMobileAdsNative } from "@/utils/nativeModules";
import { isNativeMonetizationAvailable } from "@/utils/monetization";

/** AdMob: 3L2W level interstitial (Android production). iOS still uses Google test ID. */
export const INTERSTITIAL_AD_UNIT_ID =
  Platform.OS === "android"
    ? "ca-app-pub-1494135410148064/2809930507"
    : "ca-app-pub-3940256099942544/4411468910";

/** AdMob: 3L2W rewarded (Android production). iOS still uses Google test ID. */
export const REWARDED_AD_UNIT_ID =
  Platform.OS === "android"
    ? "ca-app-pub-1494135410148064/9620653966"
    : "ca-app-pub-3940256099942544/5224354917";

/**
 * Force Google's sample/test ad units in ALL builds (including signed
 * release/internal-testing AABs), not just local dev (`__DEV__`).
 *
 * Keep this TRUE for the entire internal-testing period: the AdMob account is
 * suspended, so serving the real ad units risks further policy strikes and
 * would show no fill. Set back to FALSE for the public launch build (Day 22)
 * once AdMob is reinstated so real ads are served in production.
 */
export const FORCE_TEST_ADS = true;

let mobileAdsModule: typeof import("react-native-google-mobile-ads") | null = null;
let adsInitialized = false;

type MobileAdsModule = NonNullable<Awaited<ReturnType<typeof getMobileAds>>>;
type InterstitialAdInstance = ReturnType<MobileAdsModule["InterstitialAd"]["createForAdRequest"]>;
type RewardedAdInstance = ReturnType<MobileAdsModule["RewardedAd"]["createForAdRequest"]>;

type PreloadedInterstitial = {
  ad: InterstitialAdInstance;
  loaded: boolean;
  cleanups: Array<() => void>;
};

type PreloadedRewarded = {
  ad: RewardedAdInstance;
  loaded: boolean;
  cleanups: Array<() => void>;
};

let preloadedInterstitial: PreloadedInterstitial | null = null;
let preloadedRewarded: PreloadedRewarded | null = null;

async function getMobileAds() {
  if (!isNativeMonetizationAvailable() || !hasGoogleMobileAdsNative()) return null;
  if (!mobileAdsModule) {
    try {
      const mod = await import("react-native-google-mobile-ads");
      if (typeof mod.default !== "function") return null;
      mobileAdsModule = mod;
    } catch {
      return null;
    }
  }
  return mobileAdsModule;
}

function getInterstitialUnitId(ads: MobileAdsModule): string {
  return __DEV__ || FORCE_TEST_ADS ? ads.TestIds.INTERSTITIAL : INTERSTITIAL_AD_UNIT_ID;
}

function getRewardedUnitId(ads: MobileAdsModule): string {
  return __DEV__ || FORCE_TEST_ADS ? ads.TestIds.REWARDED : REWARDED_AD_UNIT_ID;
}

function clearPreloadedInterstitial(): void {
  preloadedInterstitial?.cleanups.forEach((unsub) => unsub());
  preloadedInterstitial = null;
}

function clearPreloadedRewarded(): void {
  preloadedRewarded?.cleanups.forEach((unsub) => unsub());
  preloadedRewarded = null;
}

async function prepareInterstitialAd(): Promise<void> {
  const ads = await getMobileAds();
  if (!ads) return;

  await initializeAds();
  clearPreloadedInterstitial();

  const { InterstitialAd, AdEventType } = ads;
  const ad = InterstitialAd.createForAdRequest(getInterstitialUnitId(ads));
  const cleanups: Array<() => void> = [];
  const slot: PreloadedInterstitial = { ad, loaded: false, cleanups };
  preloadedInterstitial = slot;

  cleanups.push(
    ad.addAdEventListener(AdEventType.LOADED, () => {
      slot.loaded = true;
    }),
  );
  cleanups.push(
    ad.addAdEventListener(AdEventType.ERROR, () => {
      slot.loaded = false;
    }),
  );

  ad.load();
}

async function prepareRewardedAd(): Promise<void> {
  const ads = await getMobileAds();
  if (!ads) return;

  await initializeAds();
  clearPreloadedRewarded();

  const { RewardedAd, RewardedAdEventType, AdEventType } = ads;
  const ad = RewardedAd.createForAdRequest(getRewardedUnitId(ads));
  const cleanups: Array<() => void> = [];
  const slot: PreloadedRewarded = { ad, loaded: false, cleanups };
  preloadedRewarded = slot;

  cleanups.push(
    ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      slot.loaded = true;
    }),
  );
  cleanups.push(
    ad.addAdEventListener(AdEventType.ERROR, () => {
      slot.loaded = false;
    }),
  );

  ad.load();
}

export async function initializeAds(): Promise<void> {
  if (adsInitialized || Platform.OS === "web") return;
  const ads = await getMobileAds();
  if (!ads) return;
  try {
    await ads.default().initialize();
    adsInitialized = true;
  } catch (error) {
    console.warn("AdMob init failed:", error);
  }
}

/** Warm interstitial and rewarded slots at startup so the first tap is not delayed. */
export async function preloadAds(): Promise<void> {
  if (Platform.OS === "web") return;
  await Promise.all([prepareInterstitialAd(), prepareRewardedAd()]);
}

export async function showInterstitialAd(): Promise<boolean> {
  if (Platform.OS === "web") return true;

  const ads = await getMobileAds();
  if (!ads) return true;

  try {
    await initializeAds();
    const { AdEventType } = ads;

    if (!preloadedInterstitial?.loaded) {
      await prepareInterstitialAd();
      await waitForInterstitialReady(8000);
    }

    const slot = preloadedInterstitial;
    if (!slot?.loaded) return false;

    return await new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (shown: boolean) => {
        if (settled) return;
        settled = true;
        clearPreloadedInterstitial();
        void prepareInterstitialAd();
        resolve(shown);
      };

      const unsubClosed = slot.ad.addAdEventListener(AdEventType.CLOSED, () => {
        unsubClosed();
        unsubError();
        finish(true);
      });

      const unsubError = slot.ad.addAdEventListener(AdEventType.ERROR, () => {
        unsubClosed();
        unsubError();
        finish(false);
      });

      slot.ad.show().catch(() => finish(false));
      setTimeout(() => finish(false), 12000);
    });
  } catch (error) {
    console.warn("Interstitial ad failed:", error);
    return false;
  }
}

export type RewardedAdResult =
  | { success: true }
  | { success: false; reason: "unavailable" | "not_loaded" | "dismissed" | "error" };

async function ensureRewardedAdReady(timeoutMs = 12000): Promise<boolean> {
  if (preloadedRewarded?.loaded) return true;

  await prepareRewardedAd();
  await waitForRewardedReady(timeoutMs);
  if (preloadedRewarded?.loaded) return true;

  await prepareRewardedAd();
  await waitForRewardedReady(timeoutMs);
  return !!preloadedRewarded?.loaded;
}

export async function showRewardedAd(): Promise<RewardedAdResult> {
  if (Platform.OS === "web") return { success: true };

  const ads = await getMobileAds();
  if (!ads) return { success: false, reason: "unavailable" };

  try {
    await initializeAds();
    const { AdEventType, RewardedAdEventType } = ads;

    if (!(await ensureRewardedAdReady())) {
      return { success: false, reason: "not_loaded" };
    }

    const slot = preloadedRewarded;
    if (!slot?.loaded) return { success: false, reason: "not_loaded" };

    return await new Promise<RewardedAdResult>((resolve) => {
      let settled = false;
      let earnedReward = false;

      const finish = (result: RewardedAdResult) => {
        if (settled) return;
        settled = true;
        clearPreloadedRewarded();
        void prepareRewardedAd();
        resolve(result);
      };

      const unsubEarned = slot.ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
        earnedReward = true;
      });

      const unsubClosed = slot.ad.addAdEventListener(AdEventType.CLOSED, () => {
        unsubEarned();
        unsubClosed();
        unsubError();
        // Android can emit CLOSED before EARNED_REWARD — wait briefly for the reward event.
        setTimeout(() => {
          finish(
            earnedReward
              ? { success: true }
              : { success: false, reason: "dismissed" },
          );
        }, 500);
      });

      const unsubError = slot.ad.addAdEventListener(AdEventType.ERROR, () => {
        unsubEarned();
        unsubClosed();
        unsubError();
        finish({ success: false, reason: "error" });
      });

      slot.ad.show().catch(() => finish({ success: false, reason: "error" }));
      setTimeout(() => finish({ success: false, reason: "error" }), 15000);
    });
  } catch (error) {
    console.warn("Rewarded ad failed:", error);
    return { success: false, reason: "error" };
  }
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

function waitForInterstitialReady(timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      if (preloadedInterstitial?.loaded || Date.now() - started >= timeoutMs) {
        resolve();
        return;
      }
      setTimeout(tick, 100);
    };
    tick();
  });
}

function waitForRewardedReady(timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      if (preloadedRewarded?.loaded || Date.now() - started >= timeoutMs) {
        resolve();
        return;
      }
      setTimeout(tick, 100);
    };
    tick();
  });
}
