"use client";

import { useEffect, useState } from "react";
import { AnswerCard, ThinkingCard } from "@/components/AnswerCard";
import { ProLockedCard } from "@/components/UpgradeButton";
import { FREE_PICK_LIMIT, FREE_PROVIDERS, PRO_MODELS } from "@/lib/providers";
import type { AskResponse, ProviderId } from "@/lib/types";

const EXAMPLES = [
  "What's the best way to cook a steak?",
  "Explain inflation like I'm five.",
  "Plan a cheap weekend trip from Vancouver.",
];

export default function AskSection() {
  const [question, setQuestion] = useState(EXAMPLES[0]);
  const [selected, setSelected] = useState<ProviderId[]>(
    FREE_PROVIDERS.slice(0, FREE_PICK_LIMIT).map((p) => p.id),
  );
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AskResponse["results"] | null>(null);
  const [askedQuestion, setAskedQuestion] = useState<string | null>(null);
  const [shareId, setShareId] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState(5);
  const [pro, setPro] = useState(false);
  const [credits, setCredits] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [proNote, setProNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/quota")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.remaining === "number") {
          setRemaining(d.remaining);
          setLimit(d.limit ?? 5);
        }
        if (d) {
          setPro(!!d.pro);
          if (typeof d.credits === "number") setCredits(d.credits);
        }
      })
      .catch(() => {
        /* Server enforces the limit; the counter is display-only. */
      });
  }, []);

  const toggleModel = (id: ProviderId) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((m) => m !== id);
      // Free picks up to FREE_PICK_LIMIT per query; a 4th needs Pro.
      if (prev.length >= FREE_PICK_LIMIT) return prev;
      return [...prev, id];
    });
  };

  const ask = async () => {
    const q = question.trim();
    if (!q || loading) return;
    if (selected.length === 0) {
      setError("Pick at least one free model.");
      return;
    }
    setLoading(true);
    setError(null);
    setResults(null);
    setShareId(null);
    setCopied(false);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, models: selected }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          typeof data?.error === "string"
            ? data.error
            : "Something went wrong — please try again.",
        );
        if (typeof data?.remaining === "number") setRemaining(data.remaining);
        return;
      }
      const body = data as AskResponse;
      setResults(body.results);
      setAskedQuestion(body.question);
      setShareId(body.shareId);
      setRemaining(body.remaining);
      setLimit(body.limit);
      if (body.pro) setPro(true);
      if (typeof body.credits === "number") setCredits(body.credits);
    } catch {
      setError("Couldn't reach the server — check your connection and retry.");
    } finally {
      setLoading(false);
    }
  };

  const copyShareLink = async () => {
    if (!shareId) return;
    const url = `${window.location.origin}/a/${shareId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Clipboard blocked (non-secure context, permissions): show the link.
      window.prompt("Copy your share link:", url);
    }
  };

  const answered = results?.filter((r) => r.status === "ok") ?? [];
  const timed = answered.filter((r) => typeof r.ms === "number");
  const fastest = timed.length
    ? timed.reduce((a, b) => (a.ms! < b.ms! ? a : b))
    : null;
  const slowest = timed.length
    ? timed.reduce((a, b) => (a.ms! > b.ms! ? a : b))
    : null;
  const outOfQueries =
    remaining !== null && remaining <= 0 && !pro && credits <= 0;

  return (
    <div>
      <div className="rounded-2xl border border-line bg-white p-[18px] shadow-[0_6px_24px_rgba(194,65,12,0.08)]">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) ask();
          }}
          placeholder="Ask anything… e.g. What's the best way to cook a steak?"
          rows={3}
          className="w-full rounded-xl border border-line p-3.5 text-[17px] focus:outline-2 focus:outline-accent resize-y"
        />
        <div className="flex flex-wrap gap-2 items-center mt-3">
          {FREE_PROVIDERS.map((m) => {
            const on = selected.includes(m.id);
            const atLimit = !on && selected.length >= FREE_PICK_LIMIT;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  atLimit
                    ? setProNote(
                        `Free picks ${FREE_PICK_LIMIT} models per query. Pro picks any 6 — see pricing below.`,
                      )
                    : toggleModel(m.id)
                }
                aria-pressed={on}
                title={
                  atLimit
                    ? `Free picks ${FREE_PICK_LIMIT} — Pro picks 6`
                    : undefined
                }
                className={`rounded-full border px-3 py-[7px] text-[13px] font-semibold cursor-pointer ${
                  on
                    ? "bg-accent border-accent text-white"
                    : atLimit
                      ? "bg-white border-line text-ink opacity-55"
                      : "bg-white border-line text-ink"
                }`}
              >
                {m.label} <small className="font-normal opacity-75">free</small>
              </button>
            );
          })}
          {PRO_MODELS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() =>
                setProNote(
                  "That model is Pro-only. See pricing below to upgrade — Pro starts with a 7-day free trial.",
                )
              }
              title="Pro only"
              className="rounded-full border border-line bg-white px-3 py-[7px] text-[13px] font-semibold opacity-55 cursor-pointer"
            >
              {m.label} 🔒 <small className="font-normal opacity-75">Pro</small>
            </button>
          ))}
          <button
            type="button"
            onClick={ask}
            disabled={loading || outOfQueries || !question.trim()}
            className="ml-auto rounded-full bg-accent px-6 py-3 text-base font-extrabold text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Asking…" : "Ask 'em all →"}
          </button>
        </div>
        {proNote && (
          <p className="mt-3 rounded-lg bg-[#e8f3f0] px-3 py-2 text-[13px] leading-snug text-[#0f766e]">
            {proNote}
          </p>
        )}
        <p className="text-[13px] text-muted mt-2.5">
          Free: pick any {FREE_PICK_LIMIT} of {FREE_PROVIDERS.length} free
          models · Pro picks any 6, incl. GPT-4o and Claude.
        </p>
        {pro ? (
          <p className="text-[13px] text-muted mt-2.5">
            <b className="text-ink">Pro is active on this browser</b> — no
            daily cap (500/month fair use)
            {credits > 0 && <> · {credits} credits banked</>}
          </p>
        ) : (
          <p className="text-[13px] text-muted mt-2.5">
            Free plan:{" "}
            <b className="text-ink">
              {remaining ?? 5} of {limit} queries left today
            </b>
            {credits > 0 && (
              <>
                {" "}
                · <b className="text-ink">{credits} credits</b> kick in when
                they run out
              </>
            )}{" "}
            · Pro is unlimited ($10/month) —{" "}
            <a href="#pricing" className="text-accent underline">
              see pricing
            </a>
          </p>
        )}
        <p className="mt-2.5 text-[13px] text-muted">
          Try one:{" "}
          {EXAMPLES.map((ex, i) => (
            <span key={ex}>
              {i > 0 && " · "}
              <button
                type="button"
                onClick={() => setQuestion(ex)}
                className="bg-transparent border-0 text-accent text-[13px] cursor-pointer underline p-0"
              >
                {ex === EXAMPLES[0]
                  ? "Cooking a steak"
                  : ex === EXAMPLES[1]
                    ? "Inflation, simply"
                    : "Weekend trip from Vancouver"}
              </button>
            </span>
          ))}
        </p>
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-[#fdf1ea] px-3 py-2 text-sm text-[#9a3412]"
          >
            {error}
          </p>
        )}
      </div>

      {(loading || results) && (
        <div className="mt-[18px]">
          {askedQuestion && (
            <h2 className="text-lg font-display font-bold mb-3">
              “{askedQuestion}”
            </h2>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {loading
              ? selected.map((id) => (
                  <ThinkingCard
                    key={id}
                    label={
                      FREE_PROVIDERS.find((p) => p.id === id)?.label ?? id
                    }
                  />
                ))
              : (results ?? []).map((r) => (
                  <AnswerCard
                    key={r.provider}
                    result={r}
                    isFastest={fastest?.provider === r.provider}
                    isReasoning={
                      FREE_PROVIDERS.find((p) => p.id === r.provider)
                        ?.reasoning ?? false
                    }
                  />
                ))}
          </div>

          {!loading && results && (
            <>
              <div className="mt-4 rounded-xl bg-ink text-white px-[18px] py-4 text-sm">
                <b>What happened:</b>{" "}
                {answered.length === 0
                  ? "None of the free models answered this time — check the cards above for why, and try again."
                  : `${answered.length} of ${results.length} free model${results.length === 1 ? "" : "s"} answered${
                      fastest
                        ? ` · fastest: ${fastest.label} (${(fastest.ms! / 1000).toFixed(1)}s)`
                        : ""
                    }${
                      slowest && slowest !== fastest
                        ? ` · slowest: ${slowest.label} (${(slowest.ms! / 1000).toFixed(1)}s)`
                        : ""
                    }.`}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={copyShareLink}
                  className="rounded-full border border-accent bg-white px-5 py-2.5 text-sm font-bold text-accent cursor-pointer hover:bg-accent hover:text-white"
                >
                  {copied ? "Link copied ✓" : "Copy share link"}
                </button>
                <span className="text-[13px] text-muted">
                  Anyone with the link sees this same question and these same
                  answers.
                </span>
              </div>

              <h3 className="text-base font-bold mt-8 mb-3">
                Pro models — locked
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {PRO_MODELS.map((m) => (
                  <ProLockedCard key={m.label} label={m.label} note={m.note} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
