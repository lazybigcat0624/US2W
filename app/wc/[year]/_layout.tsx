import AppBrandLogo from "@/components/AppBrandLogo";
import AppScreenHeader from "@/components/AppScreenHeader";
import EnglandFlag from "@/components/EnglandFlag";
import {
  BRAND_FLAG_WIDTH,
  BRAND_LOGO_SIZE,
  brandFlagSlotSize,
  brandLogoSlotSize,
} from "@/constants/branding";
import { getWcDisplayTitle } from "@/utils/wcDisplayTitle";
import { Redirect, Slot, useLocalSearchParams, useRouter, useSegments } from "expo-router";
import { StyleSheet, View } from "react-native";

export default function WCDetailLayout() {
  const { year } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const yearNum = year ? parseInt(year.toString(), 10) : null;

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
    <View style={styles.container}>
      <AppScreenHeader
        compact
        title={yearNum ? getWcDisplayTitle(yearNum) : "World Cup"}
        subtitle=""
        leftElement={<EnglandFlag width={BRAND_FLAG_WIDTH} />}
        rightElement={<AppBrandLogo size={BRAND_LOGO_SIZE} />}
        leftSlotSize={brandFlagSlotSize()}
        rightSlotSize={brandLogoSlotSize()}
        onLogoPress={handleLogoPress}
      />
      <View style={styles.contentWrapper}>
        <Slot />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#DC143C",
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: "#DC143C",
    minHeight: 0,
  },
});
