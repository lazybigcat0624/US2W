import { useState } from "react";
import { StyleSheet, Text, View, Pressable } from "react-native";
import { useSubscription } from "@/hooks/useSubscription";
import { useRouter, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import SignUpModal from "./SignUpModal";
import SubscribeModal from "./SubscribeModal";

export default function TabBar() {
  const { isLoggedIn } = useSubscription();
  const router = useRouter();
  const pathname = usePathname();
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/' || pathname === '/index';
    }
    return pathname?.startsWith(path);
  };

  const handleTabClick = (path: string) => {
    router.push(path as any);
  };

  if (!isLoggedIn) {
    return (
      <>
        <View style={styles.tabBar}>
          <Pressable
            onPress={() => handleTabClick('/')}
            style={[
              styles.tabButton,
              isActive('/') && styles.tabButtonActive
            ]}
          >
            <Ionicons 
              name={isActive('/') ? "home" : "home-outline"} 
              size={24} 
              color={isActive('/') ? '#FFD700' : '#FFFFFF'} 
            />
            <Text style={[
              styles.tabLabel,
              isActive('/') && styles.tabLabelActive
            ]}>
              Home
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setShowSignupModal(true)}
            style={[
              styles.tabButton,
              showSignupModal && styles.tabButtonActive
            ]}
          >
            <Ionicons 
              name={showSignupModal ? "person" : "person-outline"} 
              size={24} 
              color={showSignupModal ? '#FFD700' : '#FFFFFF'} 
            />
            <Text style={[
              styles.tabLabel,
              showSignupModal && styles.tabLabelActive
            ]}>
              Sign Up
            </Text>
          </Pressable>
        </View>
        <SignUpModal
          visible={showSignupModal}
          onClose={() => setShowSignupModal(false)}
          isProcessing={false}
          onLoginSuccess={() => {
            setShowSignupModal(false);
          }}
        />
      </>
    );
  }

  return (
    <>
      <View style={styles.tabBar}>
        <Pressable
          onPress={() => handleTabClick('/')}
          style={[
            styles.tabButton,
            isActive('/') && styles.tabButtonActive
          ]}
        >
          <Ionicons 
            name={isActive('/') ? "home" : "home-outline"} 
            size={24} 
            color={isActive('/') ? '#FFD700' : '#FFFFFF'} 
          />
          <Text style={[
            styles.tabLabel,
            isActive('/') && styles.tabLabelActive
          ]}>
            Home
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setShowSubscribeModal(true)}
          style={[
            styles.tabButton,
            showSubscribeModal && styles.tabButtonActive
          ]}
        >
          <Ionicons 
            name={showSubscribeModal ? "card" : "card-outline"} 
            size={24} 
            color={showSubscribeModal ? '#FFD700' : '#FFFFFF'} 
          />
          <Text style={[
            styles.tabLabel,
            showSubscribeModal && styles.tabLabelActive
          ]}>
            Plans
          </Text>
        </Pressable>
        <Pressable
          onPress={() => handleTabClick('/settings')}
          style={[
            styles.tabButton,
            isActive('/settings') && styles.tabButtonActive
          ]}
        >
          <Ionicons 
            name={isActive('/settings') ? "settings" : "settings-outline"} 
            size={24} 
            color={isActive('/settings') ? '#FFD700' : '#FFFFFF'} 
          />
          <Text style={[
            styles.tabLabel,
            isActive('/settings') && styles.tabLabelActive
          ]}>
            Settings
          </Text>
        </Pressable>
      </View>
      <SubscribeModal
        visible={showSubscribeModal}
        onClose={() => setShowSubscribeModal(false)}
        onSubscribeSuccess={() => {
          setShowSubscribeModal(false);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#DC143C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: '#B91C1C',
    // transform: [{ scale: 1.05 }],
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 4,
  },
  tabLabelActive: {
    color: '#FFD700',
  },
});
