import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;
const isTablet = width >= 768;

interface ScoreboardProps {
  stats: {
    losses: number;
    pivots: number;
    wins: number;
  };
  selectedYear?: number | null; // Year context for filtering
}

export default function Scoreboard({ stats, selectedYear }: ScoreboardProps) {
  const router = useRouter();

  const handleLossesPress = () => {
    if (stats.losses > 0) {
      router.push({
        pathname: '/wc-detail',
        params: selectedYear ? { year: selectedYear.toString() } : {},
      });
    }
  };

  const handlePivotsPress = () => {
    if (stats.pivots > 0) {
      router.push({
        pathname: '/wc-detail',
        params: selectedYear ? { year: selectedYear.toString() } : {},
      });
    }
  };

  const handleWinsPress = () => {
    if (stats.wins > 0) {
      router.push({
        pathname: '/wc-detail',
        params: selectedYear ? { year: selectedYear.toString() } : {},
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* First L - Cyan, Right-facing (Losses) */}
      <TouchableOpacity
        style={styles.counterContainer}
        onPress={handleLossesPress}
        disabled={stats.losses === 0}
        activeOpacity={stats.losses > 0 ? 0.7 : 1}
      >
        <Text style={[styles.letter, styles.cyanL]}>L</Text>
        <Text style={styles.counter}>{stats.losses}</Text>
        <Text style={styles.label} numberOfLines={2}>
          WC Losses/Failures
        </Text>
      </TouchableOpacity>

      {/* Second L - Orange, Left-facing (Pivots) */}
      <TouchableOpacity
        style={styles.counterContainer}
        onPress={handlePivotsPress}
        disabled={stats.pivots === 0}
        activeOpacity={stats.pivots > 0 ? 0.7 : 1}
      >
        <Text style={[styles.letter, styles.orangeL]}>L</Text>
        <Text style={styles.counter}>{stats.pivots}</Text>
        <Text style={styles.label} numberOfLines={2}>
          WC Iterations/Pivots
        </Text>
      </TouchableOpacity>

      {/* W - Yellow (Wins) */}
      <TouchableOpacity
        style={styles.counterContainer}
        onPress={handleWinsPress}
        disabled={stats.wins === 0}
        activeOpacity={stats.wins > 0 ? 0.7 : 1}
      >
        <Text style={[styles.letter, styles.yellowW]}>W</Text>
        <Text style={styles.counter}>{stats.wins}</Text>
        <Text style={styles.label} numberOfLines={2}>
          WC Wins/Successes
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    flex: 1,
    paddingVertical: isSmallScreen ? 5 : 8,
  },
  counterContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: isSmallScreen ? 2 : 5,
  },
  letter: {
    fontSize: isSmallScreen ? 32 : isTablet ? 40 : 36,
    fontWeight: '600',
    marginBottom: isSmallScreen ? 4 : 6,
    lineHeight: isSmallScreen ? 32 : isTablet ? 40 : 36,
  },
  cyanL: {
    color: '#00FFFF', // Cyan
    transform: [{ scaleX: 1 }], // Right-facing
  },
  orangeL: {
    color: '#FF8C00', // Orange
    transform: [{ scaleX: -1 }], // Left-facing (reversed)
  },
  yellowW: {
    color: '#FFFF00', // Yellow
  },
  counter: {
    fontSize: isSmallScreen ? 18 : isTablet ? 28 : 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: isSmallScreen ? 3 : 5,
    minHeight: isSmallScreen ? 20 : 24,
  },
  label: {
    fontSize: isSmallScreen ? 8 : isTablet ? 12 : 10,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
    paddingHorizontal: 2,
    lineHeight: isSmallScreen ? 10 : isTablet ? 14 : 12,
  },
});

