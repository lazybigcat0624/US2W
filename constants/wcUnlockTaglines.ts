const TAGLINES: Record<number, string> = {
  1950: "England's debut World Cup adventure.",
};

export function getUnlockTagline(year: number): string {
  return TAGLINES[year] ?? `England at the ${year} World Cup.`;
}
