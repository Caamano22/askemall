import {
  applyPurchase,
  getEntitlements,
  isProActive,
  setEntitlements,
} from "@/lib/entitlements";
import { getStripe, verifyCheckoutSession } from "@/lib/stripe";

/**
 * POST /api/billing/confirm — body { sessionId }. Called by the
 * /billing/success page (cookies can only be set in a Route Handler or
 * Server Function, never while a Server Component renders).
 *
 * Verifies the Checkout Session with Stripe server-side and, only if it
 * is complete and paid, grants the entitlement into the signed aq_ent
 * cookie. Granting is idempotent per session id, so refreshes and
 * double-invokes never double-grant credits.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const sessionId = (body as { sessionId?: unknown })?.sessionId;
  if (typeof sessionId !== "string" || !sessionId.startsWith("cs_")) {
    return Response.json(
      { error: "Missing or invalid checkout session." },
      { status: 400 },
    );
  }

  if (!getStripe()) {
    return Response.json(
      {
        error:
          "Payments aren't configured yet — we can't confirm purchases. Nothing has been charged by this page.",
        code: "not_configured",
      },
      { status: 503 },
    );
  }

  const purchase = await verifyCheckoutSession(sessionId);
  if (!purchase) {
    return Response.json(
      {
        error:
          "We couldn't confirm your payment with Stripe. If you completed checkout, wait a moment and refresh this page.",
      },
      { status: 422 },
    );
  }

  const ent = await getEntitlements();
  const granted = applyPurchase(ent, sessionId, purchase);
  if (granted) {
    await setEntitlements(ent);
  }

  return Response.json({
    ok: true,
    granted,
    plan: purchase.plan,
    pro: isProActive(ent),
    proUntil: ent.pro?.until ?? null,
    credits: ent.credits,
  });
}
