import { LEVEL1_YEAR } from '@/constants/game';
import { WC_DATA } from '@/constants/wcdata';

/** LEVEL1_YEAR is product Level 1; other Games follow in chronological order. */
export function getOrderedWcYears(): number[] {
  const years = Object.keys(WC_DATA).map(Number);
  return [LEVEL1_YEAR, ...years.filter((y) => y !== LEVEL1_YEAR).sort((a, b) => a - b)];
}

export function getDisplayLevel(year: number): number {
  const ordered = getOrderedWcYears();
  const index = ordered.indexOf(year);
  return index >= 0 ? index + 1 : 1;
}
