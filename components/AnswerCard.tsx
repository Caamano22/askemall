import type { ProviderResult } from "@/lib/types";

const STATUS_BADGE: Record<
  ProviderResult["status"],
  { label: string; className: string }
> = {
  ok: { label: "FREE", className: "bg-[#eef7ee] text-[#2e7d32]" },
  not_configured: {
    label: "NOT SET UP",
    className: "bg-[#fff3e0] text-[#e65100]",
  },
  error: { label: "UNAVAILABLE", className: "bg-[#fdecea] text-[#b3261e]" },
  timeout: { label: "TIMED OUT", className: "bg-[#fdecea] text-[#b3261e]" },
};

export function AnswerCard({ result }: { result: ProviderResult }) {
  const badge = STATUS_BADGE[result.status];
  return (
    <div className="rounded-2xl border border-line bg-white p-4 min-h-44 flex flex-col">
      <h3 className="text-[15px] font-bold flex justify-between items-center gap-2">
        <span>{result.label}</span>
        <span
          className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${badge.className}`}
        >
          {badge.label}
        </span>
      </h3>
      {result.status === "ok" && result.text ? (
        <p className="text-sm text-[#33334a] mt-2.5 whitespace-pre-wrap flex-1">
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
      {result.status === "ok" && typeof result.ms === "number" && (
        <div className="text-xs text-muted mt-3 border-t border-line pt-2">
          Answered in {(result.ms / 1000).toFixed(1)}s · free tier
        </div>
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
