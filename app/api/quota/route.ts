import { getRemaining } from "@/lib/quota";
import {
  PRO_MONTHLY_LIMIT,
  getEntitlements,
  isProActive,
  proUsedThisMonth,
} from "@/lib/entitlements";

/**
 * GET /api/quota — the free-tier count for today, plus (when billing is
 * configured and the visitor holds entitlements) their Pro status and
 * credit balance, so the UI can display them. The server still enforces
 * everything in /api/ask; this is display-only.
 */
export async function GET() {
  const base = await getRemaining();
  const ent = await getEntitlements();
  const pro = isProActive(ent);
  return Response.json({
    ...base,
    pro,
    proUntil: ent.pro?.until ?? null,
    proLimit: PRO_MONTHLY_LIMIT,
    proRemaining: pro
      ? Math.max(0, PRO_MONTHLY_LIMIT - proUsedThisMonth(ent))
      : null,
    credits: ent.credits,
  });
}
