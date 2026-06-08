import { getUnlockTagline } from '@/constants/wcUnlockTaglines';
import { getUnlockHeroImage } from '@/constants/wcUnlockHero';
import { WC_DATA } from '@/constants/wcdata';
import { getDisplayLevel } from '@/utils/wcLevels';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;
const HERO_WIDTH = Math.min(width - (isSmallScreen ? 40 : 56), 320);
const HERO_HEIGHT = isSmallScreen ? 340 : 400;

type UnlockLevelScreenProps = {
  year: number;
};

export default function UnlockLevelScreen({ year }: UnlockLevelScreenProps) {
  const heroImage = getUnlockHeroImage(year);

  if (heroImage) {
    return (
      <View style={styles.container}>
        <View style={styles.heroFrame}>
          <View style={[styles.heroImageBorder, { width: HERO_WIDTH, height: HERO_HEIGHT }]}>
            <Image
              source={heroImage}
              style={styles.heroImage}
              contentFit="cover"
              accessibilityLabel={`${year} World Cup illustration`}
            />
          </View>
        </View>

        <View style={styles.unlockCard}>
          <View style={styles.unlockRow}>
            <Text style={styles.lockIcon}>🔒</Text>
            <Text style={styles.unlockTitle}>Unlock {year} World Cup</Text>
          </View>
          <View style={styles.comingSoonButton}>
            <Text style={styles.comingSoonText}>Coming 2026</Text>
          </View>
        </View>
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
    <View style={styles.container}>
      <LinearGradient
        colors={['#1e3a8a', '#991b1b', '#7f1d1d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.fallbackCard}
      >
        <View style={styles.levelPill}>
          <Text style={styles.levelPillText}>LEVEL {level}</Text>
        </View>
        <Text style={styles.year}>{year}</Text>
        <Text style={styles.hostNation}>{hostNation}</Text>
        {dates ? <Text style={styles.dates}>{dates}</Text> : null}
        <Text style={styles.tagline}>{tagline}</Text>
        <Text style={styles.teaserFallback} numberOfLines={3}>
          {teaser}
        </Text>
      </LinearGradient>

      <View style={styles.unlockCard}>
        <View style={styles.unlockRow}>
          <Text style={styles.lockIcon}>🔒</Text>
          <Text style={styles.unlockTitle}>Unlock {year} World Cup</Text>
        </View>
        <View style={styles.comingSoonButton}>
          <Text style={styles.comingSoonText}>Coming 2026</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DC143C',
    paddingHorizontal: isSmallScreen ? 16 : 22,
    paddingTop: isSmallScreen ? 8 : 12,
    paddingBottom: isSmallScreen ? 20 : 28,
    gap: isSmallScreen ? 14 : 18,
    justifyContent: 'space-between',
  },
  heroFrame: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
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
    flex: 1,
    borderRadius: 18,
    padding: isSmallScreen ? 18 : 22,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.35)',
    justifyContent: 'center',
    gap: 8,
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
    fontSize: isSmallScreen ? 52 : 60,
    fontWeight: '900',
    lineHeight: isSmallScreen ? 56 : 64,
  },
  hostNation: {
    color: '#FFFFFF',
    fontSize: isSmallScreen ? 22 : 26,
    fontWeight: '800',
  },
  dates: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: isSmallScreen ? 13 : 14,
    fontWeight: '600',
  },
  tagline: {
    color: '#FCD34D',
    fontSize: isSmallScreen ? 15 : 16,
    fontWeight: '700',
    lineHeight: isSmallScreen ? 21 : 23,
    marginTop: 4,
  },
  teaserFallback: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: isSmallScreen ? 13 : 14,
    lineHeight: isSmallScreen ? 19 : 21,
    marginTop: 10,
  },
  unlockCard: {
    backgroundColor: '#4A3728',
    borderRadius: 14,
    padding: isSmallScreen ? 14 : 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.25)',
  },
  unlockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lockIcon: {
    fontSize: 18,
  },
  unlockTitle: {
    flex: 1,
    color: '#FCD34D',
    fontSize: isSmallScreen ? 17 : 19,
    fontWeight: '800',
  },
  comingSoonButton: {
    backgroundColor: '#FF8C00',
    borderRadius: 12,
    paddingVertical: isSmallScreen ? 14 : 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  comingSoonText: {
    color: '#FFD700',
    fontSize: isSmallScreen ? 20 : 22,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
});
