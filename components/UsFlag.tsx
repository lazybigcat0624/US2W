import { US_FLAG_ASPECT } from '@/constants/branding';
import { PixelRatio, StyleSheet, View } from 'react-native';

type UsFlagProps = {
  width?: number;
};

const STRIPES = 13;
const RED = '#B22234';
const BLUE = '#3C3B6E';
/** Rows of stars, alternating 6 and 5 (50 stars). */
const STAR_ROWS = [6, 5, 6, 5, 6, 5, 6, 5, 6];

/** US flag drawn with views, so it stays sharp at any size. */
export default function UsFlag({ width }: UsFlagProps) {
  const flagWidth = PixelRatio.roundToNearestPixel(width ?? 80);
  const flagHeight = PixelRatio.roundToNearestPixel(flagWidth * US_FLAG_ASPECT);
  const stripeHeight = flagHeight / STRIPES;
  const cantonWidth = flagWidth * 0.4;
  const cantonHeight = stripeHeight * 7;
  const star = Math.max(1, flagWidth / 60);

  return (
    <View
      style={[styles.flag, { width: flagWidth, height: flagHeight }]}
      accessibilityRole="image"
      accessibilityLabel="United States flag"
    >
      {Array.from({ length: STRIPES }, (_, i) => (
        <View
          key={i}
          style={{ height: stripeHeight, backgroundColor: i % 2 === 0 ? RED : '#FFFFFF' }}
        />
      ))}
      <View
        style={[
          styles.canton,
          { width: cantonWidth, height: cantonHeight, paddingVertical: star * 0.6 },
        ]}
      >
        {STAR_ROWS.map((count, row) => (
          <View key={row} style={styles.starRow}>
            {Array.from({ length: count }, (_, i) => (
              <View
                key={i}
                style={{ width: star, height: star, borderRadius: star / 2, backgroundColor: '#FFFFFF' }}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flag: {
    overflow: 'hidden',
    borderRadius: 2,
  },
  canton: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: BLUE,
    justifyContent: 'space-between',
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
});
