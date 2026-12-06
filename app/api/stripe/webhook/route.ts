import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";

/**
 * POST /api/stripe/webhook — Stripe calls this as purchases and
 * subscriptions change. The signature is verified against the RAW
 * request body with STRIPE_WEBHOOK_SECRET; an unverified body is never
 * trusted.
 *
 * v1 has no database and entitlements live in the buyer's browser
 * cookie (granted by /api/billing/confirm at checkout return), so
 * there is no server-side record a webhook could update. Handlers
 * therefore verify, log the lifecycle event for observability, and
 * acknowledge with 200. They deliberately do NOT pretend to persist
 * anything — when accounts/a database land, subscription state gets
 * written here.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = getStripe();
  if (!secret || !stripe) {
    // This route only: without the signing secret there is nothing safe
    // to do, so fail loudly instead of acknowledging events we can't
    // verify. The rest of the site is unaffected.
    return Response.json(
      { error: "Stripe webhook is not configured." },
      { status: 500 },
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return Response.json(
      { error: "Missing stripe-signature header." },
      { status: 400 },
    );
  }

  // constructEvent needs the exact raw body — never req.json() here.
  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, secret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return Response.json({ error: "Invalid signature." }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      console.log(
        `Stripe: checkout completed session=${session.id} plan=${session.metadata?.plan ?? "?"} payment_status=${session.payment_status}`,
      );
      break;
    }
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      console.log(
        `Stripe: subscription updated sub=${sub.id} status=${sub.status}`,
      );
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      console.log(
        `Stripe: subscription deleted sub=${sub.id} status=${sub.status}`,
      );
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      // Current API versions carry the subscription under parent details.
      const subRef =
        invoice.parent?.type === "subscription_details"
          ? invoice.parent.subscription_details?.subscription
          : undefined;
      const subId =
        typeof subRef === "string" ? subRef : (subRef?.id ?? "?");
      console.log(
        `Stripe: invoice payment failed invoice=${invoice.id} subscription=${subId}`,
      );
      break;
    }
    default:
      // Unhandled event types are fine — acknowledge so Stripe doesn't
      // retry, and keep the log honest about what arrived.
      console.log(`Stripe: ignoring unhandled event ${event.type}`);
  }

  return Response.json({ received: true });
}
