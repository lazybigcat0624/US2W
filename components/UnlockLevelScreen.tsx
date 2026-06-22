import { getUnlockTagline } from '@/constants/wcUnlockTaglines';
import { getUnlockHeroImage } from '@/constants/wcUnlockHero';
import { WC_DATA } from '@/constants/wcdata';
import { getDisplayLevel } from '@/utils/wcLevels';
import { getUnlockDisplayTitle, getWcDisplayTitle } from '@/utils/wcDisplayTitle';
import {
  computePortraitHeroSize,
  useMeasuredLayout,
  useScreenLayout,
} from '@/utils/responsive';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

type UnlockLevelScreenProps = {
  year: number;
};

export default function UnlockLevelScreen({ year }: UnlockLevelScreenProps) {
  const { isSmallPhone, isVeryShortPhone } = useScreenLayout();
  const { width: contentWidth, height: contentHeight, onLayout, isReady } =
    useMeasuredLayout();
  const displayTitle = getWcDisplayTitle(year);
  const unlockTitle = getUnlockDisplayTitle(year);

  const heroSize = useMemo(() => {
    if (!isReady) {
      return { width: isVeryShortPhone ? 220 : 240, height: isVeryShortPhone ? 293 : 320 };
    }
    return computePortraitHeroSize({
      width: contentWidth,
      availableHeight: contentHeight,
      isSmallPhone,
      isVeryShortPhone,
    });
  }, [contentWidth, contentHeight, isReady, isSmallPhone, isVeryShortPhone]);

  const heroImage = getUnlockHeroImage(year);

  const unlockCard = (
    <View style={[styles.unlockCard, isSmallPhone && styles.unlockCardSmall]}>
      <View style={styles.unlockRow}>
        <Text style={styles.lockIcon}>🔒</Text>
        <Text
          style={[styles.unlockTitle, isSmallPhone && styles.unlockTitleSmall]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {unlockTitle}
        </Text>
      </View>
      <View style={[styles.comingSoonButton, isSmallPhone && styles.comingSoonButtonSmall]}>
        <Text style={[styles.comingSoonText, isSmallPhone && styles.comingSoonTextSmall]}>
          Coming 2026
        </Text>
      </View>
    </View>
  );

  if (heroImage) {
    return (
      <View
        style={[styles.container, isSmallPhone && styles.containerSmall]}
        onLayout={onLayout}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            isSmallPhone && styles.scrollContentSmall,
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroFrame}>
            <View
              style={[
                styles.heroImageBorder,
                { width: heroSize.width, height: heroSize.height },
              ]}
            >
              <Image
                source={heroImage}
                style={styles.heroImage}
                contentFit="contain"
                accessibilityLabel={`${displayTitle} illustration`}
              />
            </View>
          </View>
          {unlockCard}
        </ScrollView>
      </View>
    );
  }

  const data = WC_DATA[year];
  const tagline = getUnlockTagline(year);
  const level = getDisplayLevel(year);
  const teaser = data?.summary?.[0] ?? tagline;
  const hostNation = data?.hostNation ?? 'TBC';
  const dates =
    data?.startDate && data?.endDate ? `${data.startDate} – ${data.endDate}` : null;

  return (
    <View
      style={[styles.container, isSmallPhone && styles.containerSmall]}
      onLayout={onLayout}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          isSmallPhone && styles.scrollContentSmall,
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <LinearGradient
          colors={['#1e3a8a', '#991b1b', '#7f1d1d']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.fallbackCard, isSmallPhone && styles.fallbackCardSmall]}
        >
          <View style={styles.levelPill}>
            <Text style={styles.levelPillText}>LEVEL {level}</Text>
          </View>
          <Text style={[styles.year, isSmallPhone && styles.yearSmall]}>{year}</Text>
          <Text style={[styles.hostNation, isSmallPhone && styles.hostNationSmall]}>
            {hostNation}
          </Text>
          {dates ? (
            <Text style={[styles.dates, isSmallPhone && styles.datesSmall]}>{dates}</Text>
          ) : null}
          <Text style={[styles.tagline, isSmallPhone && styles.taglineSmall]}>{tagline}</Text>
          <Text
            style={[styles.teaserFallback, isSmallPhone && styles.teaserFallbackSmall]}
            numberOfLines={isVeryShortPhone ? 2 : 3}
          >
            {teaser}
          </Text>
        </LinearGradient>
        {unlockCard}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DC143C',
  },
  containerSmall: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 14,
    justifyContent: 'space-between',
  },
  scrollContentSmall: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 10,
  },
  heroFrame: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: 120,
  },
  heroImageBorder: {
    borderRadius: 14,
    borderWidth: 4,
    borderColor: '#1e3a8a',
    backgroundColor: '#1e3a8a',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  fallbackCard: {
    flexGrow: 1,
    borderRadius: 18,
    padding: 22,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.35)',
    justifyContent: 'center',
    gap: 8,
    minHeight: 180,
  },
  fallbackCardSmall: {
    padding: 16,
    gap: 6,
    minHeight: 160,
  },
  levelPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.5)',
  },
  levelPillText: {
    color: '#FCD34D',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  year: {
    color: '#FFD700',
    fontSize: 60,
    fontWeight: '900',
    lineHeight: 64,
  },
  yearSmall: {
    fontSize: 44,
    lineHeight: 48,
  },
  hostNation: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
  },
  hostNationSmall: {
    fontSize: 20,
    lineHeight: 24,
  },
  dates: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '600',
  },
  datesSmall: {
    fontSize: 12,
  },
  tagline: {
    color: '#FCD34D',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 23,
    marginTop: 4,
  },
  taglineSmall: {
    fontSize: 14,
    lineHeight: 20,
  },
  teaserFallback: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  teaserFallbackSmall: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  unlockCard: {
    backgroundColor: '#4A3728',
    borderRadius: 14,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.25)',
    flexShrink: 0,
  },
  unlockCardSmall: {
    padding: 12,
    gap: 8,
  },
  unlockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lockIcon: {
    fontSize: 16,
  },
  unlockTitle: {
    flex: 1,
    color: '#FCD34D',
    fontSize: 18,
    fontWeight: '800',
  },
  unlockTitleSmall: {
    fontSize: 15,
    lineHeight: 19,
  },
  comingSoonButton: {
    backgroundColor: '#FF8C00',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  comingSoonButtonSmall: {
    paddingVertical: 12,
  },
  comingSoonText: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  comingSoonTextSmall: {
    fontSize: 17,
  },
});
