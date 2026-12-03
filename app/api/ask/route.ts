import { fanOut, FREE_PICK_LIMIT, FREE_PROVIDERS } from "@/lib/providers";
import { encodeShare } from "@/lib/share";
import { DAILY_LIMIT, getUsage, setUsage } from "@/lib/quota";
import type { ProviderId } from "@/lib/types";

// The slowest free provider (Nemotron, a reasoning model) can take 30-40s
// on a real question. Vercel Hobby allows up to 60s; give the route that
// headroom so a slow provider doesn't get killed by the platform.
export const maxDuration = 60;

const VALID_IDS = FREE_PROVIDERS.map((p) => p.id);

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { question, models } = body as {
    question?: unknown;
    models?: unknown;
  };

  if (
    typeof question !== "string" ||
    !question.trim() ||
    question.trim().length > 2000
  ) {
    return Response.json(
      { error: "Please ask a question (1–2000 characters)." },
      { status: 400 },
    );
  }
  const q = question.trim();

  const requested: ProviderId[] = Array.isArray(models)
    ? (models as string[]).filter(
        (m): m is ProviderId => VALID_IDS.includes(m as ProviderId),
      )
    : VALID_IDS;
  if (requested.length === 0) {
    return Response.json(
      { error: "Pick at least one free model." },
      { status: 400 },
    );
  }
  // Free tier picks any 3 of the free roster per query; Pro picks 6.
  if (requested.length > FREE_PICK_LIMIT) {
    return Response.json(
      {
        error: `Free picks up to ${FREE_PICK_LIMIT} models per query — Pro picks 6.`,
      },
      { status: 400 },
    );
  }

  // Free tier: 5 queries/day per visitor, enforced server-side via cookie.
  const usage = await getUsage();
  if (usage.count >= DAILY_LIMIT) {
    return Response.json(
      {
        error:
          "You've used your 5 free queries for today. Pro is unlimited — check the pricing below.",
        remaining: 0,
        limit: DAILY_LIMIT,
      },
      { status: 429 },
    );
  }

  const results = await fanOut(q, requested);

  const next = { date: usage.date, count: usage.count + 1 };
  await setUsage(next);
  const remaining = DAILY_LIMIT - next.count;

  const createdAt = new Date().toISOString();
  const shareId = encodeShare({ q, at: createdAt, results });

  return Response.json({
    question: q,
    results,
    remaining,
    limit: DAILY_LIMIT,
    shareId,
    createdAt,
  });
}
