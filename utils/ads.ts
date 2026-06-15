import { Platform } from "react-native";
import { hasGoogleMobileAdsNative } from "@/utils/nativeModules";
import { isNativeMonetizationAvailable } from "@/utils/monetization";

/** Google test interstitial — replace with real AdMob unit ID before production launch. */
export const INTERSTITIAL_AD_UNIT_ID =
  Platform.OS === "android"
    ? "ca-app-pub-1494135410148064/2809930507"
    : "ca-app-pub-3940256099942544/4411468910";

let mobileAdsModule: typeof import("react-native-google-mobile-ads") | null = null;
let adsInitialized = false;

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

export async function showInterstitialAd(): Promise<boolean> {
  if (Platform.OS === "web") return true;

  const ads = await getMobileAds();
  if (!ads) return true;

  try {
    await initializeAds();
    const { InterstitialAd, AdEventType, TestIds } = ads;
    const unitId = __DEV__ ? TestIds.INTERSTITIAL : INTERSTITIAL_AD_UNIT_ID;

    return await new Promise<boolean>((resolve) => {
      const interstitial = InterstitialAd.createForAdRequest(unitId);
      let settled = false;

      const finish = (shown: boolean) => {
        if (settled) return;
        settled = true;
        resolve(shown);
      };

      const unsubLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
        interstitial.show().catch(() => finish(false));
      });

      const unsubClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
        unsubLoaded();
        unsubClosed();
        unsubError();
        finish(true);
      });

      const unsubError = interstitial.addAdEventListener(AdEventType.ERROR, () => {
        unsubLoaded();
        unsubClosed();
        unsubError();
        finish(false);
      });

      interstitial.load();

      setTimeout(() => finish(false), 8000);
    });
  } catch (error) {
    console.warn("Interstitial ad failed:", error);
    return false;
  }
}
