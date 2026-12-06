import Stripe from "stripe";
import type { PlanKey } from "./types";

/**
 * Server-side Stripe wiring for Pro subscriptions and query credits.
 *
 * Everything is configured by environment variables — no keys or price ids
 * are hardcoded:
 *   STRIPE_SECRET_KEY        — secret key (sandbox sk_test_… or live sk_live_…)
 *   STRIPE_WEBHOOK_SECRET    — webhook signing secret (whsec_…)
 *   STRIPE_PRICE_PRO_MONTHLY — price id, Pro $10/mo CAD
 *   STRIPE_PRICE_PRO_YEARLY  — price id, Pro $96/yr CAD
 *   STRIPE_PRICE_CREDITS     — price id, 100 query credits $5 CAD
 *
 * When STRIPE_SECRET_KEY is absent the site runs exactly as before:
 * getStripe() returns null and the checkout route reports "not configured"
 * so the upgrade UI can fall back to its coming-soon notice.
 */

export const PLANS: Record<
  PlanKey,
  { label: string; priceEnv: string; mode: "subscription" | "payment" }
> = {
  pro_monthly: {
    label: "Pro — monthly",
    priceEnv: "STRIPE_PRICE_PRO_MONTHLY",
    mode: "subscription",
  },
  pro_yearly: {
    label: "Pro — yearly",
    priceEnv: "STRIPE_PRICE_PRO_YEARLY",
    mode: "subscription",
  },
  credits: {
    label: "100 query credits",
    priceEnv: "STRIPE_PRICE_CREDITS",
    mode: "payment",
  },
};

export function isPlanKey(value: unknown): value is PlanKey {
  return (
    value === "pro_monthly" || value === "pro_yearly" || value === "credits"
  );
}

/** The Stripe client, or null when payments aren't configured yet. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export function getPriceId(plan: PlanKey): string | null {
  return process.env[PLANS[plan].priceEnv] ?? null;
}

/**
 * Canonical site origin for success/cancel URLs. NEXT_PUBLIC_SITE_URL is
 * the app's existing config; www.askemall.com is the canonical host (the
 * apex redirects to it), so normalize an apex value to www.
 */
export function siteOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.askemall.com";
  return raw
    .replace("://askemall.com", "://www.askemall.com")
    .replace(/\/+$/, "");
}

/** Create a Checkout Session for a plan. Caller checks config first. */
export async function createCheckoutSession(
  stripe: Stripe,
  plan: PlanKey,
): Promise<Stripe.Checkout.Session> {
  const priceId = getPriceId(plan);
  if (!priceId) {
    throw new Error(`Missing env var ${PLANS[plan].priceEnv}`);
  }
  const origin = siteOrigin();
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: PLANS[plan].mode,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/#pricing`,
    metadata: { plan },
  };
  if (PLANS[plan].mode === "subscription") {
    // Pro starts with a 7-day free trial, per the pricing page.
    params.subscription_data = {
      trial_period_days: 7,
      metadata: { plan },
    };
  }
  return stripe.checkout.sessions.create(params);
}

export interface VerifiedPurchase {
  plan: PlanKey;
  /** Stripe subscription id for Pro plans; null for credits. */
  subscriptionId: string | null;
  /** Unix seconds when the current paid/trial Pro period ends; null for credits. */
  periodEnd: number | null;
  customerId: string | null;
}

/**
 * Retrieve a Checkout Session and confirm it represents a completed,
 * paid (or trial — "no payment required") purchase. Returns null for
 * anything else: unknown session, still open, unpaid, or a plan we can't
 * identify. This is the ONLY path that grants entitlements.
 */
export async function verifyCheckoutSession(
  sessionId: string,
): Promise<VerifiedPurchase | null> {
  const stripe = getStripe();
  if (!stripe) return null;

  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription", "line_items"],
    });
  } catch {
    return null;
  }

  if (session.status !== "complete") return null;
  // A trialing Pro subscription completes with no payment taken yet.
  if (
    session.payment_status !== "paid" &&
    session.payment_status !== "no_payment_required"
  ) {
    return null;
  }

  // The plan is recorded in session metadata at creation; fall back to
  // matching the purchased price against the configured price ids.
  let plan: PlanKey | null = null;
  const metaPlan = session.metadata?.plan;
  if (isPlanKey(metaPlan)) {
    plan = metaPlan;
  } else {
    const priceId = session.line_items?.data?.[0]?.price?.id;
    if (priceId) {
      plan =
        (Object.keys(PLANS) as PlanKey[]).find(
          (p) => getPriceId(p) === priceId,
        ) ?? null;
    }
  }
  if (!plan) return null;

  const customerId =
    typeof session.customer === "string"
      ? session.customer
      : (session.customer?.id ?? null);

  if (PLANS[plan].mode === "payment") {
    return { plan, subscriptionId: null, periodEnd: null, customerId };
  }

  const sub =
    session.subscription && typeof session.subscription === "object"
      ? session.subscription
      : null;
  if (!sub) return null;

  // Current API versions carry the period end on the subscription item,
  // not the subscription. Fall back to a full interval from now so a
  // field rename can never zero out a paying customer's access.
  let periodEnd = sub.items?.data?.[0]?.current_period_end ?? null;
  if (!periodEnd) {
    const nowSec = Math.floor(Date.now() / 1000);
    periodEnd =
      plan === "pro_yearly"
        ? nowSec + 366 * 24 * 60 * 60
        : nowSec + 32 * 24 * 60 * 60;
  }

  return { plan, subscriptionId: sub.id, periodEnd, customerId };
}
