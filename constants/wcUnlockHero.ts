import { ImageSource } from 'expo-image';

const HERO_IMAGES: Partial<Record<number, ImageSource>> = {
  1950: require('@/assets/images/unlock/1950.png'),
  1954: require('@/assets/images/unlock/1954.png'),
  1958: require('@/assets/images/unlock/1958.png'),
  1962: require('@/assets/images/unlock/1962.png'),
  1970: require('@/assets/images/unlock/1970.png'),
  1974: require('@/assets/images/unlock/1974.png'),
  1978: require('@/assets/images/unlock/1978.png'),
  1982: require('@/assets/images/unlock/1982.png'),
  1986: require('@/assets/images/unlock/1986.png'),
  1990: require('@/assets/images/unlock/1990.png'),
  1994: require('@/assets/images/unlock/1994.png'),
  1998: require('@/assets/images/unlock/1998.png'),
  2002: require('@/assets/images/unlock/2002.png'),
  2006: require('@/assets/images/unlock/2006.png'),
  2010: require('@/assets/images/unlock/2010.png'),
  2014: require('@/assets/images/unlock/2014.png'),
  2018: require('@/assets/images/unlock/2018.png'),
  2022: require('@/assets/images/unlock/2022.png'),
  2026: require('@/assets/images/unlock/2026.png'),
};

export function getUnlockHeroImage(year: number): ImageSource | null {
  return HERO_IMAGES[year] ?? null;
}
