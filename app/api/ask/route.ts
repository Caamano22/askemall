import { fanOut, FREE_PICK_LIMIT, FREE_PROVIDERS } from "@/lib/providers";
import { encodeShare } from "@/lib/share";
import { DAILY_LIMIT, getUsage, setUsage } from "@/lib/quota";
import {
  PRO_MONTHLY_LIMIT,
  currentMonth,
  getEntitlements,
  isProActive,
  proUsedThisMonth,
  setEntitlements,
} from "@/lib/entitlements";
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
  // Paid entitlements (Pro / credits) live in their own signed cookie.
  // When billing isn't configured this returns an empty set and the
  // request follows the plain free-tier path, exactly as before.
  const ent = await getEntitlements();
  const pro = isProActive(ent);

  // Free tier picks any 3 of the free roster per query; Pro may use the
  // whole free roster. (Pro's premium models are separate — still locked
  // cards, not providers this route can call.)
  const pickLimit = pro ? VALID_IDS.length : FREE_PICK_LIMIT;
  if (requested.length > pickLimit) {
    return Response.json(
      {
        error: `Free picks up to ${FREE_PICK_LIMIT} models per query — Pro picks 6.`,
      },
      { status: 400 },
    );
  }

  // Decide how this query is paid for BEFORE spending provider calls:
  // Pro (monthly fair-use) → today's free quota → a purchased credit.
  type PaidBy = "pro" | "free" | "credit";
  let paidBy: PaidBy;
  const usage = await getUsage();
  if (pro) {
    if (proUsedThisMonth(ent) >= PRO_MONTHLY_LIMIT) {
      return Response.json(
        {
          error: `You've hit Pro's fair-use cap of ${PRO_MONTHLY_LIMIT} queries this month. It resets on the 1st.`,
          remaining: 0,
          limit: PRO_MONTHLY_LIMIT,
          pro: true,
        },
        { status: 429 },
      );
    }
    paidBy = "pro";
  } else if (usage.count < DAILY_LIMIT) {
    paidBy = "free";
  } else if (ent.credits > 0) {
    paidBy = "credit";
  } else {
    return Response.json(
      {
        error:
          "You've used your 5 free queries for today. Pro is unlimited — check the pricing below.",
        remaining: 0,
        limit: DAILY_LIMIT,
        credits: ent.credits,
      },
      { status: 429 },
    );
  }

  const results = await fanOut(q, requested);

  // Charge the bucket that paid, only after the fan-out succeeded.
  let remaining: number;
  let limit: number;
  if (paidBy === "pro") {
    ent.proUsage = {
      month: currentMonth(),
      count: proUsedThisMonth(ent) + 1,
    };
    await setEntitlements(ent);
    remaining = PRO_MONTHLY_LIMIT - ent.proUsage.count;
    limit = PRO_MONTHLY_LIMIT;
  } else if (paidBy === "credit") {
    ent.credits -= 1;
    await setEntitlements(ent);
    remaining = 0;
    limit = DAILY_LIMIT;
  } else {
    const next = { date: usage.date, count: usage.count + 1 };
    await setUsage(next);
    remaining = DAILY_LIMIT - next.count;
    limit = DAILY_LIMIT;
  }

  const createdAt = new Date().toISOString();
  const shareId = encodeShare({ q, at: createdAt, results });

  return Response.json({
    question: q,
    results,
    remaining,
    limit,
    shareId,
    createdAt,
    pro,
    credits: ent.credits,
  });
}
