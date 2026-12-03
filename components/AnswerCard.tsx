import type { ProviderResult } from "@/lib/types";

const STATUS_BADGE: Record<
  ProviderResult["status"],
  { label: string; className: string }
> = {
  ok: { label: "FREE", className: "bg-[#eef7ee] text-[#2e7d32]" },
  not_configured: {
    label: "NOT SET UP",
    className: "bg-[#fdf1ea] text-[#c2410c]",
  },
  error: { label: "UNAVAILABLE", className: "bg-[#fdf1ea] text-[#9a3412]" },
  timeout: { label: "TIMED OUT", className: "bg-[#fdf1ea] text-[#9a3412]" },
};

export function AnswerCard({
  result,
  isFastest = false,
  isReasoning = false,
}: {
  result: ProviderResult;
  /** True when this was the quickest answer in the set. */
  isFastest?: boolean;
  /** True for reasoning models, which think before answering (slower). */
  isReasoning?: boolean;
}) {
  const badge = STATUS_BADGE[result.status];
  const seconds =
    result.status === "ok" && typeof result.ms === "number"
      ? (result.ms / 1000).toFixed(1)
      : null;
  return (
    <div className="rounded-2xl border border-line bg-white p-4 min-h-44 flex flex-col">
      <h3 className="text-[15px] font-bold flex justify-between items-center gap-2">
        <span>{result.label}</span>
        <span className="flex items-center gap-1.5 shrink-0">
          {isFastest && result.status === "ok" && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap bg-[#fef3c7] text-[#92400e]">
              ⚡ Fastest
            </span>
          )}
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${badge.className}`}
          >
            {badge.label}
          </span>
        </span>
      </h3>
      {seconds !== null && (
        <p className="text-xs text-muted mt-1.5">
          Answered in {seconds}s
          {isReasoning &&
            " · 🧠 Reasoning model — it thinks before answering, so it's slower."}
        </p>
      )}
      {result.status === "ok" && result.text ? (
        <p className="text-sm text-ink mt-2.5 whitespace-pre-wrap flex-1">
          {result.text}
        </p>
      ) : (
        <p className="text-sm text-muted mt-2.5 italic flex-1">
          {result.status === "not_configured"
            ? "Not set up yet — the site owner hasn't added an API key for this model. The other models still answer."
            : (result.error ??
              "This model couldn't answer right now — try asking again.")}
        </p>
      )}
    </div>
  );
}

export function ThinkingCard({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 min-h-44">
      <h3 className="text-[15px] font-bold">{label}</h3>
      <p className="text-sm text-muted mt-2.5 italic animate-pulse">
        Asking {label}…
      </p>
    </div>
  );
}
