import { View, Text, StyleSheet, Dimensions, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

type NarrativeVariant = 'wins' | 'losses' | 'pivots';

const TITLE_1966: Record<NarrativeVariant, string> = {
  wins: 'ENGLAND WINS',
  losses: 'ENGLAND LOSSES',
  pivots: 'ENGLAND PIVOTS',
};

const VARIANT_META: Record<
  NarrativeVariant,
  {
    title: (y: number) => string;
    subtitle: string;
    bannerColors: [string, string];
    accentColors: [string, string];
    legacyBg: string;
    legacyBorder: string;
    legacyTitle: string;
    legacySub: string;
    cardBorder: string;
  }
> = {
  wins: {
    title: (y) => (y === 1966 ? TITLE_1966.wins : `England wins — WC ${y}`),
    subtitle: 'Wins, successes and standout performances',
    bannerColors: ['#064e3b', '#047857'],
    accentColors: ['#059669', '#0d9488'],
    legacyBg: '#F0FDF4',
    legacyBorder: '#16A34A',
    legacyTitle: '#166534',
    legacySub: '#15803D',
    cardBorder: '#22C55E',
  },
  losses: {
    title: (y) => (y === 1966 ? TITLE_1966.losses : `England setbacks — WC ${y}`),
    subtitle: 'Losses, setbacks, disappointments and controversies',
    bannerColors: ['#7f1d1d', '#be123c'],
    accentColors: ['#dc2626', '#f43f5e'],
    legacyBg: '#FEF2F2',
    legacyBorder: '#DC2626',
    legacyTitle: '#991B1B',
    legacySub: '#B91C1C',
    cardBorder: '#EF4444',
  },
  pivots: {
    title: (y) => (y === 1966 ? TITLE_1966.pivots : `England pivots — WC ${y}`),
    subtitle: 'Pivots, tactical shifts and changes',
    bannerColors: ['#78350f', '#d97706'],
    accentColors: ['#d97706', '#ea580c'],
    legacyBg: '#FFFBEB',
    legacyBorder: '#D97706',
    legacyTitle: '#92400E',
    legacySub: '#B45309',
    cardBorder: '#F59E0B',
  },
};

type WcNarrativeListProps = {
  year: number;
  variant: NarrativeVariant;
  items: string[];
};

export default function WcNarrativeList({ year, variant, items }: WcNarrativeListProps) {
  const router = useRouter();
  const meta = VARIANT_META[variant];
  const rich = year === 1966;

  const backToSummary = (
    <Pressable
      onPress={() => router.push(`/wc/${year}` as never)}
      style={styles.backLink}
      hitSlop={8}
    >
      <Text style={styles.backLinkText}>← Campaign summary</Text>
    </Pressable>
  );

  if (rich) {
    return (
      <View style={styles.container}>
        {backToSummary}
        <LinearGradient
          colors={meta.bannerColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.richBanner}
        >
          <Text style={styles.richEyebrow}>1966 deep dive</Text>
          <Text style={styles.richTitle}>{meta.title(year)}</Text>
          <Text style={styles.richSubtitle}>{meta.subtitle}</Text>
        </LinearGradient>

        <View style={styles.richList}>
          {items.map((item, index) => (
            <View key={index} style={styles.richCard}>
              <LinearGradient
                colors={meta.accentColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.richCardAccent}
              />
              <View style={styles.richCardBody}>
                <LinearGradient
                  colors={meta.accentColors}
                  style={styles.richIndex}
                >
                  <Text style={styles.richIndexText}>{index + 1}</Text>
                </LinearGradient>
                <Text style={styles.richItemText}>{item}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {backToSummary}
      <View style={[styles.legacyBanner, { backgroundColor: meta.legacyBg, borderLeftColor: meta.legacyBorder }]}>
        <Text style={[styles.legacyTitle, { color: meta.legacyTitle }]}>{meta.title(year)}</Text>
        <Text style={[styles.legacySubtitle, { color: meta.legacySub }]}>{meta.subtitle}</Text>
      </View>

      <View style={styles.legacyList}>
        {items.map((item, index) => (
          <View key={index} style={[styles.legacyCard, { borderLeftColor: meta.cardBorder }]}>
            <Text style={styles.legacyItemText}>● {item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  backLink: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  backLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC143C',
  },
  richBanner: {
    borderRadius: 16,
    padding: isSmallScreen ? 16 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  richEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  richTitle: {
    marginTop: 4,
    fontSize: isSmallScreen ? 22 : 26,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  richSubtitle: {
    marginTop: 8,
    fontSize: isSmallScreen ? 13 : 14,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
  },
  richList: {
    gap: 12,
  },
  richCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  richCardAccent: {
    height: 6,
    width: '100%',
  },
  richCardBody: {
    flexDirection: 'row',
    gap: 12,
    padding: isSmallScreen ? 14 : 18,
    alignItems: 'flex-start',
  },
  richIndex: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  richIndexText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  richItemText: {
    flex: 1,
    fontSize: isSmallScreen ? 15 : 16,
    lineHeight: isSmallScreen ? 22 : 24,
    color: '#1E293B',
  },
  legacyBanner: {
    borderLeftWidth: 4,
    padding: isSmallScreen ? 16 : 20,
    borderRadius: 8,
  },
  legacyTitle: {
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  legacySubtitle: {
    fontSize: isSmallScreen ? 12 : 14,
    fontWeight: '600',
  },
  legacyList: {
    gap: 12,
  },
  legacyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: isSmallScreen ? 16 : 20,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  legacyItemText: {
    fontSize: isSmallScreen ? 14 : 16,
    lineHeight: isSmallScreen ? 22 : 24,
    color: '#1F2937',
  },
});
