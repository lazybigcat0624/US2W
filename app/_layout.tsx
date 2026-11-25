import DailyStatusOverlay from "@/components/DailyStatusOverlay";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import TabBar from "@/components/TabBar";
import { MonetizationProvider } from "@/hooks/useMonetization";
import { PlayerEconomyProvider } from "@/hooks/usePlayerEconomy";
import { SubscriptionProvider } from "@/hooks/useSubscription";
import { recordAppOpen } from "@/utils/activityStats";
import { DailyChallenge, getDailyChallenge, getStreakStatus } from "@/utils/dailyStreak";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useEffect, useState } from "react";
import { AppState, Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

type DailyStatus = { streakCount: number; challenge: DailyChallenge };

/** Resolve within `ms` so a slow storage read never holds the splash screen. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

async function loadDailyStatus(): Promise<DailyStatus | null> {
  const [streak, challenge] = await Promise.all([getStreakStatus(), getDailyChallenge()]);
  return streak.count >= 1 ? { streakCount: streak.count, challenge } : null;
}

export default function RootLayout() {
  const router = useRouter();
  // Daily Status screen: shown once per cold start, only with an active streak.
  const [dailyStatus, setDailyStatus] = useState<DailyStatus | null>(null);

  useEffect(() => {
    // Configure system UI (navigation bar) for Android
    if (Platform.OS === 'android') {
      SystemUI.setBackgroundColorAsync('#000000');
    }

    let cancelled = false;
    void (async () => {
      // Decide on the Daily Status screen before the splash hides, so Home
      // doesn't flash underneath it.
      const status = await withTimeout(loadDailyStatus().catch(() => null), 800);
      if (cancelled) return;
      setDailyStatus(status);
      try {
        await SplashScreen.hideAsync();
      } catch (e) {
        // Splash screen might already be hidden
        console.warn("Splash screen hide error:", e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Closed-test usage stats: count each distinct day the app is opened,
  // including returns from the background.
  useEffect(() => {
    void recordAppOpen();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void recordAppOpen();
    });
    return () => subscription.remove();
  }, []);

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <MonetizationProvider>
          <PlayerEconomyProvider>
          <SubscriptionProvider>
            <View style={{ flex: 1 }}>
              <Stack
                screenOptions={{
                  headerShown: false,
                }}
              >
                <Stack.Screen name="index" />
                <Stack.Screen name="settings" />
                <Stack.Screen name="plans" />
                <Stack.Screen name="help" />
                <Stack.Screen name="feedback" />
                <Stack.Screen name="quiz/[year]" />
                <Stack.Screen name="wc" />
                <Stack.Screen name="wc-detail" />
              </Stack>
              <TabBar />
              {dailyStatus ? (
                <DailyStatusOverlay
                  streakCount={dailyStatus.streakCount}
                  challenge={dailyStatus.challenge}
                  onClose={() => setDailyStatus(null)}
                  onPlay={() => {
                    const href = dailyStatus.challenge.href;
                    setDailyStatus(null);
                    router.push(href as never);
                  }}
                />
              ) : null}
            </View>
          </SubscriptionProvider>
          </PlayerEconomyProvider>
          </MonetizationProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  )
}