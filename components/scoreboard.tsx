import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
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
      <TouchableOpacity
        onPress={onPress}
        disabled={!isActive}
        style={[
          styles.iconButton,
          isActive && styles.iconButtonActive
        ]}
        activeOpacity={isActive ? 0.7 : 1}
      >
        <Text 
          style={[
            styles.icon,
            iconRevert && styles.iconRevert,
            { color: iconColor }
          ]}
        >
          {icon}
        </Text>
      </TouchableOpacity>
      
      <Text style={styles.value}>{value}</Text>
      
      <Text style={styles.label} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
};

export default function Scoreboard({ year }: ScoreboardProps) {
  const router = useRouter();
  const wcData = year ? WC_DATA[year] : null;
  
  // Handle both array and number formats (mobile uses arrays, web uses numbers)
  const stats = wcData 
    ? { 
        losses: Array.isArray(wcData.losses) ? wcData.losses.length : (wcData.losses || 0), 
        pivots: Array.isArray(wcData.pivots) ? wcData.pivots.length : (wcData.pivots || 0), 
        wins: Array.isArray(wcData.wins) ? wcData.wins.length : (wcData.wins || 0) 
      }
    : { losses: 0, pivots: 0, wins: 0 };

  const handleLossesClick = () => {
    if (year && stats.losses > 0) {
      router.push(`/wc/${year}/losses` as any);
    }
  };

  const handlePivotsClick = () => {
    if (year && stats.pivots > 0) {
      router.push(`/wc/${year}/pivots` as any);
    }
  };

  const handleWinsClick = () => {
    if (year && stats.wins > 0) {
      router.push(`/wc/${year}/wins` as any);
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
            icon="L"
            iconRevert={true}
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
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  statCardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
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
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'system-ui',
  },
  label: {
    fontSize: isSmallScreen ? 9 : 10,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: isSmallScreen ? 12 : 14,
    fontFamily: 'system-ui',
    
  },
});

