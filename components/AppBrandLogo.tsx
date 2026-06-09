import { Image } from 'expo-image';
import { BRAND_LOGO_SIZE } from '@/constants/branding';

type AppBrandLogoProps = {
  size?: number;
};

export default function AppBrandLogo({ size }: AppBrandLogoProps) {
  const logoSize = size ?? BRAND_LOGO_SIZE;

  return (
    <Image
      source={require('../assets/images/ENGLAND FOOTBALL QUIZ.png')}
      style={{ width: logoSize, height: logoSize }}
      contentFit="contain"
      accessibilityLabel="3L2W England Football Quiz"
    />
  );
}
