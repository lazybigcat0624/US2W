import { useDemoPalette } from "@/constants/demoTheme";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const WORDMARK = require("@/assets/images/us2w-wordmark.png");
/** Width / height of us2w-wordmark.png. */
export const WORDMARK_RATIO = 1230 / 416;

/** Top bar on the quiz screens: the US2W wordmark on a plain band. */
export default function DemoHeader() {
  const p = useDemoPalette();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top + 10, backgroundColor: p.headerBg, borderBottomColor: p.line },
      ]}
    >
      <StatusBar style={p.mode === "dark" ? "light" : "dark"} />
      <DemoWordmark height={46} />
    </View>
  );
}

export function DemoWordmark({ height }: { height: number }) {
  return (
    <Image
      source={WORDMARK}
      style={{ height, width: height * WORDMARK_RATIO }}
      contentFit="contain"
      accessibilityLabel="US2W Olympic Quiz"
    />
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
