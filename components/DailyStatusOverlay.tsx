import { DailyChallenge } from "@/utils/dailyStreak";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef } from "react";
import { Animated, BackHandler, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  streakCount: number;
  challenge: DailyChallenge;
  onPlay: () => void;
  onClose: () => void;
  durationMs?: number;
};

/**
 * Full-screen "Daily Status" shown on launch (after the splash) and when the
 * player returns to the app after a while, if they have an active streak.
 * Auto-closes to Home after `durationMs`; a tap anywhere outside the play
 * button also closes it.
 */
export default function DailyStatusOverlay({
  streakCount,
  challenge,
  onPlay,
  onClose,
  durationMs = 5000,
}: Props) {
  const insets = useSafeAreaInsets();
  const fade = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0.85)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const finished = useRef(false);

  const finish = (action: () => void) => {
    if (finished.current) return;
    finished.current = true;
    action();
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
    Animated.timing(progress, {
      toValue: 1,
      duration: durationMs,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
    const timer = setTimeout(() => finish(onClose), durationMs);
    // Hardware back closes the overlay instead of exiting the app.
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      finish(onClose);
      return true;
    });
    return () => {
      clearTimeout(timer);
      back.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subtitle = challenge.done
    ? "Today's challenge is done. See you tomorrow!"
    : "Your Daily Challenge is ready.";

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, { opacity: fade }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => finish(onClose)}>
        <LinearGradient
          colors={["#0F172A", "#7F1D1D", "#0F172A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
          ]}
        >
          <View style={styles.center}>
            <Animated.Text style={[styles.flame, { transform: [{ scale: pop }] }]}>🔥</Animated.Text>
            <Text style={styles.streak}>{streakCount}-DAY STREAK</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <Text style={styles.challengeName}>Daily Challenge · {challenge.label}</Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
              onPress={() => finish(onPlay)}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>
                {challenge.done ? "PLAY AGAIN" : "PLAY DAILY CHALLENGE"}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
              onPress={() => finish(onClose)}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>GO TO HOME</Text>
            </Pressable>
            <View style={styles.track}>
              <Animated.View
                style={[
                  styles.fill,
                  {
                    width: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0%", "100%"],
                    }),
                  },
                ]}
              />
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    zIndex: 1000,
    elevation: 1000,
  },
  gradient: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "space-between",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  flame: {
    fontSize: 104,
    lineHeight: 124,
  },
  streak: {
    marginTop: 8,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 1,
    color: "#FFD700",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },
  challengeName: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
  },
  actions: {
    gap: 12,
  },
  primary: {
    backgroundColor: "#FBBF24",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryText: {
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 0.5,
    color: "#0F172A",
  },
  secondary: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },
  secondaryText: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.85,
  },
  track: {
    marginTop: 8,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.2)",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: "#FFD700",
  },
});
