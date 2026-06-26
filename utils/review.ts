import { Platform } from "react-native";

/**
 * Native in-app review (Google Play In-App Review API via expo-store-review).
 *
 * Loaded with a dynamic import and guarded by availability checks so the app
 * never crashes in Expo Go or on a build where the native module is missing.
 * The Play review prompt is only requested after a high rating (4–5 stars) in
 * the post-Level 1 micro-survey.
 */
let storeReviewModule: typeof import("expo-store-review") | null = null;

async function getStoreReview() {
  if (Platform.OS === "web") return null;
  if (!storeReviewModule) {
    try {
      storeReviewModule = await import("expo-store-review");
    } catch {
      return null;
    }
  }
  return storeReviewModule;
}

/** Returns true when the native review prompt can actually be shown. */
export async function canRequestReview(): Promise<boolean> {
  const StoreReview = await getStoreReview();
  if (!StoreReview) return false;
  try {
    const available = await StoreReview.isAvailableAsync();
    if (!available) return false;
    return await StoreReview.hasAction();
  } catch {
    return false;
  }
}

/** Requests the Play in-app review prompt; no-ops when unavailable. */
export async function requestPlayReview(): Promise<void> {
  const StoreReview = await getStoreReview();
  if (!StoreReview) return;
  try {
    if (!(await StoreReview.isAvailableAsync())) return;
    if (!(await StoreReview.hasAction())) return;
    await StoreReview.requestReview();
  } catch (error) {
    console.warn("Could not request Play review:", error);
  }
}
