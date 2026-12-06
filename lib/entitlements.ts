import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { PlanKey } from "./types";

/**
 * Paid entitlements (Pro + query credits), stored exactly the way free
 * usage is (lib/quota.ts): in an httpOnly cookie, because this app has no
 * accounts and no database. One deliberate upgrade over aq_usage: the
 * payload is HMAC-signed with the Stripe secret key, so a visitor can't
 * mint themselves Pro by hand-editing a cookie. Grants happen only in
 * /api/billing/confirm, after Stripe verifies the checkout session.
 *
 * Known v1 limits (same spirit as the free quota):
 * - Entitlements live in ONE browser. Paying on a phone doesn't unlock a
 *   laptop, and clearing cookies loses them.
 * - Pro validity is the period end captured at purchase time. Renewals
 *   extend the Stripe subscription, but nothing can rewrite a cookie the
 *   browser already holds — a renewing subscriber re-checks out (or their
 *   Pro lapses in that browser) until a real account system replaces this.
 * - Rotating STRIPE_SECRET_KEY invalidates existing entitlement cookies.
 */

export const PRO_MONTHLY_LIMIT = 500;
export const CREDITS_PER_PACK = 100;

const COOKIE_NAME = "aq_ent";
// 400 days — the most browsers will store. Pro re-validates against
// `until` on every read, so a long-lived cookie can't outlive the sub.
const MAX_AGE = 60 * 60 * 24 * 400;
/** Checkout sessions already granted, kept to make granting idempotent. */
const MAX_SESSIONS = 25;

export interface Entitlements {
  pro: {
    /** Stripe subscription id. */
    sub: string;
    /** Unix seconds: end of the current paid/trial period. */
    until: number;
    plan: Extract<PlanKey, "pro_monthly" | "pro_yearly">;
  } | null;
  /** Purchased query credits still unused. */
  credits: number;
  /** Checkout session ids already granted (idempotency). */
  sessions: string[];
  /** Pro fair-use counter: queries used in the current UTC month. */
  proUsage: { month: string; count: number };
}

const EMPTY: Entitlements = {
  pro: null,
  credits: 0,
  sessions: [],
  proUsage: { month: "", count: 0 },
};

function signingKey(): string | null {
  return process.env.STRIPE_SECRET_KEY ?? null;
}

function encode(ent: Entitlements, key: string): string {
  const payload = Buffer.from(JSON.stringify(ent), "utf8").toString(
    "base64url",
  );
  const sig = createHmac("sha256", key).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function decode(raw: string, key: string): Entitlements {
  const dot = raw.lastIndexOf(".");
  if (dot <= 0) return EMPTY;
  const payload = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = createHmac("sha256", key)
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return EMPTY;
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Entitlements;
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof parsed.credits !== "number" ||
      parsed.credits < 0 ||
      !Array.isArray(parsed.sessions) ||
      typeof parsed.proUsage !== "object" ||
      parsed.proUsage === null ||
      typeof parsed.proUsage.count !== "number"
    ) {
      return EMPTY;
    }
    if (
      parsed.pro !== null &&
      (typeof parsed.pro !== "object" ||
        typeof parsed.pro.until !== "number")
    ) {
      return EMPTY;
    }
    return parsed;
  } catch {
    return EMPTY;
  }
}

export async function getEntitlements(): Promise<Entitlements> {
  const key = signingKey();
  if (!key) return EMPTY;
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return EMPTY;
  return decode(raw, key);
}

export async function setEntitlements(ent: Entitlements): Promise<void> {
  const key = signingKey();
  if (!key) return;
  const store = await cookies();
  store.set(COOKIE_NAME, encode(ent, key), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** Pro is active only while the paid/trial period captured at purchase runs. */
export function isProActive(
  ent: Entitlements,
  nowSec: number = Math.floor(Date.now() / 1000),
): boolean {
  return ent.pro !== null && ent.pro.until > nowSec;
}

/** UTC month, YYYY-MM — the fair-use counter's bucket. */
export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

/** Queries a Pro visitor has used in the current month (0 if stale month). */
export function proUsedThisMonth(ent: Entitlements): number {
  return ent.proUsage.month === currentMonth() ? ent.proUsage.count : 0;
}

/**
 * Apply a verified purchase to an entitlement set. Idempotent per
 * checkout session: re-confirming the same session changes nothing.
 * Returns true when something was newly granted.
 */
export function applyPurchase(
  ent: Entitlements,
  sessionId: string,
  purchase: {
    plan: PlanKey;
    subscriptionId: string | null;
    periodEnd: number | null;
  },
): boolean {
  if (ent.sessions.includes(sessionId)) return false;
  if (purchase.plan === "credits") {
    ent.credits += CREDITS_PER_PACK;
  } else if (purchase.periodEnd) {
    ent.pro = {
      sub: purchase.subscriptionId ?? "",
      until: purchase.periodEnd,
      plan: purchase.plan,
    };
  } else {
    return false;
  }
  ent.sessions = [...ent.sessions, sessionId].slice(-MAX_SESSIONS);
  return true;
}
