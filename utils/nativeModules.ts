import { TurboModuleRegistry } from "react-native";

/** Returns true when a TurboModule is registered in the current native binary. */
export function hasTurboModule(name: string): boolean {
  try {
    return TurboModuleRegistry.get(name) != null;
  } catch {
    return false;
  }
}

export function hasGoogleMobileAdsNative(): boolean {
  return hasTurboModule("RNGoogleMobileAdsModule");
}

export function hasIapNative(): boolean {
  return hasTurboModule("NitroModules");
}
