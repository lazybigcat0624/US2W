import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import {
  initializeBilling,
  purchaseRemoveAds as purchaseRemoveAdsBilling,
  restoreRemoveAdsPurchase,
  syncRemoveAdsPurchase,
} from "@/utils/billing";
import { getHasRemovedAds } from "@/utils/monetization";
import { initializeAds } from "@/utils/ads";

type MonetizationContextType = {
  hasRemovedAds: boolean;
  isLoading: boolean;
  purchaseRemoveAds: () => Promise<void>;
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
  const [hasRemovedAds, setHasRemovedAdsState] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const refreshMonetization = useCallback(async () => {
    setIsLoading(true);
    try {
      await Promise.all([initializeAds(), initializeBilling()]);
      await syncRemoveAdsPurchase();
      const removed = await getHasRemovedAds();
      setHasRemovedAdsState(removed);
    } catch (error) {
      console.warn("Monetization refresh failed:", error);
      const removed = await getHasRemovedAds();
      setHasRemovedAdsState(removed);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMonetization();
  }, [refreshMonetization]);

  const purchaseRemoveAds = useCallback(async () => {
    await purchaseRemoveAdsBilling();
    await refreshMonetization();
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
        purchaseRemoveAds,
        restorePurchases,
        refreshMonetization,
      }}
    >
      {children}
    </MonetizationContext.Provider>
  );
}
