import { Platform } from "react-native";
import {
  isNativeMonetizationAvailable,
  REMOVE_ADS_PRODUCT_ID,
  setHasRemovedAds,
} from "@/utils/monetization";
import { hasIapNative } from "@/utils/nativeModules";

/**
 * Google Play Billing — one-time "Remove Ads Forever" IAP.
 *
 * Play Console checklist:
 * 1. One-time product remove_ads ("Remove Ads Forever") — created in Console
 * 2. Upload a signed build to internal/closed testing
 * 3. Add tester Google accounts under License testing
 * 4. Install from Play testing link (not Expo Go or sideloaded APK)
 */
let iapModule: typeof import("react-native-iap") | null = null;
let billingInitialized = false;
let removeAdsProductAvailable: boolean | null = null;
let removeAdsDisplayPrice: string | null = null;

/** Reads the localized, formatted price string off a Play Billing product. */
function extractDisplayPrice(product: unknown): string | null {
  if (!product || typeof product !== "object") return null;
  const p = product as Record<string, any>;
  return (
    p.displayPrice ??
    p.oneTimePurchaseOfferDetails?.formattedPrice ??
    p.localizedPrice ??
    null
  );
}

async function getIap() {
  if (!isNativeMonetizationAvailable() || !hasIapNative()) return null;
  if (!iapModule) {
    try {
      const mod = await import("react-native-iap");
      if (typeof mod.initConnection !== "function") return null;
      iapModule = mod;
    } catch {
      return null;
    }
  }
  return iapModule;
}

export function isRemoveAdsProductAvailable(): boolean | null {
  return removeAdsProductAvailable;
}

/** Localized "Remove Ads Forever" price from Play Console, e.g. "$4.99". */
export function getRemoveAdsDisplayPrice(): string | null {
  return removeAdsDisplayPrice;
}

export async function prefetchRemoveAdsProduct(): Promise<boolean> {
  const iap = await getIap();
  if (!iap) {
    removeAdsProductAvailable = false;
    return false;
  }

  try {
    await initializeBilling();
    const products = await iap.fetchProducts({
      skus: [REMOVE_ADS_PRODUCT_ID],
      type: "in-app",
    });
    removeAdsProductAvailable = !!products?.length;
    if (products?.length) {
      removeAdsDisplayPrice = extractDisplayPrice(products[0]);
    }
    return removeAdsProductAvailable;
  } catch (error) {
    console.warn("Could not prefetch remove-ads product:", error);
    removeAdsProductAvailable = false;
    return false;
  }
}

export async function initializeBilling(): Promise<void> {
  if (billingInitialized || Platform.OS === "web") return;
  const iap = await getIap();
  if (!iap) return;
  try {
    await iap.initConnection();
    billingInitialized = true;
    await prefetchRemoveAdsProduct();
  } catch (error) {
    console.warn("Billing init failed:", error);
  }
}

export async function syncRemoveAdsPurchase(): Promise<boolean> {
  const iap = await getIap();
  if (!iap) return false;

  try {
    await initializeBilling();
    const purchases = await iap.getAvailablePurchases();
    const owned = purchases.some((p) => p.productId === REMOVE_ADS_PRODUCT_ID);
    await setHasRemovedAds(owned);
    return owned;
  } catch (error) {
    console.warn("Could not sync remove-ads purchase:", error);
    return false;
  }
}

function productNotConfiguredError(): Error {
  return new Error(
    "Remove Ads is not live yet. Create the remove_ads in-app product in Google Play Console, activate it, and test with a signed build."
  );
}

export async function purchaseRemoveAds(): Promise<boolean> {
  const iap = await getIap();
  if (!iap) {
    throw new Error("In-app purchases are not available on this device.");
  }

  await initializeBilling();

  if (removeAdsProductAvailable === false) {
    const available = await prefetchRemoveAdsProduct();
    if (!available) {
      throw productNotConfiguredError();
    }
  }

  const products = await iap.fetchProducts({
    skus: [REMOVE_ADS_PRODUCT_ID],
    type: "in-app",
  });
  if (!products?.length) {
    removeAdsProductAvailable = false;
    throw productNotConfiguredError();
  }
  removeAdsProductAvailable = true;

  return new Promise<boolean>((resolve, reject) => {
    const subUpdate = iap.purchaseUpdatedListener(async (purchase) => {
      if (purchase.productId !== REMOVE_ADS_PRODUCT_ID) return;
      subUpdate.remove();
      subError.remove();
      try {
        await iap.finishTransaction({ purchase, isConsumable: false });
        await setHasRemovedAds(true);
        resolve(true);
      } catch (error) {
        reject(error);
      }
    });

    const subError = iap.purchaseErrorListener((error) => {
      subUpdate.remove();
      subError.remove();
      reject(error);
    });

    iap
      .requestPurchase({
        request: {
          google: { skus: [REMOVE_ADS_PRODUCT_ID] },
          apple: { sku: REMOVE_ADS_PRODUCT_ID },
        },
        type: "in-app",
      })
      .catch((error) => {
        subUpdate.remove();
        subError.remove();
        reject(error);
      });
  });
}

export async function restoreRemoveAdsPurchase(): Promise<boolean> {
  const iap = await getIap();
  if (!iap) return false;

  try {
    await initializeBilling();
    await iap.restorePurchases();
    return syncRemoveAdsPurchase();
  } catch (error) {
    console.warn("Restore purchases failed:", error);
    return syncRemoveAdsPurchase();
  }
}
