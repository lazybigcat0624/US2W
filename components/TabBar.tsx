import { useLevel1Progress } from "@/hooks/useLevel1Progress";
import { useSubscription } from "@/hooks/useSubscription";
import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SignUpModal from "./SignUpModal";

export default function TabBar() {
  const { isLoggedIn } = useSubscription();
  const { level1MainComplete, refreshLevel1Progress } = useLevel1Progress();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const [showSignupModal, setShowSignupModal] = useState(false);
  const tabBarStyle = [styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }];

  useEffect(() => {
    void refreshLevel1Progress();
  }, [pathname, refreshLevel1Progress]);

  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/" || pathname === "/index";
    }
    return pathname?.startsWith(path);
  };

  const handleTabClick = (path: string) => {
    router.push(path as any);
  };

  if (pathname?.startsWith("/quiz")) {
    return null;
  }

  return (
    <>
      <View style={tabBarStyle}>
        <Pressable
          onPress={() => handleTabClick("/")}
          style={[styles.tabButton, isActive("/") && styles.tabButtonActive]}
        >
          <Ionicons
            name={isActive("/") ? "home" : "home-outline"}
            size={24}
            color={isActive("/") ? "#FFD700" : "#FFFFFF"}
          />
          <Text style={[styles.tabLabel, isActive("/") && styles.tabLabelActive]}>
            Home
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleTabClick("/plans")}
          style={[styles.tabButton, isActive("/plans") && styles.tabButtonActive]}
        >
          <Ionicons
            name={isActive("/plans") ? "shield-checkmark" : "shield-checkmark-outline"}
            size={24}
            color={isActive("/plans") ? "#FFD700" : "#FFFFFF"}
          />
          <Text style={[styles.tabLabel, isActive("/plans") && styles.tabLabelActive]}>
            Remove Ads
          </Text>
        </Pressable>

        {!isLoggedIn && level1MainComplete ? (
          <Pressable
            onPress={() => setShowSignupModal(true)}
            style={[styles.tabButton, showSignupModal && styles.tabButtonActive]}
          >
            <Ionicons
              name={showSignupModal ? "person" : "person-outline"}
              size={24}
              color={showSignupModal ? "#FFD700" : "#FFFFFF"}
            />
            <Text style={[styles.tabLabel, showSignupModal && styles.tabLabelActive]}>
              Sign Up
            </Text>
          </Pressable>
        ) : null}

        {isLoggedIn ? (
          <Pressable
            onPress={() => handleTabClick("/settings")}
            style={[styles.tabButton, isActive("/settings") && styles.tabButtonActive]}
          >
            <Ionicons
              name={isActive("/settings") ? "settings" : "settings-outline"}
              size={24}
              color={isActive("/settings") ? "#FFD700" : "#FFFFFF"}
            />
            <Text style={[styles.tabLabel, isActive("/settings") && styles.tabLabelActive]}>
              Settings
            </Text>
          </Pressable>
        ) : null}
      </View>

      <SignUpModal
        visible={showSignupModal}
        onClose={() => setShowSignupModal(false)}
        isProcessing={false}
        onLoginSuccess={() => setShowSignupModal(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#DC143C",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  tabButton: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: "#B91C1C",
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#FFFFFF",
    marginTop: 4,
    textAlign: "center",
  },
  tabLabelActive: {
    color: "#FFD700",
  },
});
