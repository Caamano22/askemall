"use client";

import { useState } from "react";

/**
 * Pro / Credits upgrade button. Payments are NOT wired up yet — there is no
 * Stripe account — so clicking shows an honest "coming soon" notice instead
 * of a fake checkout.
 */
export function UpgradeButton({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [showNotice, setShowNotice] = useState(false);
  return (
    <span className="block">
      <button
        type="button"
        onClick={() => setShowNotice(true)}
        className={`cursor-pointer rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 ${className}`}
      >
        {children}
      </button>
      {showNotice && (
        <span className="mt-2 block rounded-lg bg-[#e8f3f0] px-3 py-2 text-[13px] leading-snug text-[#0f766e]">
          Pro checkout is coming soon — payments aren&apos;t wired up yet
          (Stripe is still to be connected). Nothing has been charged.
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
        <UpgradeButton className="px-4 py-2 text-[13px]">
          Upgrade to Pro
        </UpgradeButton>
      </div>
    </div>
  );
}
