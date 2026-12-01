/**
 * App-wide feature flags. Safe to import on both server and client.
 *
 * IS_FULLY_FREE
 *   true  → every user gets all Pro features; upgrade banners, plan & billing,
 *           the onboarding plan step and new checkouts are hidden/blocked.
 *   false → original paid-plan behaviour (subscriptions + trials gate Pro features).
 *   Existing subscription, trial and referral data keeps being recorded either way,
 *   so flipping this back needs no data changes.
 *
 * SHOW_KLOOT_BADGE
 *   Controls the "Made with Kloot" badge on live profiles. When shown, it still
 *   follows the plan rule (hidden for paying users) while IS_FULLY_FREE is false.
 */
export const IS_FULLY_FREE = true;
export const SHOW_KLOOT_BADGE = true;
