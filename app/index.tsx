import AppScreenHeader from '@/components/AppScreenHeader';
import DemoHome from '@/components/demo/DemoHome';
import { SIMPLE_DEMO } from '@/constants/demoTheme';
import { UI } from "@/constants/uiTheme";
import { APP_TITLE, LEVEL1_YEAR, PROMO_BUTTON, PROMO_TITLE } from '@/constants/game';
import DailyChallengeCard from '@/components/DailyChallengeCard';
import WCGrid from '@/components/wcgrid';
import { useScreenLayout } from '@/utils/responsive';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeRoute() {
  return SIMPLE_DEMO ? <DemoHome /> : <HomeScreen />;
}

function HomeScreen() {
  const router = useRouter();
  const { isSmallPhone, isVeryShortPhone } = useScreenLayout();

  return (
    <View style={styles.container}>
      <StatusBar style={UI.statusBar} />
      <AppScreenHeader
        title={APP_TITLE}
        subtitle="BY WINSYM"
        subtitleVariant="studio"
        titleVariant="home"
      />
      <View style={styles.contentWrapper}>
        <View
          style={[
            styles.wccontainer,
            isSmallPhone && styles.wccontainerSmall,
            isVeryShortPhone && styles.wccontainerVeryShort,
          ]}
        >
          <View style={styles.promoBanner}>
            <LinearGradient
              colors={UI.home.promoGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.promoGradient,
                isSmallPhone && styles.promoGradientSmall,
                isVeryShortPhone && styles.promoGradientVeryShort,
              ]}
            >
              <Text
                style={[
                  styles.promoTitle,
                  isSmallPhone && styles.promoTitleSmall,
                ]}
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {PROMO_TITLE}
              </Text>
              <TouchableOpacity
                style={[
                  styles.promoPlayButton,
                  isSmallPhone && styles.promoPlayButtonSmall,
                ]}
                onPress={() => router.push(`/quiz/${LEVEL1_YEAR}` as never)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.promoPlayButtonText,
                    isSmallPhone && styles.promoPlayButtonTextSmall,
                  ]}
                >
                  {PROMO_BUTTON}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
          <DailyChallengeCard compact={isSmallPhone} />
          <WCGrid />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: UI.home.bg,
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    minHeight: 0,
  },
  wccontainer: {
    flex: 1,
    backgroundColor: UI.home.bg,
    overflow: 'hidden',
    padding: 20,
    gap: 12,
    minHeight: 0,
  },
  wccontainerSmall: {
    padding: 10,
    gap: 8,
  },
  wccontainerVeryShort: {
    padding: 8,
    gap: 6,
  },
  promoBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 4,
    flexShrink: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  promoGradient: {
    padding: 18,
    gap: 14,
    alignItems: 'stretch',
  },
  promoGradientSmall: {
    padding: 14,
    gap: 10,
  },
  promoGradientVeryShort: {
    padding: 12,
    gap: 8,
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: UI.home.promoTitle,
    textAlign: 'center',
    lineHeight: 24,
  },
  promoTitleSmall: {
    fontSize: 15,
    lineHeight: 20,
  },
  promoPlayButton: {
    backgroundColor: UI.home.promoButtonBg,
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
  promoPlayButtonSmall: {
    paddingVertical: 12,
    borderRadius: 12,
  },
  promoPlayButtonText: {
    fontSize: 17,
    fontWeight: '900',
    color: UI.home.promoButtonText,
    letterSpacing: 0.5,
  },
  promoPlayButtonTextSmall: {
    fontSize: 14,
  },
});
