import DailyStatusOverlay from "@/components/DailyStatusOverlay";
import { SIMPLE_DEMO } from "@/constants/demoTheme";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import TabBar from "@/components/TabBar";
import { MonetizationProvider } from "@/hooks/useMonetization";
import { PlayerEconomyProvider } from "@/hooks/usePlayerEconomy";
import { SubscriptionProvider } from "@/hooks/useSubscription";
import { recordAppOpen } from "@/utils/activityStats";
import { DailyChallenge, getDailyChallenge, getStreakStatus } from "@/utils/dailyStreak";
import { Stack, usePathname, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useEffect, useRef, useState } from "react";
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

/** Away at least this long before returning shows the Daily Status screen again. */
const DAILY_STATUS_RESUME_MIN_MS = 60_000;

/**
 * Screens where the Daily Status screen must not pop up on return: quizzes have
 * their own return-from-background payback ad, the purchase sheet and the
 * feedback form send the player out of the app and straight back.
 */
function blocksDailyStatus(pathname: string): boolean {
  return pathname.startsWith("/quiz") || pathname === "/plans" || pathname === "/feedback";
}

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);
  // Daily Status screen: shown on launch and when the player comes back to the
  // app after a while, only with an active streak.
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
      const statusPromise = loadDailyStatus().catch(() => null);
      const status = await withTimeout(statusPromise, 800);
      if (cancelled) return;
      if (status) setDailyStatus(status);
      try {
        await SplashScreen.hideAsync();
      } catch (e) {
        // Splash screen might already be hidden
        console.warn("Splash screen hide error:", e);
      }
      if (status) return;
      // Slow storage on a cold start: still show it once it has loaded, rather
      // than skipping it until the next launch.
      const late = await statusPromise;
      if (!cancelled && late && !blocksDailyStatus(pathnameRef.current)) setDailyStatus(late);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    // Closed-test usage stats: count each distinct day the app is opened,
    // including returns from the background.
    void recordAppOpen();
    let backgroundAt: number | null = null;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") {
        backgroundAt = Date.now();
        return;
      }
      if (state !== "active") return;
      void recordAppOpen();

      // Android usually resumes the app instead of restarting it, so the
      // launch check alone missed most returns to the app.
      const awayMs = backgroundAt === null ? 0 : Date.now() - backgroundAt;
      backgroundAt = null;
      if (awayMs < DAILY_STATUS_RESUME_MIN_MS || blocksDailyStatus(pathnameRef.current)) return;
      void loadDailyStatus()
        .then((status) => {
          if (status && !blocksDailyStatus(pathnameRef.current)) setDailyStatus(status);
        })
        .catch(() => undefined);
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
              {dailyStatus && !SIMPLE_DEMO ? (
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