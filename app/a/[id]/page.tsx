import type { Metadata } from "next";
import Link from "next/link";
import { AnswerCard } from "@/components/AnswerCard";
import { FREE_PROVIDERS } from "@/lib/providers";
import { decodeShare } from "@/lib/share";

/**
 * Share pages are dynamic by nature (the id carries the payload), so this
 * segment opts out of instant-navigation validation — see the `instant`
 * route segment config. The page does no I/O and no data fetching; it only
 * decodes the id from the URL.
 */
export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const payload = decodeShare(id);
  if (!payload) {
    return {
      title: "Shared answers — AskEmAll",
      description: "Ask one question, get every AI's answer.",
    };
  }
  return {
    title: `“${payload.q}” — AskEmAll`,
    description: `See how the AIs answered: “${payload.q}”`,
  };
}

export default async function SharedPage({ params }: Props) {
  const { id } = await params;
  const payload = decodeShare(id);

  if (!payload) {
    return (
      <div className="mx-auto max-w-[960px] px-[18px] py-16">
        <div className="rounded-2xl border border-line bg-white p-6 text-center">
          <h1 className="text-xl font-bold">
            This share link couldn&apos;t be opened
          </h1>
          <p className="text-muted mt-2 text-sm max-w-[520px] mx-auto">
            The link may have been cut short when it was copied or shared —
            share links carry the answers inside them, so a truncated link
            can&apos;t be read. Ask the person who shared it to copy the link
            again, or ask your own question below.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-full bg-accent px-6 py-3 text-base font-extrabold text-white"
          >
            Ask your own question →
          </Link>
        </div>
      </div>
    );
  }

  const answered = payload.results.filter((r) => r.status === "ok").length;
  const timed = payload.results.filter(
    (r) => r.status === "ok" && typeof r.ms === "number",
  );
  const fastest = timed.length
    ? timed.reduce((a, b) => (a.ms! < b.ms! ? a : b))
    : null;
  const when = new Date(payload.at).toLocaleString("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="mx-auto max-w-[960px] px-[18px] pt-6 pb-16">
      <header className="text-center pt-7 pb-2">
        <Link href="/" className="text-[32px] font-display font-bold tracking-[-1px]">
          Ask<span className="text-accent">Em</span>
          <em className="not-italic text-accent2">All</em>
        </Link>
        <p className="text-[15px] text-muted mt-1">
          Shared answers · asked {when}
        </p>
      </header>

      <h1 className="text-2xl font-display font-bold mt-6 mb-4">“{payload.q}”</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {payload.results.map((r) => (
          <AnswerCard
            key={r.provider}
            result={r}
            isFastest={fastest?.provider === r.provider}
            isReasoning={
              FREE_PROVIDERS.find((p) => p.id === r.provider)?.reasoning ??
              false
            }
          />
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-ink text-white px-[18px] py-4 text-sm">
        <b>What happened:</b>{" "}
        {answered === 0
          ? "None of the free models answered this question."
          : `${answered} of ${payload.results.length} free model${payload.results.length === 1 ? "" : "s"} answered.`}{" "}
        Answers are shown exactly as the models gave them.
      </div>

      <div className="mt-8 text-center">
        <p className="text-muted text-sm mb-3">
          Got your own question? Ask three AIs at once — free, 5 queries a
          day.
        </p>
        <Link
          href="/"
          className="inline-block rounded-full bg-accent px-6 py-3 text-base font-extrabold text-white"
        >
          Ask &apos;em all →
        </Link>
      </div>
    </div>
  );
}
