import EnglandFlag from '@/components/EnglandFlag';
import QuizPointsBar from '@/components/QuizPointsBar';
import { BRAND_FLAG_WIDTH } from '@/constants/branding';
import { Ionicons } from '@expo/vector-icons';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const isNarrowScreen = Dimensions.get('window').width <= 375;

const SIDE_WIDTH = isNarrowScreen ? 72 : 84;

type QuizScreenHeaderProps = {
  points: number;
  tokens?: number;
  onBack: () => void;
};

export default function QuizScreenHeader({ points, tokens, onBack }: QuizScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 2 }]}>
      <View style={styles.row}>
        <View style={styles.sideSlot}>
          <EnglandFlag width={BRAND_FLAG_WIDTH} />
        </View>

        <View style={styles.centerSlot}>
          <QuizPointsBar points={points} tokens={tokens} />
        </View>

        <View style={styles.sideSlot}>
          <Pressable
            onPress={onBack}
            hitSlop={10}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={28} color="#FFD700" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#DC143C',
    paddingBottom: 4,
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
  },
  sideSlot: {
    width: SIDE_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
});
