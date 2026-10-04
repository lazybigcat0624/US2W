import { getWcDisplayTitle } from '@/utils/wcDisplayTitle';

const TAGLINES: Partial<Record<number, string>> = {
  1950: "England's debut World Cup adventure.",
  1974: "England's heartbreaking qualifying campaign.",
  1978: "England's near-miss qualifying campaign.",
  1982: "England's undefeated Spain adventure.",
  1986: "England's Hand of God heartbreak.",
  1994: "England's missed qualification.",
};

export function getUnlockTagline(year: number): string {
  return TAGLINES[year] ?? `England at the ${getWcDisplayTitle(year)}.`;
}
