import AppBrandLogo from '@/components/AppBrandLogo';
import AppScreenHeader from '@/components/AppScreenHeader';
import EnglandFlag from '@/components/EnglandFlag';
import WCGrid from '@/components/wcgrid';
import { useSubscription } from '@/hooks/useSubscription';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;
const FLAG_WIDTH = isSmallScreen ? 44 : 50;
const LOGO_SIZE = isSmallScreen ? 44 : 50;

export default function HomeScreen() {
  const router = useRouter();
  const { subscriptionTier } = useSubscription();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <AppScreenHeader
        title="3L2W England Football Quiz"
        subtitle="BY WINSYM STUDIOS"
        subtitleVariant="studio"
        titleVariant="home"
        leftElement={<EnglandFlag width={FLAG_WIDTH} />}
        rightElement={<AppBrandLogo size={LOGO_SIZE} />}
        leftSlotSize={FLAG_WIDTH + 4}
      />
      <View style={styles.contentWrapper}>
        <View style={styles.wccontainer}>
          <View style={styles.promoBanner}>
            <LinearGradient
              colors={['#0f172a', '#7f1d1d', '#0f172a']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.promoGradient}
            >
              <Text style={styles.promoTitle}>FREE- 1966 England World Cup Glory.</Text>
              <TouchableOpacity
                style={styles.promoPlayButton}
                onPress={() => router.push('/quiz/1966' as never)}
                activeOpacity={0.85}
              >
                <Text style={styles.promoPlayButtonText}>PLAY 1966 QUIZ NOW</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
          <WCGrid subscriptionTier={subscriptionTier} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  wccontainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    padding: isSmallScreen ? 10 : 20,
    gap: 12,
  },
  promoBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  promoGradient: {
    padding: isSmallScreen ? 16 : 18,
    gap: 14,
    alignItems: 'stretch',
  },
  promoTitle: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
  },
  promoPlayButton: {
    backgroundColor: '#FBBF24',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  promoPlayButtonText: {
    fontSize: isSmallScreen ? 15 : 17,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.5,
  },
});
