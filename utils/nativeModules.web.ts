/** TurboModules are unavailable on web. */
export function hasTurboModule(_name: string): boolean {
  return false;
}

export function hasGoogleMobileAdsNative(): boolean {
  return false;
}

export function hasIapNative(): boolean {
  return false;
}
