import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { DEMO_AD_FREE } from "@/constants/game";
import {
  initializeBilling,
  purchaseRemoveAds as purchaseRemoveAdsBilling,
  restoreRemoveAdsPurchase,
  syncRemoveAdsPurchase,
} from "@/utils/billing";
import { getHasRemovedAds } from "@/utils/monetization";
import { initializeAds, preloadAds } from "@/utils/ads";
import { getRemoveAdsDisplayPrice, isRemoveAdsProductAvailable } from "@/utils/billing";

type MonetizationContextType = {
  hasRemovedAds: boolean;
  isLoading: boolean;
  isBillingProductAvailable: boolean | null;
  removeAdsPrice: string | null;
  purchaseRemoveAds: () => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;
  refreshMonetization: () => Promise<void>;
};

const MonetizationContext = createContext<MonetizationContextType | undefined>(undefined);

export function useMonetization() {
  const context = useContext(MonetizationContext);
  if (!context) {
    throw new Error("useMonetization must be used within a MonetizationProvider");
  }
  return context;
}

export function MonetizationProvider({ children }: { children: ReactNode }) {
  const [hasRemovedAds, setHasRemovedAdsState] = useState(DEMO_AD_FREE);
  const [isLoading, setIsLoading] = useState(!DEMO_AD_FREE);
  const [isBillingProductAvailable, setIsBillingProductAvailable] = useState<boolean | null>(
    null,
  );
  const [removeAdsPrice, setRemoveAdsPrice] = useState<string | null>(null);

  const refreshMonetization = useCallback(async () => {
    if (DEMO_AD_FREE) return;
    setIsLoading(true);
    try {
      await Promise.all([initializeAds(), initializeBilling()]);
      await preloadAds();
      await syncRemoveAdsPurchase();
      const removed = await getHasRemovedAds();
      setHasRemovedAdsState(removed);
      setIsBillingProductAvailable(isRemoveAdsProductAvailable());
      setRemoveAdsPrice(getRemoveAdsDisplayPrice());
    } catch (error) {
      console.warn("Monetization refresh failed:", error);
      const removed = await getHasRemovedAds();
      setHasRemovedAdsState(removed);
      setIsBillingProductAvailable(isRemoveAdsProductAvailable());
      setRemoveAdsPrice(getRemoveAdsDisplayPrice());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMonetization();
  }, [refreshMonetization]);

  const purchaseRemoveAds = useCallback(async () => {
    const purchased = await purchaseRemoveAdsBilling();
    if (purchased) {
      await refreshMonetization();
    }
    return purchased;
  }, [refreshMonetization]);

  const restorePurchases = useCallback(async () => {
    const restored = await restoreRemoveAdsPurchase();
    await refreshMonetization();
    return restored;
  }, [refreshMonetization]);

  return (
    <MonetizationContext.Provider
      value={{
        hasRemovedAds,
        isLoading,
        isBillingProductAvailable,
        removeAdsPrice,
        purchaseRemoveAds,
        restorePurchases,
        refreshMonetization,
      }}
    >
      {children}
    </MonetizationContext.Provider>
  );
}
