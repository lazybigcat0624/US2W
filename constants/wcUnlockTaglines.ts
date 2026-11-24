import { getWcDisplayTitle } from '@/utils/wcDisplayTitle';

const TAGLINES: Partial<Record<number, string>> = {
  1950: "England's debut World Cup adventure.",
  1974: "England's heartbreaking qualifying campaign.",
  1978: "England's near-miss qualifying campaign.",
  1982: "England's undefeated Spain adventure.",
  1986: "England's Hand of God heartbreak.",
  1990: "England's Italia 90 heartbreak.",
  1994: "England's missed qualification.",
  1998: "England's Saint-Etienne heartbreak.",
  2002: "England's Far East campaign.",
  2006: "England's Golden Generation in Germany.",
  2010: "England's South Africa campaign.",
  2014: "England's Brazil group-stage exit.",
  2018: "England's Russia semi-final run.",
  2022: "England's Qatar quarter-final run.",
  2026: "England's North America World Cup run.",
};

export function getUnlockTagline(year: number): string {
  return TAGLINES[year] ?? `England at the ${getWcDisplayTitle(year)}.`;
}
