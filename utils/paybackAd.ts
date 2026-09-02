/** Minimum time in background before a leave counts (ignore quick notifications). */
export const PAYBACK_BACKGROUND_MIN_MS = 3000;

/** If no ad fills, wait this long then unlock — do not freeze the game. */
export const PAYBACK_NO_FILL_WAIT_MS = 2000;

/** Max payback interstitials per question (one per qualifying leave). */
export const MAX_PAYBACK_ADS_PER_QUESTION = 3;

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
