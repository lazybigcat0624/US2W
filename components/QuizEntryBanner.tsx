import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { QuizVariant } from '@/constants/quiz1966';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

type QuizEntryBannerProps = {
  year: number;
  variant: QuizVariant;
};

const BANNER_META: Record<
  QuizVariant,
  { label: string; subtitle: string; colors: [string, string]; emoji: string }
> = {
  main: {
    label: 'Main Quiz',
    subtitle: '10 questions — group stage to final',
    colors: ['#1e3a8a', '#7f1d1d'],
    emoji: '🦁',
  },
  setbacks: {
    label: 'Bonus Quiz — Setbacks',
    subtitle: '8 questions — controversies & setbacks',
    colors: ['#9a3412', '#7c2d12'],
    emoji: '⚡',
  },
  pivots: {
    label: 'Bonus Quiz — Pivots & Tactics',
    subtitle: '8 questions — Ramsey\'s masterplan',
    colors: ['#1e3a8a', '#0f172a'],
    emoji: '🧭',
  },
};

export default function QuizEntryBanner({ year, variant }: QuizEntryBannerProps) {
  const router = useRouter();
  const meta = BANNER_META[variant];

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => router.push(`/wc/${year}/quiz/${variant}` as never)}
    >
      <LinearGradient
        colors={meta.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.banner}
      >
        <Text style={styles.emoji}>{meta.emoji}</Text>
        <View style={styles.textBlock}>
          <Text style={styles.label}>{meta.label}</Text>
          <Text style={styles.subtitle}>{meta.subtitle}</Text>
        </View>
        <Text style={styles.play}>Play →</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: isSmallScreen ? 14 : 16,
    gap: 12,
    marginBottom: 16,
  },
  emoji: {
    fontSize: 28,
  },
  textBlock: {
    flex: 1,
  },
  label: {
    fontSize: isSmallScreen ? 15 : 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 15,
  },
  play: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FCD34D',
  },
});
