import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

type EnglandFlagProps = {
  width?: number;
  /** @deprecated use width */
  size?: number;
};

export default function EnglandFlag({ width, size }: EnglandFlagProps) {
  const flagWidth = width ?? size ?? 80;
  const height = Math.round(flagWidth * 0.65);

  return (
    <Image
      source={require('../assets/images/england_flag.png')}
      style={[styles.flag, { width: flagWidth, height }]}
      contentFit="contain"
      accessibilityLabel="England flag"
    />
  );
}

const styles = StyleSheet.create({
  flag: {
    borderRadius: 4,
  },
});
