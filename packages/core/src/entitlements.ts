/**
 * Entitlements — plan-based resource quotas. The monetization principle:
 * all CODE is free everywhere; the hosted tier charges for RESOURCES.
 * Self-hosted instances default to "unlimited". Hosted plans set
 * users.settings.plan; billing (Stripe via better-auth) attaches here later.
 */

export interface Entitlements {
  maxConnections: number;
  maxUploadBytes: number;
  /** Floor for adaptive polling (hosted tiers poll less aggressively) */
  minPollIntervalS: number;
  /**
   * Serve the public profile on the user's own domain. Real per-domain TLS
   * cost + a "serious user" upgrade trigger → premium on hosted; always on
   * for self-host (they own the box + certs).
   */
  customDomain: boolean;
}

const PLANS: Record<string, Entitlements> = {
  unlimited: {
    maxConnections: Number.POSITIVE_INFINITY,
    maxUploadBytes: 15 * 1024 * 1024,
    minPollIntervalS: 60,
    customDomain: true,
  },
  free: {
    maxConnections: 5,
    maxUploadBytes: 0, // uploads are a paid feature on hosted
    minPollIntervalS: 3600,
    customDomain: false,
  },
  pro: {
    maxConnections: 50,
    maxUploadBytes: 15 * 1024 * 1024,
    minPollIntervalS: 900,
    customDomain: true,
  },
};

export function getEntitlements(settings: unknown): Entitlements {
  const plan = (settings as { plan?: string } | null)?.plan ?? "unlimited";
  return PLANS[plan] ?? PLANS.unlimited!;
}
