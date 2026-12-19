import { BRAND_LOGO_ASPECT, BRAND_LOGO_SIZE } from '@/constants/branding';
import { APP_TITLE } from '@/constants/game';
import { Image } from 'expo-image';
import { PixelRatio } from 'react-native';

const LOGO_SOURCE = require('../assets/images/brand_logo_header.png');

type AppBrandLogoProps = {
  size?: number;
};

export default function AppBrandLogo({ size }: AppBrandLogoProps) {
  const logoHeight = PixelRatio.roundToNearestPixel(size ?? BRAND_LOGO_SIZE);
  const logoWidth = PixelRatio.roundToNearestPixel(logoHeight * BRAND_LOGO_ASPECT);

  return (
    <Image
      source={LOGO_SOURCE}
      style={{ width: logoWidth, height: logoHeight }}
      contentFit="contain"
      transition={0}
      cachePolicy="memory-disk"
      accessibilityLabel={APP_TITLE}
    />
  );
}
