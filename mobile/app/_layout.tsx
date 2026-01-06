import MobileFrameWrapper from "@/components/MobileFrameWrapper";
import { SubscriptionProvider } from "@/hooks/useSubscription";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SubscriptionProvider>
        <MobileFrameWrapper>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#000000' }
            }}
          />
        </MobileFrameWrapper>
      </SubscriptionProvider>
    </SafeAreaProvider>
  )
}