import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { WC_DATA } from '@/constants/wcdata';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

interface ScoreboardProps {
  year: number | null;
}

interface StatCardProps {
  label: string;
  value: number;
  icon: string;
  iconRevert?: boolean;
  iconColor: string;
  isActive: boolean;
  onPress?: () => void;
}

const StatCard = ({ label, value, icon, iconRevert, iconColor, isActive, onPress }: StatCardProps) => {
  return (
    <View style={styles.statCardContainer}>
      <View style={styles.iconRow}>
        <TouchableOpacity
          onPress={onPress}
          disabled={!isActive}
          style={[styles.iconButton, isActive && styles.iconButtonActive]}
          activeOpacity={isActive ? 0.7 : 1}
        >
          <Text
            style={[styles.icon, iconRevert && styles.iconRevert, { color: iconColor }]}
          >
            {icon}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.valueRow}>
        <Text style={styles.value}>{value}</Text>
      </View>
      <View style={styles.labelRow}>
        <Text style={styles.label} numberOfLines={2}>
          {label}
        </Text>
      </View>
    </View>
  );
};

export default function Scoreboard({ year }: ScoreboardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const wcData = year ? WC_DATA[year] : null;
  const summaryPath = year ? `/wc/${year}` : '';
  
  const stats = wcData
    ? {
        losses: wcData.lossesContent?.length ?? 0,
        pivots: wcData.pivotsContent?.length ?? 0,
        wins: wcData.winsContent?.length ?? 0,
      }
    : { losses: 0, pivots: 0, wins: 0 };

  const goTo = (segment: 'losses' | 'pivots' | 'wins') => {
    if (!year) return;
    router.push(`/wc/${year}/${segment}` as never);
  };

  const handleLossesClick = () => {
    if (year && stats.losses > 0) {
      if (pathname?.includes('/losses')) {
        router.push(summaryPath as never);
      } else {
        goTo('losses');
      }
    }
  };

  const handlePivotsClick = () => {
    if (year && stats.pivots > 0) {
      if (pathname?.includes('/pivots')) {
        router.push(summaryPath as never);
      } else {
        goTo('pivots');
      }
    }
  };

  const handleWinsClick = () => {
    if (year && stats.wins > 0) {
      if (pathname?.includes('/wins')) {
        router.push(summaryPath as never);
      } else {
        goTo('wins');
      }
    }
  };

  return (
    <LinearGradient
      colors={['#1e3a8a', '#2563eb', '#1e3a8a']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.grid}>
          <StatCard
            label="WC LOSSES/SETBACKS"
            value={stats.losses}
            icon="L"
            iconColor="#60A5FA"
            isActive={stats.losses > 0}
            onPress={handleLossesClick}
          />
          
          <StatCard
            label="WC PIVOTS/SHIFTS"
            value={stats.pivots}
            icon="P"
            iconColor="#FB923C"
            isActive={stats.pivots > 0}
            onPress={handlePivotsClick}
          />
          
          <StatCard
            label="WC WINS/SUCCESSES"
            value={stats.wins}
            icon="W"
            iconColor="#FCD34D"
            isActive={stats.wins > 0}
            onPress={handleWinsClick}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  content: {
    maxWidth: 1024,
    alignSelf: 'center',
    width: '100%',
  },
  grid: {
    flexDirection: 'row',
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  statCardContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  iconRow: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueRow: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  labelRow: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 2,
    width: '100%',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconButtonActive: {
    borderColor: '#FFFFFF',
  },
  icon: {
    fontSize: isSmallScreen ? 24 : 32,
    fontWeight: '800',
    lineHeight: isSmallScreen ? 24 : 32,
  },
  iconRevert: {
    transform: [{ scaleX: -1 }],
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 24,
    textAlign: 'center',
  },
  label: {
    fontSize: isSmallScreen ? 9 : 10,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: isSmallScreen ? 12 : 14,
    width: '100%',
  },
});

