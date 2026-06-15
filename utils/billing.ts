import { Platform } from "react-native";
import {
  isNativeMonetizationAvailable,
  REMOVE_ADS_PRODUCT_ID,
  setHasRemovedAds,
} from "@/utils/monetization";
import { hasIapNative } from "@/utils/nativeModules";

let iapModule: typeof import("react-native-iap") | null = null;
let billingInitialized = false;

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

export async function initializeBilling(): Promise<void> {
  if (billingInitialized || Platform.OS === "web") return;
  const iap = await getIap();
  if (!iap) return;
  try {
    await iap.initConnection();
    billingInitialized = true;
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

export async function purchaseRemoveAds(): Promise<boolean> {
  const iap = await getIap();
  if (!iap) {
    throw new Error("In-app purchases are not available on this device.");
  }

  await initializeBilling();

  const products = await iap.fetchProducts({
    skus: [REMOVE_ADS_PRODUCT_ID],
    type: "in-app",
  });
  if (!products?.length) {
    throw new Error(
      "Remove Ads is not configured yet. Create the remove_ads product in Play Console."
    );
  }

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
