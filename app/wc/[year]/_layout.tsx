import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import { useSubscription } from "@/hooks/useSubscription";
import { getRequiredTierForYear, hasAccess } from "@/utils/subscription";
import { useLocalSearchParams, useRouter, Slot } from "expo-router";
import { Image } from "expo-image";
import Scoreboard from "@/components/scoreboard";

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

export default function WCDetailLayout() {
  const { year } = useLocalSearchParams();
  const router = useRouter();
  const yearNum = year ? parseInt(year.toString()) : null;
  const requiredTier = yearNum ? getRequiredTierForYear(yearNum) : 'free';
  const { subscriptionTier } = useSubscription();
  const userHasAccess = yearNum === 1966 ? true : (yearNum ? hasAccess(subscriptionTier, requiredTier) : false);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.push('/' as any)}
            style={styles.logoButton}
          >
            <Image
              source={require("../../../assets/images/logo.png")}
              style={styles.logo}
              contentFit="contain"
            />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>
              {yearNum} World Cup
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.contentWrapper}>
        <Slot />
      </View>
      {userHasAccess && yearNum && (
        <Scoreboard year={yearNum} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#DC143C',
    paddingTop: 40,
    paddingBottom: 12,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    maxWidth: 1024,
    alignSelf: 'center',
    width: '100%',
  },
  logoButton: {
    position: 'absolute',
    left: 0,
    zIndex: 10,
    padding: 8,
  },
  logo: {
    width: isSmallScreen ? 32 : 40,
    height: isSmallScreen ? 32 : 40,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFD700',
    fontWeight: '800',
    fontSize: isSmallScreen ? 20 : 24,
    letterSpacing: 0.5,
  },
  contentWrapper: {
    flex: 1,
  },
});
