/** England did not reach the finals — qualification campaign only. */
const WORLD_CUP_QUALIFICATION_YEARS = new Set([1974, 1978, 1994]);

export function isWorldCupQualificationYear(year: number): boolean {
  return WORLD_CUP_QUALIFICATION_YEARS.has(year);
}

/** @deprecated Use isWorldCupQualificationYear */
export function isQualifierOnlyYear(year: number): boolean {
  return isWorldCupQualificationYear(year);
}

export function getWcDisplayTitle(year: number): string {
  if (isWorldCupQualificationYear(year)) {
    return `${year} World Cup Qualification`;
  }
  return `${year} World Cup`;
}

export function getUnlockDisplayTitle(year: number): string {
  return `Unlock ${getWcDisplayTitle(year)}`;
}
