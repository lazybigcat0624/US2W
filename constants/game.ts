/**
 * US2W demo — the settings that make this app US2W rather than 3L2W.
 * Change the featured Games or the branding here.
 */

/** The Games played as Level 1 (the free featured quiz on Home). */
export const LEVEL1_YEAR = 2012;

/** Home header title. */
export const APP_TITLE = "US2W Olympic Quiz";

/** Short brand name, e.g. for accessibility labels. */
export const APP_NAME = "US2W";

/** Home promo banner. */
export const PROMO_TITLE = `FREE- ${LEVEL1_YEAR} US Olympic Glory.`;
export const PROMO_BUTTON = `PLAY ${LEVEL1_YEAR} QUIZ NOW`;

/**
 * Demo build: no ads and no purchases. Every player is treated as having
 * Remove Ads (unlimited clues, no ad prompts) and the ad and billing SDKs are
 * never started. Set to false to restore the 3L2W ads + Remove Ads model.
 */
export const DEMO_AD_FREE = true;
