import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { GrantEntitlement } from "@/components/GrantEntitlement";
import { PLANS, getStripe, verifyCheckoutSession } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Thanks for your purchase — AskEmAll",
  description: "Your AskEmAll purchase confirmation.",
  robots: { index: false, follow: false },
};

/**
 * Stripe Checkout lands here with ?session_id=… The session is verified
 * with Stripe on the server before anything is granted; the grant itself
 * (a cookie write) happens in /api/billing/confirm, called by the
 * GrantEntitlement island, because Server Components can't set cookies.
 * If the session can't be verified, this page grants nothing and says so.
 *
 * Cache Components are on in this app, so the part that reads
 * searchParams and calls Stripe lives behind a <Suspense> boundary and
 * streams in; the shell around it is static.
 */
export default function BillingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  return (
    <div className="mx-auto max-w-[640px] px-[18px] pt-16 pb-16">
      <div className="text-center">
        <div className="text-[34px] font-display font-bold tracking-[-1px] leading-none">
          Ask<span className="text-accent">Em</span>
          <em className="not-italic text-accent2">All</em>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="mt-8 rounded-2xl border border-line bg-white p-6">
            <h1 className="text-[22px] font-display font-bold tracking-[-0.5px]">
              Confirming your purchase…
            </h1>
            <p className="text-muted mt-2 text-[15px] leading-relaxed">
              Checking the result with Stripe — one moment.
            </p>
          </div>
        }
      >
        <BillingSuccessResult searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function BillingSuccessResult({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const params = await searchParams;
  const sessionId =
    typeof params.session_id === "string" ? params.session_id : null;

  const purchase =
    sessionId && getStripe() ? await verifyCheckoutSession(sessionId) : null;

  return (
    <div className="mt-8 rounded-2xl border border-line bg-white p-6">
      {purchase && sessionId ? (
        <>
          <h1 className="text-[22px] font-display font-bold tracking-[-0.5px]">
            {purchase.plan === "credits"
              ? "Credits — payment confirmed"
              : "Welcome to Pro — payment confirmed"}
          </h1>
          <p className="text-muted mt-2 text-[15px] leading-relaxed">
            Stripe confirmed your purchase of{" "}
            <b className="text-ink">{PLANS[purchase.plan].label}</b>.
            {purchase.plan === "credits"
              ? " Your credits are being added to this browser now."
              : " Your subscription has started (7-day free trial first), and Pro is being switched on for this browser now."}
          </p>
          <GrantEntitlement sessionId={sessionId} />
        </>
      ) : (
        <>
          <h1 className="text-[22px] font-display font-bold tracking-[-0.5px]">
            We couldn&apos;t confirm your payment
          </h1>
          <p className="text-muted mt-2 text-[15px] leading-relaxed">
            {sessionId
              ? "Stripe didn't confirm a completed payment for this checkout, so nothing has been activated. If you did complete checkout, wait a moment and refresh — confirmations can lag a few seconds. If you were charged and this keeps showing, your payment is safe with Stripe and can be sorted out from the receipt it emailed you."
              : "This page needs the checkout reference Stripe sends back after a purchase, and it wasn't in the link. If you just bought something, use the link from the checkout completion page or your Stripe receipt."}
          </p>
        </>
      )}

      <div className="mt-6">
        <Link
          href="/"
          className="inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white hover:opacity-90"
        >
          Start asking →
        </Link>{" "}
        <Link
          href="/#pricing"
          className="ml-2 inline-block rounded-full border border-accent bg-white px-5 py-2.5 text-sm font-bold text-accent hover:bg-accent hover:text-white"
        >
          Back to pricing
        </Link>
      </div>
    </div>
  );
}
