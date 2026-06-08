import { Image } from 'expo-image';
import { Dimensions } from 'react-native';

const isSmallScreen = Dimensions.get('window').width <= 375;

type AppBrandLogoProps = {
  size?: number;
};

export default function AppBrandLogo({ size }: AppBrandLogoProps) {
  const logoSize = size ?? (isSmallScreen ? 52 : 64);

  return (
    <Image
      source={require('../assets/images/ENGLAND FOOTBALL QUIZ.png')}
      style={{ width: logoSize, height: logoSize }}
      contentFit="contain"
      accessibilityLabel="3L2W England Football Quiz"
    />
  );
}
