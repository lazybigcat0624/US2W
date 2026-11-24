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
  return new Error(BILLING_NOT_LIVE_MESSAGE);
}

/**
 * User-facing copy when the store product is not linked to this build.
 * iOS must not mention Google Play (App Review guideline 2.3.10).
 */
export const BILLING_NOT_LIVE_MESSAGE =
  Platform.OS === "ios"
    ? "Remove Ads isn't available right now. Please try again later."
    : "Remove Ads is not available yet. In Google Play Console, create and activate the one-time product remove_ads, complete your payments profile, and install the app from the Play Store listing for this package (com.imur.l2w3).";

function isUserCancelledPurchase(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as { code?: string; message?: string };
  const code = (e.code ?? "").toLowerCase();
  const message = (e.message ?? "").toLowerCase();
  return (
    code.includes("user-cancel") ||
    code.includes("user_cancel") ||
    message.includes("user cancelled") ||
    message.includes("user canceled")
  );
}

export function formatBillingError(error: unknown): string {
  if (isUserCancelledPurchase(error)) {
    return "";
  }

  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Purchase failed. Please try again.";

  const normalized = message.toLowerCase();
  if (
    normalized.includes("not configured for billing") ||
    normalized.includes("billing unavailable") ||
    normalized.includes("iap not available") ||
    normalized.includes("developer error")
  ) {
    return BILLING_NOT_LIVE_MESSAGE;
  }

  return message;
}

async function ensureRemoveAdsProductAvailable(iap: NonNullable<Awaited<ReturnType<typeof getIap>>>): Promise<void> {
  const available = await prefetchRemoveAdsProduct();
  if (!available) {
    removeAdsProductAvailable = false;
    throw productNotConfiguredError();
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
}

export async function purchaseRemoveAds(): Promise<boolean> {
  const iap = await getIap();
  if (!iap) {
    throw new Error("In-app purchases are not available on this device.");
  }

  await initializeBilling();
  await ensureRemoveAdsProductAvailable(iap);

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
      if (isUserCancelledPurchase(error)) {
        resolve(false);
        return;
      }
      reject(new Error(formatBillingError(error)));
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
        if (isUserCancelledPurchase(error)) {
          resolve(false);
          return;
        }
        reject(new Error(formatBillingError(error)));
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
