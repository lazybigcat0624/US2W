import { ImageSource } from 'expo-image';

const HERO_IMAGES: Partial<Record<number, ImageSource>> = {
  1950: require('@/assets/images/unlock/1950.png'),
  1954: require('@/assets/images/unlock/1954.png'),
};

export function getUnlockHeroImage(year: number): ImageSource | null {
  return HERO_IMAGES[year] ?? null;
}
