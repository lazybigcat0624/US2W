import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import type { WCCampaignStats, WCStoryMoment } from '@/constants/types';
import YearQuizPromo from './YearQuizPromo';
import Quiz1966BonusRow from './Quiz1966BonusRow';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

const phaseStyles: Record<
  WCStoryMoment['phase'],
  { chipBg: string; chipText: string; ring: string }
> = {
  Group: { chipBg: '#D1FAE5', chipText: '#065F46', ring: '#10B981' },
  Knockout: { chipBg: '#EDE9FE', chipText: '#5B21B6', ring: '#8B5CF6' },
  Final: { chipBg: '#FEF3C7', chipText: '#78350F', ring: '#F59E0B' },
  Legacy: { chipBg: '#E0F2FE', chipText: '#0C4A6E', ring: '#0EA5E9' },
};

type England1966HeroProps = {
  year: number;
  storyMoments: WCStoryMoment[];
  campaignStats: WCCampaignStats;
  startDate: string;
  endDate: string;
  conversationStarters?: string[];
  onFixturesPress?: () => void;
};

export default function England1966Hero({
  year,
  storyMoments,
  campaignStats,
  startDate,
  endDate,
  conversationStarters,
  onFixturesPress,
}: England1966HeroProps) {
  const router = useRouter();
  const base = `/wc/${year}`;

  const pillar = (label: string, emoji: string, onPress: () => void) => (
    <TouchableOpacity style={styles.pillar} onPress={onPress} activeOpacity={0.85}>
      <Text style={styles.pillarEmoji}>{emoji}</Text>
      <Text style={styles.pillarLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#7f1d1d', '#b91c1c', '#0f172a', '#1e3a8a']}
        locations={[0, 0.28, 0.72, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradient}
      >
        <Text style={styles.eyebrow}>Free · Level 1</Text>
        <Text style={styles.heroTitle}>1966 — the one that matters</Text>

        <YearQuizPromo year={year} variant="dark" />
        <Quiz1966BonusRow />

        <View style={styles.dateRow}>
          <View style={styles.dateBadge}>
            <Text style={styles.dateBadgeText}>📅 {startDate} – {endDate}</Text>
          </View>
          <View style={styles.dateBadge}>
            <Text style={styles.dateBadgeText}>📍 Wembley & England venues</Text>
          </View>
        </View>

        <View style={styles.pillarGrid}>
          {pillar('Fixtures & facts', '📋', onFixturesPress ?? (() => {}))}
          {pillar('Setbacks quiz', '⚡', () => router.push('/quiz/1966?pack=setbacks' as never))}
          {pillar('Pivots quiz', '🧭', () => router.push('/quiz/1966?pack=pivots' as never))}
          {pillar('Wins quiz', '🏅', () => router.push('/quiz/1966?pack=wins' as never))}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>⚽ Matches</Text>
            <Text style={styles.statValue}>{campaignStats.matchesPlayed}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>🥅 Goals for</Text>
            <Text style={styles.statValue}>{campaignStats.goalsFor}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>🛡️ Conceded</Text>
            <Text style={styles.statValue}>{campaignStats.goalsAgainst}</Text>
          </View>
        </View>

        <View style={styles.topScorerBox}>
          <Text style={styles.statLabel}>👑 Top scorer</Text>
          <Text style={styles.topScorerLine}>{campaignStats.topScorerLine}</Text>
        </View>
      </LinearGradient>

      <View style={styles.momentsSection}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Defining moments</Text>
          <Text style={styles.swipeHint}>Swipe</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
        >
          {storyMoments.map((m, i) => {
            const ps = phaseStyles[m.phase];
            return (
              <View
                key={`${m.title}-${i}`}
                style={[styles.momentCard, { borderColor: ps.ring }]}
              >
                <View style={styles.momentCardTop}>
                  <Text style={styles.momentEmoji}>{m.emoji}</Text>
                  <View style={[styles.phaseChip, { backgroundColor: ps.chipBg }]}>
                    <Text style={[styles.phaseChipText, { color: ps.chipText }]}>{m.phase}</Text>
                  </View>
                </View>
                <Text style={styles.momentTitle}>{m.title}</Text>
                <Text style={styles.momentTeaser}>{m.teaser}</Text>
              </View>
            );
          })}
        </ScrollView>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  heroGradient: {
    padding: isSmallScreen ? 16 : 20,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(251, 191, 36, 0.95)',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  heroTitle: {
    marginTop: 6,
    fontSize: isSmallScreen ? 22 : 26,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  heroBody: {
    marginTop: 10,
    fontSize: isSmallScreen ? 13 : 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.85)',
  },
  heroHighlight: {
    fontWeight: '700',
    color: '#FCD34D',
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    justifyContent: 'flex-end',
  },
  dateBadge: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  dateBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pillarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  pillar: {
    width: '48%',
    flexGrow: 1,
    minWidth: '46%',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillarEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  pillarLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(251, 191, 36, 0.9)',
    textTransform: 'uppercase',
  },
  statValue: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  topScorerBox: {
    marginTop: 10,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  topScorerLine: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 20,
  },
  momentsSection: {
    backgroundColor: '#F8FAFC',
    paddingVertical: 14,
    paddingLeft: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 12,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  swipeHint: {
    fontSize: 11,
    color: '#64748B',
  },
  horizontalScroll: {
    gap: 12,
    paddingRight: 12,
  },
  momentCard: {
    width: Math.min(width * 0.72, 280),
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  momentCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  momentEmoji: {
    fontSize: 28,
  },
  phaseChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  phaseChipText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  momentTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  momentTeaser: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  pubSection: {
    backgroundColor: '#0F172A',
    paddingVertical: 14,
    paddingLeft: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  pubTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FCD34D',
    textTransform: 'uppercase',
  },
  pubSubtitle: {
    fontSize: 10,
    color: '#94A3B8',
  },
  pubCard: {
    width: Math.min(width * 0.78, 300),
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  pubQuote: {
    fontSize: 14,
    color: '#F1F5F9',
    lineHeight: 22,
    fontWeight: '500',
  },
  pubQuoteMark: {
    color: 'rgba(251, 191, 36, 0.9)',
  },
});
