import AppBrandLogo from '@/components/AppBrandLogo';
import AppScreenHeader from '@/components/AppScreenHeader';
import EnglandFlag from '@/components/EnglandFlag';
import WCGrid from '@/components/wcgrid';
import {
  BRAND_FLAG_WIDTH,
  BRAND_LOGO_SIZE,
  brandFlagSlotSize,
  brandLogoSlotSize,
} from '@/constants/branding';
import { useScreenLayout } from '@/utils/responsive';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { isSmallPhone, isVeryShortPhone } = useScreenLayout();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <AppScreenHeader
        title="3L2W England Football Quiz"
        subtitle="BY WINSYM STUDIOS"
        subtitleVariant="studio"
        titleVariant="home"
        leftElement={<EnglandFlag width={BRAND_FLAG_WIDTH} />}
        rightElement={<AppBrandLogo size={BRAND_LOGO_SIZE} />}
        leftSlotSize={brandFlagSlotSize()}
        rightSlotSize={brandLogoSlotSize()}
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
              colors={['#0f172a', '#7f1d1d', '#0f172a']}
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
                FREE- 1966 England World Cup Glory.
              </Text>
              <TouchableOpacity
                style={[
                  styles.promoPlayButton,
                  isSmallPhone && styles.promoPlayButtonSmall,
                ]}
                onPress={() => router.push('/quiz/1966' as never)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.promoPlayButtonText,
                    isSmallPhone && styles.promoPlayButtonTextSmall,
                  ]}
                >
                  PLAY 1966 QUIZ NOW
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
          <WCGrid />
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
    minHeight: 0,
  },
  wccontainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
  },
  promoTitleSmall: {
    fontSize: 15,
    lineHeight: 20,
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
  promoPlayButtonSmall: {
    paddingVertical: 12,
    borderRadius: 12,
  },
  promoPlayButtonText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 0.5,
  },
  promoPlayButtonTextSmall: {
    fontSize: 14,
  },
});
