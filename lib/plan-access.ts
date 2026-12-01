import { IS_FULLY_FREE } from "@/lib/features";

type SubLike = { current_period_end?: Date | string | null };

/** True when the user has an active paid subscription or an unexpired trial. Ignores IS_FULLY_FREE. */
export function hasPaidAccess(
  trialEndsAt: Date | string | null | undefined,
  subs: SubLike[],
  now: Date = new Date(),
): boolean {
  const activeSub = subs.some(
    (s) => s.current_period_end && new Date(s.current_period_end) > now,
  );
  const trialActive = !!trialEndsAt && new Date(trialEndsAt) > now;
  return activeSub || trialActive;
}

/** True when the user should get Pro features. Always true while IS_FULLY_FREE is on. */
export function hasProAccess(
  trialEndsAt: Date | string | null | undefined,
  subs: SubLike[],
  now: Date = new Date(),
): boolean {
  return IS_FULLY_FREE || hasPaidAccess(trialEndsAt, subs, now);
}
