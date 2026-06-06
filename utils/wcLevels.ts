import { WC_DATA } from '@/constants/wcdata';

/** 1966 is product Level 1; other years follow in chronological order. */
export function getOrderedWcYears(): number[] {
  const years = Object.keys(WC_DATA).map(Number);
  return [1966, ...years.filter((y) => y !== 1966).sort((a, b) => a - b)];
}

export function getDisplayLevel(year: number): number {
  const ordered = getOrderedWcYears();
  const index = ordered.indexOf(year);
  return index >= 0 ? index + 1 : 1;
}
