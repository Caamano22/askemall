"use client";

import { useState } from "react";
import type { PlanKey } from "@/lib/types";

/**
 * Pro / Credits purchase button. Posts the chosen plan to /api/checkout
 * and redirects the browser to the Stripe-hosted checkout page.
 *
 * If payments aren't configured yet (the API answers 503 with code
 * "not_configured"), it falls back to the honest "coming soon" notice —
 * the site behaves exactly as it did before Stripe was wired up, and
 * nothing is ever charged from this button itself.
 */
export function UpgradeButton({
  plan = "pro_monthly",
  children,
  className = "",
  variant = "primary",
}: {
  plan?: PlanKey;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
}) {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{
    kind: "info" | "error";
    text: string;
  } | null>(null);

  async function startCheckout() {
    if (pending) return;
    setPending(true);
    setNotice(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && typeof data?.url === "string") {
        window.location.href = data.url;
        return; // Redirecting away; leave the button in its pending state.
      }
      if (data?.code === "not_configured") {
        setNotice({
          kind: "info",
          text: "Checkout is coming soon — payments aren't fully wired up yet. Nothing has been charged.",
        });
      } else {
        setNotice({
          kind: "error",
          text:
            typeof data?.error === "string"
              ? data.error
              : "Couldn't start checkout — please try again.",
        });
      }
    } catch {
      setNotice({
        kind: "error",
        text: "Couldn't reach the server — check your connection and retry.",
      });
    } finally {
      setPending(false);
    }
  }

  const palette =
    variant === "primary"
      ? "bg-accent text-white hover:opacity-90"
      : "bg-white border border-accent text-accent hover:bg-accent hover:text-white";

  return (
    <span className="block">
      <button
        type="button"
        onClick={startCheckout}
        disabled={pending}
        className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-60 disabled:cursor-wait ${palette} ${className}`}
      >
        {pending ? "Opening checkout…" : children}
      </button>
      {notice && (
        <span
          role={notice.kind === "error" ? "alert" : undefined}
          className={`mt-2 block rounded-lg px-3 py-2 text-[13px] leading-snug ${
            notice.kind === "error"
              ? "bg-[#fdf1ea] text-[#9a3412]"
              : "bg-[#e8f3f0] text-[#0f766e]"
          }`}
        >
          {notice.text}
        </span>
      )}
    </span>
  );
}

export function ProLockedCard({ label, note }: { label: string; note: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white/60 p-4 min-h-44 flex flex-col">
      <h3 className="text-[15px] font-bold flex justify-between items-center gap-2">
        <span>
          {label} <span aria-hidden>🔒</span>
        </span>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap bg-[#fdf1ea] text-[#c2410c]">
          PRO
        </span>
      </h3>
      <p className="text-sm text-muted mt-2.5 flex-1">
        {note} — unlock this model and five others with Pro.
      </p>
      <div className="mt-3">
        <UpgradeButton
          plan="pro_monthly"
          className="px-4 py-2 text-[13px]"
        >
          Upgrade to Pro
        </UpgradeButton>
      </div>
    </div>
  );
}
