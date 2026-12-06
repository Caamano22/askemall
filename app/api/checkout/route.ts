import {
  createCheckoutSession,
  getPriceId,
  getStripe,
  isPlanKey,
} from "@/lib/stripe";

/**
 * POST /api/checkout — body { plan: "pro_monthly" | "pro_yearly" |
 * "credits" }. Creates a Stripe Checkout Session (subscription with a
 * 7-day trial for Pro, one-off payment for credits) and returns
 * { url } for the browser to redirect to.
 *
 * When Stripe isn't configured yet (no STRIPE_SECRET_KEY, or the plan's
 * price env var is missing), returns 503 with code "not_configured" so
 * the upgrade UI can show its coming-soon notice instead of an error —
 * the live site behaves exactly as before until the keys land.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const plan = (body as { plan?: unknown })?.plan;
  if (!isPlanKey(plan)) {
    return Response.json(
      { error: "Unknown plan. Pick Pro monthly, Pro yearly, or credits." },
      { status: 400 },
    );
  }

  const stripe = getStripe();
  if (!stripe || !getPriceId(plan)) {
    return Response.json(
      {
        error:
          "Payments aren't configured yet — checkout is coming soon. Nothing has been charged.",
        code: "not_configured",
      },
      { status: 503 },
    );
  }

  try {
    const session = await createCheckoutSession(stripe, plan);
    if (!session.url) {
      throw new Error("Stripe returned no checkout URL.");
    }
    return Response.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout session creation failed:", err);
    return Response.json(
      { error: "Stripe couldn't start checkout — please try again." },
      { status: 502 },
    );
  }
}
