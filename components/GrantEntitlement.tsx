"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Client island on /billing/success. Cookies can only be set in a Route
 * Handler, so after Stripe redirects the buyer back here, this calls
 * /api/billing/confirm — which re-verifies the session with Stripe
 * server-side and only then grants the entitlement cookie. Granting is
 * idempotent per session, so a refresh never double-grants.
 */
type State =
  | { status: "working" }
  | {
      status: "done";
      pro: boolean;
      proUntil: number | null;
      credits: number;
      plan: string | null;
    }
  | { status: "failed"; message: string };

export function GrantEntitlement({ sessionId }: { sessionId: string }) {
  const [state, setState] = useState<State>({ status: "working" });
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    fetch("/api/billing/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (res.ok && data?.ok) {
          setState({
            status: "done",
            pro: !!data.pro,
            proUntil:
              typeof data.proUntil === "number" ? data.proUntil : null,
            credits: typeof data.credits === "number" ? data.credits : 0,
            plan: typeof data.plan === "string" ? data.plan : null,
          });
        } else {
          setState({
            status: "failed",
            message:
              typeof data?.error === "string"
                ? data.error
                : "We couldn't confirm your payment.",
          });
        }
      })
      .catch(() => {
        setState({
          status: "failed",
          message: "Couldn't reach the server to activate your purchase.",
        });
      });
  }, [sessionId]);

  if (state.status === "working") {
    return (
      <p className="mt-4 rounded-lg bg-[#e8f3f0] px-3 py-2 text-sm leading-snug text-[#0f766e]">
        Activating your purchase on this browser…
      </p>
    );
  }

  if (state.status === "failed") {
    return (
      <p
        role="alert"
        className="mt-4 rounded-lg bg-[#fdf1ea] px-3 py-2 text-sm leading-snug text-[#9a3412]"
      >
        {state.message}
      </p>
    );
  }

  const untilText = state.proUntil
    ? new Date(state.proUntil * 1000).toLocaleDateString("en-CA", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="mt-4 rounded-lg bg-[#e8f3f0] px-3 py-2.5 text-sm leading-snug text-[#0f766e]">
      {state.pro ? (
        <p>
          <b>Pro is active on this browser</b>
          {untilText ? (
            <> — current period runs to {untilText}.</>
          ) : (
            <>.</>
          )}{" "}
          No daily cap here (500/month fair use).
        </p>
      ) : (
        <p>
          <b>Credits added.</b> Your balance on this browser is now{" "}
          {state.credits} queries — they&apos;re spent automatically once a
          day&apos;s free queries run out.
        </p>
      )}
      <p className="mt-1.5 text-[13px]">
        Heads-up: AskEmAll has no accounts yet, so Pro and credits live in
        this browser — they don&apos;t follow you to another device, and
        clearing cookies clears them.
      </p>
    </div>
  );
}
