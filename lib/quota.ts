import { cookies } from "next/headers";

/**
 * Free-tier quota for the MVP: 5 queries per visitor per day, tracked in a
 * cookie. The server enforces it in /api/ask — the client only displays it.
 *
 * This is NOT robust against clearing cookies, private browsing, or a
 * different browser; it exists so a casual visitor can't burn the free API
 * rate limits in one sitting. A real account system (sign-up, per-user
 * counts, Stripe) replaces it before launch.
 */

export const DAILY_LIMIT = 5;
const COOKIE_NAME = "aq_usage";

export interface Usage {
  /** UTC date, YYYY-MM-DD. */
  date: string;
  count: number;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getUsage(): Promise<Usage> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  const t = today();
  if (!raw) return { date: t, count: 0 };
  try {
    const parsed = JSON.parse(raw) as Usage;
    if (
      parsed.date !== t ||
      typeof parsed.count !== "number" ||
      parsed.count < 0
    ) {
      return { date: t, count: 0 };
    }
    return parsed;
  } catch {
    return { date: t, count: 0 };
  }
}

export async function setUsage(usage: Usage): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, JSON.stringify(usage), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    // Two days so a late-night query still counts against the right day.
    maxAge: 60 * 60 * 24 * 2,
  });
}

export async function getRemaining(): Promise<{
  used: number;
  remaining: number;
  limit: number;
}> {
  const usage = await getUsage();
  return {
    used: usage.count,
    remaining: Math.max(0, DAILY_LIMIT - usage.count),
    limit: DAILY_LIMIT,
  };
}
