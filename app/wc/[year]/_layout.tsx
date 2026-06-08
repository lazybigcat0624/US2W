import AppBrandLogo from "@/components/AppBrandLogo";
import AppScreenHeader from "@/components/AppScreenHeader";
import EnglandFlag from "@/components/EnglandFlag";
import Scoreboard from "@/components/scoreboard";
import { getUnlockTagline } from "@/constants/wcUnlockTaglines";
import { useSubscription } from "@/hooks/useSubscription";
import { getRequiredTierForYear, hasAccess } from "@/utils/subscription";
import { Redirect, Slot, useLocalSearchParams, useRouter, useSegments } from "expo-router";
import { Dimensions, StyleSheet, View } from "react-native";

const isSmallScreen = Dimensions.get("window").width <= 375;
const FLAG_WIDTH = isSmallScreen ? 52 : 60;

export default function WCDetailLayout() {
  const { year } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const yearNum = year ? parseInt(year.toString(), 10) : null;
  const requiredTier = yearNum ? getRequiredTierForYear(yearNum) : "free";
  const { subscriptionTier } = useSubscription();
  const userHasAccess =
    yearNum === 1966 ? true : yearNum ? hasAccess(subscriptionTier, requiredTier) : false;

  const onSubPage =
    segments.includes("losses") ||
    segments.includes("pivots") ||
    segments.includes("wins");

  if (yearNum === 1966) {
    return <Redirect href="/quiz/1966" />;
  }

  const handleLogoPress = () => {
    if (!yearNum) {
      router.push("/");
      return;
    }
    if (onSubPage) {
      router.push(`/wc/${yearNum}` as never);
    } else {
      router.push("/");
    }
  };

  return (
    <View style={[styles.container, !userHasAccess && styles.containerLocked]}>
      <AppScreenHeader
        compact
        title={yearNum ? `${yearNum} World Cup` : "World Cup"}
        subtitle={yearNum && !userHasAccess ? getUnlockTagline(yearNum) : ""}
        subtitleVariant={!userHasAccess ? "tagline" : "default"}
        leftElement={<EnglandFlag width={FLAG_WIDTH} />}
        rightElement={<AppBrandLogo />}
        leftSlotSize={FLAG_WIDTH + 8}
        onLogoPress={userHasAccess ? handleLogoPress : undefined}
        hideLogo={!userHasAccess}
      />
      <View style={styles.contentWrapper}>
        <Slot />
      </View>
      {userHasAccess && yearNum ? <Scoreboard year={yearNum} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  containerLocked: {
    backgroundColor: "#DC143C",
  },
  contentWrapper: {
    flex: 1,
  },
});
