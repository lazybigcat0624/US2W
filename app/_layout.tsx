import { ErrorBoundary } from "@/components/ErrorBoundary";
import TabBar from "@/components/TabBar";
import { MonetizationProvider } from "@/hooks/useMonetization";
import { PlayerEconomyProvider } from "@/hooks/usePlayerEconomy";
import { SubscriptionProvider } from "@/hooks/useSubscription";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    // Configure system UI (navigation bar) for Android
    if (Platform.OS === 'android') {
      SystemUI.setBackgroundColorAsync('#000000');
    }

    // Hide splash screen once the app is ready
    const hideSplash = async () => {
      try {
        await SplashScreen.hideAsync();
      } catch (e) {
        // Splash screen might already be hidden
        console.warn("Splash screen hide error:", e);
      }
    };

    // Small delay to ensure everything is loaded
    const timer = setTimeout(() => {
      hideSplash();
    }, 100);

    return () => clearTimeout(timer);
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
            </View>
          </SubscriptionProvider>
          </PlayerEconomyProvider>
          </MonetizationProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  )
}