import { ENGLAND_FLAG_ASPECT } from '@/constants/branding';
import { Image } from 'expo-image';
import { PixelRatio, StyleSheet } from 'react-native';

const FLAG_SOURCE = require('../assets/images/england_flag_header.png');

type EnglandFlagProps = {
  width?: number;
  /** @deprecated use width */
  size?: number;
};

export default function EnglandFlag({ width, size }: EnglandFlagProps) {
  const flagWidth = PixelRatio.roundToNearestPixel(width ?? size ?? 80);
  const flagHeight = PixelRatio.roundToNearestPixel(flagWidth * ENGLAND_FLAG_ASPECT);

  return (
    <Image
      source={FLAG_SOURCE}
      style={[styles.flag, { width: flagWidth, height: flagHeight }]}
      contentFit="contain"
      transition={0}
      cachePolicy="memory-disk"
      accessibilityLabel="England flag"
    />
  );
}

const styles = StyleSheet.create({
  flag: {
    borderRadius: 4,
  },
});
