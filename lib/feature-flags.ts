/**
 * Feature flags. In production, replace with LaunchDarkly, PostHog, or env-based config.
 */
export const featureFlags = {
  comparisonMode: process.env.NEXT_PUBLIC_FEATURE_COMPARISON === "true",
  advancedAnalytics: process.env.NEXT_PUBLIC_FEATURE_ANALYTICS === "true",
} as const;

export function isComparisonEnabled(): boolean {
  return featureFlags.comparisonMode;
}
