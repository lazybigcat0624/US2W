/**
 * Web stubs for Play Billing / IAP — native IAP package is not bundled for browser testing.
 */

export function isRemoveAdsProductAvailable(): boolean | null {
  return false;
}

export function getRemoveAdsDisplayPrice(): string | null {
  return null;
}

export async function prefetchRemoveAdsProduct(): Promise<boolean> {
  return false;
}

export async function initializeBilling(): Promise<void> {}

export async function syncRemoveAdsPurchase(): Promise<boolean> {
  return false;
}

export const BILLING_NOT_LIVE_MESSAGE =
  "Remove Ads is not available in the web preview. Use an Android build from Play to test purchases.";

export function formatBillingError(error: unknown): string {
  if (!error) return "";
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Purchase failed. Please try again.";
}

export async function purchaseRemoveAds(): Promise<boolean> {
  throw new Error("In-app purchases are not available in the web preview.");
}

export async function restoreRemoveAdsPurchase(): Promise<boolean> {
  return false;
}
