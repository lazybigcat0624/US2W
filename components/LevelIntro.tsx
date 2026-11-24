import { Image, type ImageSource } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type LevelIntroProps = {
  /** Hero illustration shown full-screen behind the title. */
  imageSource: ImageSource | number;
  /** Big year label, e.g. 1966. */
  year: number;
  /** Headline under the year, e.g. "FIFA World Cup". */
  title: string;
  /** Optional smaller line, e.g. "England · Champions". */
  subtitle?: string;
  /** Screen background shown while the image loads / behind letterboxing. */
  backgroundColor: string;
  /** Called when the intro finishes (auto-advance) or the player taps to skip. */
  onDone: () => void;
  /** How long the intro stays before auto-advancing. Defaults to 2500ms. */
  durationMs?: number;
};

/**
 * Full-screen cinematic intro shown when entering a level. Repurposes the
 * iconic England illustrations. Auto-advances after `durationMs`; a tap
 * anywhere skips straight into the quiz. The whole overlay fades in and a thin
 * progress bar at the bottom previews the auto-advance countdown.
 */
export default function LevelIntro({
  imageSource,
  year,
  title,
  subtitle,
  backgroundColor,
  onDone,
  durationMs = 2500,
}: LevelIntroProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const fade = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  // Guard so auto-advance and a tap-to-skip can't both fire onDone.
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

    Animated.timing(progress, {
      toValue: 1,
      duration: durationMs,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(finish, durationMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <Animated.View style={[styles.container, { backgroundColor, opacity: fade }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={finish} accessibilityRole="button">
        <Image
          source={imageSource}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          transition={250}
          accessibilityLabel={`${year} ${title}`}
        />
        <LinearGradient
          colors={["rgba(0,0,0,0.15)", "rgba(0,0,0,0.35)", "rgba(0,0,0,0.85)"]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View
          style={[
            styles.content,
            { paddingBottom: insets.bottom + 56, paddingTop: insets.top + 24 },
          ]}
        >
          <Text style={styles.year} allowFontScaling={false}>
            {year}
          </Text>
          <Text style={styles.title} allowFontScaling={false}>
            {title.toUpperCase()}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} allowFontScaling={false}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={[styles.footer, { bottom: insets.bottom + 16, width: width - 48 }]}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
          <Text style={styles.tapHint} allowFontScaling={false}>
            Tap to continue
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
  content: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 24,
  },
  year: {
    color: "#FFD700",
    fontSize: 72,
    fontWeight: "900",
    letterSpacing: 2,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 3,
    marginTop: 4,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  subtitle: {
    color: "#F1F5F9",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 8,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  footer: {
    position: "absolute",
    left: 24,
    alignItems: "center",
    gap: 8,
  },
  progressTrack: {
    width: "100%",
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.25)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: "#FFD700",
  },
  tapHint: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 1,
  },
});
